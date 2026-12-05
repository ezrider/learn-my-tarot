import { CARDS } from '../data/cards'
import type { SessionStep, Style } from '../db/types'

export const STEPS: SessionStep[] = ['choose', 'sit', 'freewrite', 'dialogue', 'reveal', 'seed', 'done']

export function nextStep(s: SessionStep): SessionStep {
  return STEPS[Math.min(STEPS.indexOf(s) + 1, STEPS.length - 1)]
}

export function prevStep(s: SessionStep): SessionStep {
  return STEPS[Math.max(STEPS.indexOf(s) - 1, 0)]
}

export function labelsVisible(s: SessionStep): boolean {
  return STEPS.indexOf(s) >= STEPS.indexOf('reveal')
}

/** Random card; with preferFewer, only among cards with the fewest sessions. */
export function drawCard(counts: Map<number, number>, preferFewer: boolean, rng: () => number = Math.random): number {
  let pool = CARDS.map((c) => c.id)
  if (preferFewer) {
    const min = Math.min(...pool.map((id) => counts.get(id) ?? 0))
    pool = pool.filter((id) => (counts.get(id) ?? 0) === min)
  }
  return pool[Math.floor(rng() * pool.length)]
}

export function pickPrompt(
  style: Style,
  prompts: { id: string; style: Style; text: string }[],
  rng: () => number = Math.random,
): string {
  const pool = prompts.filter((p) => p.style === style)
  return pool.length ? pool[Math.floor(rng() * pool.length)].id : ''
}

export const STYLES: Style[] = ['poetry', 'essay', 'journal']
