import { CARDS, type Row } from '../data/cards'

export type Slot = { row: Row | 0; column: number }
export type Mode = { kind: 'row'; row: Row } | { kind: 'full' } | { kind: 'column'; column: number }
export type GridState = { tray: number[]; placed: Record<string, number> }

export const FOOL_SLOT: Slot = { row: 0, column: 4 }

export const slotKey = (s: Slot): string => `${s.row}-${s.column}`

export function correctSlot(cardId: number): Slot {
  const c = CARDS[cardId]
  return c.row === null || c.column === null ? FOOL_SLOT : { row: c.row, column: c.column }
}

function cardsFor(mode: Mode): number[] {
  if (mode.kind === 'full') return CARDS.map((c) => c.id)
  if (mode.kind === 'row') return CARDS.filter((c) => c.row === mode.row).map((c) => c.id)
  return CARDS.filter((c) => c.column === mode.column).map((c) => c.id)
}

export function slotsFor(mode: Mode): Slot[] {
  return cardsFor(mode).map(correctSlot)
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function newGrid(mode: Mode, rng: () => number = Math.random): GridState {
  return { tray: shuffle(cardsFor(mode), rng), placed: {} }
}

export function tryPlace(
  state: GridState,
  cardId: number,
  slot: Slot | null,
): { state: GridState; correct: boolean } {
  const target = correctSlot(cardId)
  const correct = slot !== null && slot.row === target.row && slot.column === target.column
  if (!correct) return { state, correct: false }
  return {
    correct: true,
    state: {
      tray: state.tray.filter((id) => id !== cardId),
      placed: { ...state.placed, [slotKey(target)]: cardId },
    },
  }
}

export function isComplete(state: GridState, mode: Mode): boolean {
  return state.tray.length === 0 && slotsFor(mode).every((s) => slotKey(s) in state.placed)
}
