import { describe, expect, test } from 'vitest'
import type { RecallItem } from '../../src/db/types'
import { cardMastery, grade, INTERVAL_DAYS, pickNext } from '../../src/recall/leitner'
import { allQuestionKeys, makeQuestion } from '../../src/recall/questions'

const DAY = 86_400_000
const item = (key: string, box: RecallItem['box'], due = 0): RecallItem => ({ key, box, due, updatedAt: 0 })

describe('leitner', () => {
  test('intervals', () => expect(INTERVAL_DAYS).toEqual([0, 1, 3, 7, 14]))
  test('correct moves up a box', () => {
    const g = grade(item('number:1', 2), true, 1000)
    expect(g.box).toBe(3)
    expect(g.due).toBe(1000 + 3 * DAY)
    expect(g.updatedAt).toBe(1000)
  })
  test('wrong goes back to box 1, due now', () => {
    const g = grade(item('number:1', 4), false, 1000)
    expect(g.box).toBe(1)
    expect(g.due).toBe(1000)
  })
  test('box 5 stays at 5', () => {
    expect(grade(item('number:1', 5), true, 0).box).toBe(5)
  })
  test('pickNext prefers due low boxes, then unseen keys', () => {
    const items = [item('a', 3, 0), item('b', 1, 0), item('c', 1, 10 * DAY)]
    expect(pickNext(items, ['a', 'b', 'c'], DAY)).toBe('b')
    expect(pickNext([item('a', 3, 5 * DAY)], ['a', 'z'], DAY)).toBe('z')
    expect(pickNext([item('a', 3, 5 * DAY)], ['a'], DAY)).toBeNull()
  })
  test('cardMastery averages boxes per card', () => {
    const m = cardMastery([item('number:13', 5), item('row:13', 1)])
    expect(m.get(13)).toBeCloseTo(0.5)
    expect(m.get(1)).toBeUndefined()
  })
})

describe('questions', () => {
  test('keys cover numbers, rows and triads', () => {
    const keys = allQuestionKeys()
    expect(keys).toContain('number:0')
    expect(keys).toContain('number:21')
    expect(keys).toContain('row:9')
    expect(keys).not.toContain('row:0')
    expect(keys).toContain('triad:7')
    expect(keys).toHaveLength(22 + 21 + 7)
  })
  test('number question', () => {
    const q = makeQuestion('number:13')
    expect(q.prompt).toBe('Which card is XIII?')
    expect(q.answer).toBe('Death')
    expect(new Set(q.choices).size).toBe(4)
    expect(q.choices).toContain('Death')
  })
  test('row question', () => {
    const q = makeQuestion('row:9')
    expect(q.prompt).toBe('Which row is The Hermit in?')
    expect(q.answer).toBe('Realm of Earthly Reality and Ego Consciousness')
    expect(q.choices).toHaveLength(3)
  })
  test('triad question', () => {
    const q = makeQuestion('triad:1')
    expect(q.prompt).toBe('Which three cards make up column 1?')
    expect(q.answer).toBe('The Magician · Justice · The Devil')
    expect(new Set(q.choices).size).toBe(4)
  })
})
