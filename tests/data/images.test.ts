/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { CARDS } from '../../src/data/cards'

test('every card has a bundled image', () => {
  for (const c of CARDS) {
    expect(existsSync(`public/cards/${String(c.id).padStart(2, '0')}.webp`), c.nameEn).toBe(true)
  }
})

test('image credits recorded', () => {
  expect(readFileSync('CREDITS.md', 'utf8')).toContain('Wikimedia Commons')
})
