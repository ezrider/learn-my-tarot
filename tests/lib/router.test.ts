import { expect, test } from 'vitest'
import { navigate, parseHash } from '../../src/lib/router'

test('parses card route', () => {
  expect(parseHash('#/card/8')).toEqual({ name: 'card', params: { id: '8' } })
})
test('parses study and session routes', () => {
  expect(parseHash('#/study/build').name).toBe('build')
  expect(parseHash('#/study/recall').name).toBe('recall')
  expect(parseHash('#/session')).toEqual({ name: 'session', params: {} })
  expect(parseHash('#/session/abc-123')).toEqual({ name: 'session', params: { id: 'abc-123' } })
})
test('empty and unknown hashes go home', () => {
  expect(parseHash('').name).toBe('home')
  expect(parseHash('#/').name).toBe('home')
  expect(parseHash('#/nope').name).toBe('home')
})
test('navigate sets the hash', () => {
  navigate('/journal')
  expect(location.hash).toBe('#/journal')
})

test('glossary can point at a concept', () => {
  expect(parseHash('#/glossary/shadow')).toEqual({ name: 'glossary', params: { id: 'shadow' } })
  expect(parseHash('#/glossary')).toEqual({ name: 'glossary', params: {} })
})

test('write route carries a chosen card', () => {
  expect(parseHash('#/write/11')).toEqual({ name: 'session', params: { cardId: '11' } })
})
