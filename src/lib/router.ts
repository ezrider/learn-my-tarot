import { readable } from 'svelte/store'

export type RouteName =
  | 'home' | 'card' | 'build' | 'walk' | 'triads' | 'recall' | 'session'
  | 'journal' | 'seeds' | 'glossary' | 'settings'

export interface Route {
  name: RouteName
  params: Record<string, string>
}

const PATTERNS: [RegExp, RouteName, string[]][] = [
  [/^\/card\/(\d+)$/, 'card', ['id']],
  [/^\/study\/build$/, 'build', []],
  [/^\/study\/walk$/, 'walk', []],
  [/^\/study\/triads$/, 'triads', []],
  [/^\/study\/recall$/, 'recall', []],
  [/^\/session(?:\/([\w-]+))?$/, 'session', ['id']],
  [/^\/write\/(\d+)$/, 'session', ['cardId']],
  [/^\/journal$/, 'journal', []],
  [/^\/seeds$/, 'seeds', []],
  [/^\/glossary(?:\/([\w-]+))?$/, 'glossary', ['id']],
  [/^\/settings$/, 'settings', []],
]

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/'
  for (const [re, name, keys] of PATTERNS) {
    const m = path.match(re)
    if (m) {
      const params: Record<string, string> = {}
      keys.forEach((k, i) => {
        if (m[i + 1] !== undefined) params[k] = m[i + 1]
      })
      return { name, params }
    }
  }
  return { name: 'home', params: {} }
}

export function navigate(path: string): void {
  location.hash = path.startsWith('/') ? path : `/${path}`
}

export const route = readable<Route>(parseHash(location.hash), (set) => {
  const update = () => set(parseHash(location.hash))
  window.addEventListener('hashchange', update)
  update()
  return () => window.removeEventListener('hashchange', update)
})
