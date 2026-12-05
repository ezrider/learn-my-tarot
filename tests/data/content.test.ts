import { expect, test } from 'vitest'
import { CARDS } from '../../src/data/cards'
import { CONCEPTS, getConcept } from '../../src/data/concepts'
import { PROMPTS } from '../../src/data/prompts'

const IDS = ['ego', 'persona', 'shadow', 'anima-animus', 'self', 'collective-unconscious', 'archetype',
  'projection', 'individuation', 'compensation', 'active-imagination', 'four-functions', 'trickster',
  'great-mother', 'wise-old-man', 'hero']

test('every card has an archetype text and resolvable concepts', () => {
  for (const c of CARDS) {
    expect(c.archetype.length, c.nameEn).toBeGreaterThan(40)
    expect(c.conceptIds.length, c.nameEn).toBeGreaterThan(0)
    for (const id of c.conceptIds) expect(getConcept(id), `${c.nameEn} → ${id}`).toBeDefined()
  }
})

test('the glossary has the planned concepts, each linked both ways', () => {
  expect(CONCEPTS.map((c) => c.id).sort()).toEqual([...IDS].sort())
  for (const concept of CONCEPTS) {
    expect(concept.text.length).toBeGreaterThan(80)
    expect(concept.cardIds.length, concept.id).toBeGreaterThan(0)
    for (const id of concept.cardIds) expect(CARDS[id].conceptIds).toContain(concept.id)
  }
})

test('at least six prompts per style, none naming a card', () => {
  for (const style of ['poetry', 'essay', 'journal'] as const) {
    expect(PROMPTS.filter((p) => p.style === style).length).toBeGreaterThanOrEqual(6)
  }
  for (const p of PROMPTS) {
    for (const c of CARDS) {
      expect(p.text.includes(c.nameEn), `${p.id} names ${c.nameEn}`).toBe(false)
    }
  }
  expect(new Set(PROMPTS.map((p) => p.id)).size).toBe(PROMPTS.length)
})
