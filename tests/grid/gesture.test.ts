import { expect, test } from 'vitest'
import { dragIntent } from '../../src/grid/gesture'

test('small moves are not drags', () => {
  expect(dragIntent(3, -4, 'touch')).toBe('wait')
  expect(dragIntent(3, -4, 'mouse')).toBe('wait')
})
test('touch: mostly horizontal swipe scrolls the tray, vertical starts a drag', () => {
  expect(dragIntent(40, -5, 'touch')).toBe('scroll')
  expect(dragIntent(8, -30, 'touch')).toBe('drag')
})
test('mouse drags in any direction', () => {
  expect(dragIntent(40, -5, 'mouse')).toBe('drag')
})
