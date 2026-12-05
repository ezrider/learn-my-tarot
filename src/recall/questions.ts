import { CARDS } from '../data/cards'
import { getCard, ROWS, triad } from '../data/map'

export interface Question {
  key: string
  prompt: string
  answer: string
  choices: string[]
}

export function allQuestionKeys(): string[] {
  return [
    ...CARDS.map((c) => `number:${c.id}`),
    ...CARDS.filter((c) => c.row).map((c) => `row:${c.id}`),
    ...[1, 2, 3, 4, 5, 6, 7].map((c) => `triad:${c}`),
  ]
}

function shuffle<T>(a: T[], rng: () => number): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

function withDistractors(answer: string, pool: string[], n: number, rng: () => number): string[] {
  const others = shuffle(pool.filter((p) => p !== answer), rng).slice(0, n - 1)
  return shuffle([answer, ...others], rng)
}

const triadLabel = (col: number) => triad(col).map((c) => c.nameEn).join(' · ')

export function makeQuestion(key: string, rng: () => number = Math.random): Question {
  const [kind, raw] = key.split(':')
  const n = Number(raw)
  if (kind === 'number') {
    const card = getCard(n)
    const answer = card.nameEn
    return {
      key,
      prompt: `Which card is ${card.roman}?`,
      answer,
      choices: withDistractors(answer, CARDS.map((c) => c.nameEn), 4, rng),
    }
  }
  if (kind === 'row') {
    const card = getCard(n)
    const answer = ROWS[card.row! - 1].name
    return {
      key,
      prompt: `Which row is ${card.nameEn} in?`,
      answer,
      choices: ROWS.map((r) => r.name),
    }
  }
  if (kind === 'triad') {
    const answer = triadLabel(n)
    return {
      key,
      prompt: `Which three cards make up column ${n}?`,
      answer,
      choices: withDistractors(answer, [1, 2, 3, 4, 5, 6, 7].map(triadLabel), 4, rng),
    }
  }
  throw new Error(`Unknown question key ${key}`)
}
