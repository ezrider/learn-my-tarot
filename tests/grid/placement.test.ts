import { describe, expect, test } from 'vitest'
import { correctSlot, isComplete, newGrid, slotKey, slotsFor, tryPlace } from '../../src/grid/placement'

describe('placement', () => {
  test('row mode tray holds exactly that row', () => {
    const s = newGrid({ kind: 'row', row: 1 })
    expect([...s.tray].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(slotsFor({ kind: 'row', row: 1 })).toHaveLength(7)
  })

  test('column mode holds the triad', () => {
    const s = newGrid({ kind: 'column', column: 3 })
    expect([...s.tray].sort((a, b) => a - b)).toEqual([3, 10, 17])
  })

  test('tray is shuffled with the given rng', () => {
    const s = newGrid({ kind: 'row', row: 1 }, () => 0)
    expect(s.tray).not.toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  test('correct and wrong placements', () => {
    let s = newGrid({ kind: 'row', row: 2 })
    const right = tryPlace(s, 8, { row: 2, column: 1 })
    expect(right.correct).toBe(true)
    expect(right.state.tray).not.toContain(8)
    expect(right.state.placed[slotKey({ row: 2, column: 1 })]).toBe(8)
    s = right.state
    const wrong = tryPlace(s, 11, { row: 2, column: 2 })
    expect(wrong.correct).toBe(false)
    expect(wrong.state.tray).toContain(11)
  })

  test('drop outside grid returns card to tray', () => {
    const s = newGrid({ kind: 'row', row: 2 })
    const r = tryPlace(s, 8, null)
    expect(r.correct).toBe(false)
    expect(r.state.tray).toContain(8)
  })

  test('full map includes the Fool above the grid and completes', () => {
    let s = newGrid({ kind: 'full' })
    expect(s.tray).toHaveLength(22)
    expect(correctSlot(0)).toEqual({ row: 0, column: 4 })
    for (let id = 0; id < 22; id++) s = tryPlace(s, id, correctSlot(id)).state
    expect(isComplete(s, { kind: 'full' })).toBe(true)
    expect(s.tray).toEqual([])
  })
})
