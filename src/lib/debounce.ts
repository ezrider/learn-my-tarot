/** Debounce an async-or-sync save. `flush()` runs any pending call immediately. */
export function debounced<A extends unknown[]>(fn: (...args: A) => unknown, ms: number) {
  let timer: ReturnType<typeof setTimeout> | null = null
  let lastArgs: A | null = null
  const run = () => {
    if (timer) clearTimeout(timer)
    timer = null
    if (lastArgs) {
      const args = lastArgs
      lastArgs = null
      return fn(...args)
    }
  }
  return {
    call(...args: A) {
      lastArgs = args
      if (timer) clearTimeout(timer)
      timer = setTimeout(run, ms)
    },
    flush: () => run(),
    pending: () => lastArgs !== null,
  }
}
