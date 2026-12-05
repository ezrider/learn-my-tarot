import { CARDS, type Card, type Row } from './cards'

export const ROWS: { row: Row; name: string; theme: string }[] = [
  {
    row: 1,
    name: 'Realm of the Gods',
    theme: 'The great archetypal figures, the "family" of the psyche, that the young ego must first meet and then outgrow.',
  },
  {
    row: 2,
    name: 'Realm of Earthly Reality and Ego Consciousness',
    theme: 'The hero makes a place in the world, meets limits, and finally turns inward.',
  },
  {
    row: 3,
    name: 'Realm of Heavenly Illumination and Self-Realization',
    theme: 'Light breaks in from beyond the ego, which comes to serve the wider Self.',
  },
]

export function getCard(id: number): Card {
  const card = CARDS[id]
  if (!card) throw new RangeError(`No card with id ${id}`)
  return card
}

export function rowCards(row: Row): Card[] {
  return CARDS.filter((c) => c.row === row)
}

export function triad(column: number): Card[] {
  return [column, column + 7, column + 14].map(getCard)
}

export function neighbors(id: number): { prev: Card | null; next: Card | null } {
  return { prev: CARDS[id - 1] ?? null, next: CARDS[id + 1] ?? null }
}
