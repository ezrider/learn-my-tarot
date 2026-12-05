export type Intent = 'wait' | 'drag' | 'scroll'

/**
 * Decide what a pointer move from a tray card means. On touch, a mostly
 * horizontal swipe scrolls the tray (the browser pans it; tray cards use
 * touch-action: pan-x) and anything more vertical lifts the card.
 */
export function dragIntent(dx: number, dy: number, pointerType: string): Intent {
  if (Math.hypot(dx, dy) < 6) return 'wait'
  if (pointerType === 'touch' && Math.abs(dx) > Math.abs(dy)) return 'scroll'
  return 'drag'
}
