import { labelsVisible } from '../sessions/flow'
import { db } from './db'
import type {
  CardNotes, MetaKey, OwnerPrompt, RecallItem, Seed, Session, Style, TriadNotes,
} from './types'

const now = () => Date.now()
const newId = () => crypto.randomUUID()

// Sessions

export async function newSession(cardId: number, style: Style, promptId: string): Promise<Session> {
  const t = now()
  const s: Session = {
    id: newId(), cardId, style, promptId, step: 'choose', status: 'in-progress',
    freewrite: '', dialogue: [], reflection: '', createdAt: t, updatedAt: t,
  }
  await db.sessions.add(s)
  return s
}

export async function saveSession(s: Session): Promise<void> {
  await db.sessions.put({ ...s, updatedAt: now() })
}

export function getSession(id: string): Promise<Session | undefined> {
  return db.sessions.get(id)
}

export async function listSessions(f: { cardId?: number; style?: Style } = {}): Promise<Session[]> {
  const all = await db.sessions.orderBy('updatedAt').reverse().toArray()
  return all.filter(
    (s) => (f.cardId === undefined || s.cardId === f.cardId) && (f.style === undefined || s.style === f.style),
  )
}

export async function inProgressSession(): Promise<Session | undefined> {
  const open = await db.sessions.where('status').equals('in-progress').toArray()
  return open.sort((a, b) => b.updatedAt - a.updatedAt)[0]
}

/** Sessions per card. With revealedOnly, sessions not yet past Reveal are left out (they must not hint at the card). */
export async function sessionCounts(revealedOnly = false): Promise<Map<number, number>> {
  const counts = new Map<number, number>()
  await db.sessions.each((s) => {
    if (revealedOnly && !labelsVisible(s.step)) return
    counts.set(s.cardId, (counts.get(s.cardId) ?? 0) + 1)
  })
  return counts
}

// Seeds

export async function addSeed(s: Omit<Seed, 'id' | 'createdAt' | 'updatedAt'>): Promise<Seed> {
  const t = now()
  const seed: Seed = { ...s, id: newId(), createdAt: t, updatedAt: t }
  await db.seeds.add(seed)
  return seed
}

export function listSeeds(): Promise<Seed[]> {
  return db.seeds.orderBy('updatedAt').reverse().toArray()
}

export async function setSeedUsed(id: string, used: boolean): Promise<void> {
  await db.seeds.update(id, { used, updatedAt: now() })
}

// Notes

export function getCardNotes(cardId: number): Promise<CardNotes | undefined> {
  return db.cardNotes.get(cardId)
}

export async function saveCardNotes(cardId: number, beat: string): Promise<void> {
  await db.cardNotes.put({ cardId, beat, updatedAt: now() })
}

export function listCardNotes(): Promise<CardNotes[]> {
  return db.cardNotes.toArray()
}

export function getTriadNotes(column: number): Promise<TriadNotes | undefined> {
  return db.triadNotes.get(column)
}

export async function saveTriadNotes(column: number, text: string): Promise<void> {
  await db.triadNotes.put({ column, text, updatedAt: now() })
}

// Owner prompts

export function listOwnerPrompts(): Promise<OwnerPrompt[]> {
  return db.prompts.toArray()
}

export async function saveOwnerPrompt(p: Omit<OwnerPrompt, 'updatedAt'>): Promise<void> {
  await db.prompts.put({ ...p, updatedAt: now() })
}

export async function deleteOwnerPrompt(id: string): Promise<void> {
  await db.prompts.delete(id)
}

// Recall

export function getRecallItems(): Promise<RecallItem[]> {
  return db.recall.toArray()
}

export async function saveRecallItem(i: RecallItem): Promise<void> {
  await db.recall.put(i)
}

// Meta

export async function getMeta(key: MetaKey): Promise<number | undefined> {
  return (await db.meta.get(key))?.value
}

export async function setMeta(key: MetaKey, value: number): Promise<void> {
  await db.meta.put({ key, value })
}
