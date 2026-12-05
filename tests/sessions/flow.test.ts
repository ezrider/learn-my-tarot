import { expect, test } from 'vitest'
import { drawCard, labelsVisible, nextStep, pickPrompt, prevStep, STEPS } from '../../src/sessions/flow'

test('steps in order', () => {
  expect(STEPS).toEqual(['choose', 'sit', 'freewrite', 'dialogue', 'reveal', 'seed', 'done'])
  expect(nextStep('sit')).toBe('freewrite')
  expect(nextStep('done')).toBe('done')
  expect(prevStep('freewrite')).toBe('sit')
  expect(prevStep('choose')).toBe('choose')
})

test('labels only from reveal on', () => {
  for (const s of ['choose', 'sit', 'freewrite', 'dialogue'] as const) expect(labelsVisible(s)).toBe(false)
  for (const s of ['reveal', 'seed', 'done'] as const) expect(labelsVisible(s)).toBe(true)
})

test('drawCard prefers least-used cards when asked', () => {
  const counts = new Map<number, number>()
  for (let id = 0; id < 22; id++) counts.set(id, 2)
  counts.set(5, 0)
  counts.set(17, 0)
  for (let i = 0; i < 30; i++) expect([5, 17]).toContain(drawCard(counts, true))
})

test('drawCard covers all cards when counts are equal or preference is off', () => {
  const seen = new Set<number>()
  const rngs = Array.from({ length: 22 }, (_, i) => () => (i + 0.5) / 22)
  for (const rng of rngs) seen.add(drawCard(new Map(), true, rng))
  expect(seen.size).toBe(22)
  expect(drawCard(new Map([[3, 0]]), false, () => 0.99)).toBe(21)
})

test('pickPrompt picks a prompt of the style', () => {
  const prompts = [
    { id: 'a', style: 'poetry' as const, text: 'x' },
    { id: 'b', style: 'essay' as const, text: 'y' },
    { id: 'c', style: 'poetry' as const, text: 'z' },
  ]
  expect(pickPrompt('essay', prompts)).toBe('b')
  expect(pickPrompt('poetry', prompts, () => 0.9)).toBe('c')
})
