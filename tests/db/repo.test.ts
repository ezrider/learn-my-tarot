import { beforeEach, describe, expect, test, vi } from 'vitest'
import { resetDb } from '../helpers'
import {
  addSeed, getCardNotes, getMeta, getSession, getTriadNotes, inProgressSession, listSeeds,
  listSessions, newSession, saveCardNotes, saveSession, saveTriadNotes, sessionCounts, setMeta,
  setSeedUsed,
} from '../../src/db/repo'

beforeEach(async () => {
  await resetDb()
})

describe('sessions', () => {
  test('newSession starts empty and round-trips', async () => {
    const s = await newSession(3, 'poetry', 'p1')
    expect(s.step).toBe('choose')
    expect(s.status).toBe('in-progress')
    expect(s.freewrite).toBe('')
    expect(s.dialogue).toEqual([])
    expect(await getSession(s.id)).toEqual(s)
  })

  test('saveSession bumps updatedAt', async () => {
    vi.useFakeTimers({ now: 1000, toFake: ['Date'] })
    const s = await newSession(3, 'poetry', 'p1')
    vi.setSystemTime(5000)
    await saveSession({ ...s, freewrite: 'hello' })
    const got = await getSession(s.id)
    expect(got?.freewrite).toBe('hello')
    expect(got?.updatedAt).toBe(5000)
    vi.useRealTimers()
  })

  test('listSessions filters by card, newest first', async () => {
    vi.useFakeTimers({ now: 1000, toFake: ['Date'] })
    const a = await newSession(3, 'poetry', 'p1')
    vi.setSystemTime(2000)
    await newSession(4, 'essay', 'p2')
    vi.setSystemTime(3000)
    const c = await newSession(3, 'journal', 'p3')
    vi.useRealTimers()
    expect((await listSessions({ cardId: 3 })).map((s) => s.id)).toEqual([c.id, a.id])
    expect((await listSessions({ style: 'essay' })).length).toBe(1)
    expect((await listSessions()).length).toBe(3)
  })

  test('inProgressSession finds the latest unfinished session', async () => {
    const s = await newSession(1, 'poetry', 'p1')
    expect((await inProgressSession())?.id).toBe(s.id)
    await saveSession({ ...s, status: 'complete', step: 'done' })
    expect(await inProgressSession()).toBeUndefined()
  })

  test('sessionCounts counts per card', async () => {
    await newSession(3, 'poetry', 'p1')
    await newSession(3, 'poetry', 'p1')
    await newSession(5, 'poetry', 'p1')
    const counts = await sessionCounts()
    expect(counts.get(3)).toBe(2)
    expect(counts.get(5)).toBe(1)
    expect(counts.get(0)).toBeUndefined()
  })
})

describe('seeds, notes, meta', () => {
  test('seeds', async () => {
    const seed = await addSeed({ sessionId: 's1', cardId: 2, text: 'a moon in a cup', used: false })
    let seeds = await listSeeds()
    expect(seeds.length).toBe(1)
    expect(seeds[0].used).toBe(false)
    await setSeedUsed(seed.id, true)
    seeds = await listSeeds()
    expect(seeds[0].used).toBe(true)
  })

  test('card and triad notes', async () => {
    await saveCardNotes(0, 'The Fool sets out')
    expect((await getCardNotes(0))?.beat).toBe('The Fool sets out')
    await saveTriadNotes(1, 'skill, balance, temptation')
    expect((await getTriadNotes(1))?.text).toBe('skill, balance, temptation')
  })

  test('meta', async () => {
    expect(await getMeta('lastExportAt')).toBeUndefined()
    await setMeta('lastExportAt', 42)
    expect(await getMeta('lastExportAt')).toBe(42)
  })
})
