import { CARDS } from '../data/cards'
import { getCard } from '../data/map'
import { PROMPTS } from '../data/prompts'
import { db } from '../db/db'
import { setMeta } from '../db/repo'
import type { CardNotes, OwnerPrompt, RecallItem, Seed, Session, TriadNotes } from '../db/types'
import { labelsVisible, STEPS } from '../sessions/flow'

export interface ExportFile {
  app: 'jungian-tarot'
  version: 1
  exportedAt: number
  data: {
    sessions: Session[]
    seeds: Seed[]
    cardNotes: CardNotes[]
    triadNotes: TriadNotes[]
    prompts: OwnerPrompt[]
    recall: RecallItem[]
  }
}

export class ImportError extends Error {
  name = 'ImportError'
}

export async function exportAll(): Promise<ExportFile> {
  const exportedAt = Date.now()
  const file: ExportFile = {
    app: 'jungian-tarot',
    version: 1,
    exportedAt,
    data: {
      sessions: await db.sessions.toArray(),
      seeds: await db.seeds.toArray(),
      cardNotes: await db.cardNotes.toArray(),
      triadNotes: await db.triadNotes.toArray(),
      prompts: await db.prompts.toArray(),
      recall: await db.recall.toArray(),
    },
  }
  await setMeta('lastExportAt', exportedAt)
  return file
}

// ---- validation ----

type Check = (v: unknown) => boolean
const str: Check = (v) => typeof v === 'string'
const num: Check = (v) => typeof v === 'number' && Number.isFinite(v)
const opt = (c: Check): Check => (v) => v === undefined || c(v)
const bool: Check = (v) => typeof v === 'boolean'
const int = (lo: number, hi: number): Check => (v) => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi
const oneOf = (...xs: unknown[]): Check => (v) => xs.includes(v)
const cardId = int(0, CARDS.length - 1)
const style = oneOf('poetry', 'essay', 'journal')
const turns: Check = (v) =>
  Array.isArray(v) && v.every((t) => isRecord(t) && oneOf('me', 'figure')(t.speaker) && str(t.text))

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const SHAPES: Record<keyof ExportFile['data'], Record<string, Check>> = {
  sessions: {
    id: str, cardId, style, promptId: str, step: oneOf(...STEPS), status: oneOf('in-progress', 'complete'),
    freewrite: str, dialogue: turns, reflection: str, draftSeed: opt(str), createdAt: num, updatedAt: num,
  },
  seeds: { id: str, sessionId: str, cardId, text: str, used: bool, createdAt: num, updatedAt: num },
  cardNotes: { cardId, beat: str, updatedAt: num },
  triadNotes: { column: int(1, 7), text: str, updatedAt: num },
  prompts: { id: str, style, text: str, updatedAt: num },
  recall: { key: str, box: int(1, 5), due: num, updatedAt: num },
}

export function validateExport(x: unknown): ExportFile {
  if (!isRecord(x) || x.app !== 'jungian-tarot') throw new ImportError('This is not a Jungian Tarot backup file.')
  if (x.version !== 1) throw new ImportError('This backup was made by a different version of the app.')
  if (!isRecord(x.data)) throw new ImportError('The backup file has no data section.')
  for (const [table, shape] of Object.entries(SHAPES)) {
    const rows = x.data[table]
    if (!Array.isArray(rows)) throw new ImportError(`The backup is missing its ${table} list.`)
    rows.forEach((row, i) => {
      if (!isRecord(row)) throw new ImportError(`Item ${i + 1} in ${table} is damaged.`)
      for (const [field, check] of Object.entries(shape)) {
        if (!check(row[field])) throw new ImportError(`Item ${i + 1} in ${table} has a bad or missing "${field}".`)
      }
    })
  }
  return x as unknown as ExportFile
}

// ---- merge ----

export async function mergeImport(f: ExportFile): Promise<{ added: number; updated: number; skipped: number }> {
  const result = { added: 0, updated: 0, skipped: 0 }
  const tables = Object.keys(SHAPES) as (keyof ExportFile['data'])[]
  await db.transaction('rw', tables.map((t) => db.table(t)), async () => {
    for (const name of tables) {
      const table = db.table(name)
      const keyPath = table.schema.primKey.keyPath as string
      const incoming = f.data[name] as unknown as Record<string, unknown>[]
      if (!incoming.length) continue
      const existing = await table.bulkGet(incoming.map((r) => r[keyPath] as never))
      const toWrite: Record<string, unknown>[] = []
      incoming.forEach((row, i) => {
        const local = existing[i] as { updatedAt: number } | undefined
        if (!local) {
          result.added++
          toWrite.push(row)
        } else if ((row.updatedAt as number) > local.updatedAt) {
          result.updated++
          toWrite.push(row)
        } else {
          result.skipped++
        }
      })
      if (toWrite.length) await table.bulkPut(toWrite)
    }
  })
  return result
}

// ---- markdown ----

export function toMarkdown(
  sessions: Session[],
  seeds: Seed[],
  promptText: (id: string) => string | undefined = (id) => PROMPTS.find((p) => p.id === id)?.text,
): string {
  const out: string[] = ['# Writing sessions', '']
  for (const s of sessions) {
    const name = labelsVisible(s.step) ? getCard(s.cardId).nameEn : 'Unrevealed card'
    out.push(`## ${name}`, '', `*${new Date(s.createdAt).toLocaleDateString()} · ${s.style}${s.status === 'in-progress' ? ' · in progress' : ''}*`, '')
    const prompt = promptText(s.promptId)
    if (prompt) out.push(`> ${prompt}`, '')
    if (s.freewrite.trim()) out.push(s.freewrite.trim(), '')
    const turns = s.dialogue.filter((t) => t.text.trim())
    if (turns.length) {
      out.push('### Dialogue', '')
      for (const t of turns) out.push(`**${t.speaker === 'me' ? 'Me' : 'Figure'}:** ${t.text.trim()}`, '')
    }
    if (s.reflection.trim()) out.push('### Reflection', '', s.reflection.trim(), '')
  }
  out.push('# Seeds', '')
  for (const seed of seeds) out.push(`- ${seed.text} (${getCard(seed.cardId).nameEn})${seed.used ? ' — used' : ''}`)
  out.push('')
  return out.join('\n')
}
