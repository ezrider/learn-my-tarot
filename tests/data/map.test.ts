import { describe, expect, test } from 'vitest'
import { CARDS } from '../../src/data/cards'
import { getCard, neighbors, rowCards, ROWS, triad } from '../../src/data/map'

describe('cards', () => {
  test('22 cards in Marseilles order', () => {
    expect(CARDS.length).toBe(22)
    CARDS.forEach((c, i) => expect(c.id).toBe(i))
    expect(getCard(8).nameEn).toBe('Justice')
    expect(getCard(11).nameEn).toBe('Strength')
  })
  test('Fool has no row or column', () => {
    expect(getCard(0).row).toBeNull()
    expect(getCard(0).column).toBeNull()
  })
  test('book pages', () => {
    expect(getCard(0).page).toBe(23)
    expect(getCard(1).page).toBe(45)
    expect(getCard(11).page).toBe(201)
    expect(getCard(21).page).toBe(349)
  })
  test('marseilles roman numerals', () => {
    expect(getCard(4).roman).toBe('IIII')
    expect(getCard(19).roman).toBe('XVIIII')
  })
})

describe('map helpers', () => {
  test('rowCards', () => {
    expect(rowCards(2).map((c) => c.id)).toEqual([8, 9, 10, 11, 12, 13, 14])
  })
  test('triad', () => {
    expect(triad(1).map((c) => c.id)).toEqual([1, 8, 15])
    expect(triad(7).map((c) => c.id)).toEqual([7, 14, 21])
  })
  test('neighbors', () => {
    expect(neighbors(7).prev?.id).toBe(6)
    expect(neighbors(7).next?.id).toBe(8)
    expect(neighbors(0).prev).toBeNull()
    expect(neighbors(21).next).toBeNull()
  })
  test('row names', () => {
    expect(ROWS[0].name).toBe('Realm of the Gods')
    expect(ROWS[1].name).toBe('Realm of Earthly Reality and Ego Consciousness')
    expect(ROWS[2].name).toBe('Realm of Heavenly Illumination and Self-Realization')
  })
})
