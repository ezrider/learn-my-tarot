import { beforeEach, describe, expect, test } from 'vitest'
import { exportAll, ImportError, mergeImport, toMarkdown, validateExport } from '../../src/backup/backup'
import { needsBackupReminder } from '../../src/backup/reminder'
import { db } from '../../src/db/db'
import {
  addSeed, getMeta, getSession, listSeeds, listSessions, newSession, saveCardNotes, saveOwnerPrompt,
  saveRecallItem, saveSession, saveTriadNotes,
} from '../../src/db/repo'
import type { Session } from '../../src/db/types'
import { resetDb } from '../helpers'

const DAY = 86_400_000
beforeEach(resetDb)

async function seedData() {
  const s = await newSession(17, 'poetry', 'poetry-1')
  await saveSession({
    ...s, step: 'done', status: 'complete', freewrite: 'water on stone',
    dialogue: [{ speaker: 'me', text: 'Who are you?' }, { speaker: 'figure', text: 'The one who pours.' }],
    reflection: 'hope',
  })
  await addSeed({ sessionId: s.id, cardId: 17, text: 'pouring the night', used: false })
  await saveCardNotes(0, 'sets out')
  await saveTriadNotes(1, 'skill')
  await saveOwnerPrompt({ id: 'own-1', style: 'essay', text: 'My own prompt' })
  await saveRecallItem({ key: 'number:1', box: 2, due: 0, updatedAt: 5 })
  return s.id
}

const counts = async () => Promise.all(db.tables.map((t) => t.count()))

describe('export and import', () => {
  test('round trip restores every record', async () => {
    await seedData()
    const file = await exportAll()
    expect(file.app).toBe('jungian-tarot')
    expect(file.version).toBe(1)
    expect(await getMeta('lastExportAt')).toBe(file.exportedAt)
    const before = await counts()
    await resetDb()
    const result = await mergeImport(validateExport(JSON.parse(JSON.stringify(file))))
    expect(result.added).toBe(6)
    const after = await counts()
    // meta is not exported
    expect(after.slice(0, 6)).toEqual(before.slice(0, 6))
    expect((await listSessions())[0].freewrite).toBe('water on stone')
  })

  test('import is idempotent', async () => {
    await seedData()
    const file = await exportAll()
    await mergeImport(file)
    const second = await mergeImport(file)
    expect(second).toEqual({ added: 0, updated: 0, skipped: 6 })
    expect((await listSeeds()).length).toBe(1)
  })

  test('newer local record wins', async () => {
    const id = await seedData()
    const file = await exportAll()
    const local = (await getSession(id)) as Session
    await db.sessions.put({ ...local, freewrite: 'newer local text', updatedAt: local.updatedAt + 1000 })
    const r = await mergeImport(file)
    expect((await getSession(id))?.freewrite).toBe('newer local text')
    expect(r.updated).toBe(0)
  })

  test('newer incoming record replaces older local', async () => {
    const id = await seedData()
    const file = await exportAll()
    file.data.sessions[0] = { ...file.data.sessions[0], freewrite: 'from the other device', updatedAt: Date.now() + 5000 }
    const r = await mergeImport(file)
    expect(r.updated).toBe(1)
    expect((await getSession(id))?.freewrite).toBe('from the other device')
  })

  test('invalid file rejected without writes', async () => {
    await seedData()
    const good = await exportAll()
    const before = await counts()
    const broken = JSON.parse(JSON.stringify(good))
    delete broken.data.sessions[0].id
    for (const bad of [{}, null, 'text', { ...good, app: 'other' }, { ...good, version: 2 }, broken]) {
      expect(() => validateExport(bad)).toThrow(ImportError)
    }
    expect(await counts()).toEqual(before)
  })
})

describe('markdown', () => {
  test('sessions and seeds as markdown', async () => {
    await seedData()
    const md = toMarkdown(await listSessions(), await listSeeds())
    expect(md).toContain('## The Star')
    expect(md).toContain('poetry')
    expect(md).toContain('water on stone')
    expect(md).toContain('**Me:** Who are you?')
    expect(md).toContain('**Figure:** The one who pours.')
    expect(md).toContain('# Seeds')
    expect(md).toContain('- pouring the night (The Star)')
  })
})

describe('reminder', () => {
  const now = 100 * DAY
  test('needsBackupReminder', () => {
    expect(needsBackupReminder(undefined, now - 15 * DAY, now)).toBe(true)
    expect(needsBackupReminder(now - 3 * DAY, now - 30 * DAY, now)).toBe(false)
    expect(needsBackupReminder(undefined, now - 2 * DAY, now)).toBe(false)
    expect(needsBackupReminder(now - 20 * DAY, now - 30 * DAY, now)).toBe(true)
  })
})
