import type { RecallItem } from '../db/types'
import { triad } from '../data/map'

export const INTERVAL_DAYS = [0, 1, 3, 7, 14]
const DAY = 86_400_000

export function grade(item: RecallItem, correct: boolean, now: number): RecallItem {
  const box = (correct ? Math.min(5, item.box + 1) : 1) as RecallItem['box']
  return { ...item, box, due: now + INTERVAL_DAYS[box - 1] * DAY, updatedAt: now }
}

export function newItem(key: string, now: number): RecallItem {
  return { key, box: 1, due: now, updatedAt: now }
}

/** Due items first (lowest box first), then unseen keys; random among ties. */
export function pickNext(
  items: RecallItem[],
  allKeys: string[],
  now: number,
  rng: () => number = Math.random,
): string | null {
  const byKey = new Map(items.map((i) => [i.key, i]))
  const candidates = allKeys
    .map((key) => byKey.get(key) ?? { key, box: 1, due: now, updatedAt: 0, unseen: true })
    .filter((i) => i.due <= now)
  if (!candidates.length) return null
  const rank = (i: { box: number; unseen?: boolean }) => i.box * 2 + (i.unseen ? 1 : 0)
  const best = Math.min(...candidates.map(rank))
  const top = candidates.filter((i) => rank(i) === best)
  return top[Math.floor(rng() * top.length)].key
}

function cardsForKey(key: string): number[] {
  const [kind, n] = key.split(':')
  const v = Number(n)
  return kind === 'triad' ? triad(v).map((c) => c.id) : [v]
}

/** 0..1 per card: average of (box-1)/4 over every recall item touching that card. */
export function cardMastery(items: RecallItem[]): Map<number, number> {
  const sums = new Map<number, { total: number; n: number }>()
  for (const i of items) {
    for (const id of cardsForKey(i.key)) {
      const s = sums.get(id) ?? { total: 0, n: 0 }
      s.total += (i.box - 1) / 4
      s.n += 1
      sums.set(id, s)
    }
  }
  return new Map([...sums].map(([id, s]) => [id, s.total / s.n]))
}
