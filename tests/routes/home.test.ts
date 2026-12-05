import { render, screen, within } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { resetDb } from '../helpers'
import Home from '../../src/routes/Home.svelte'

beforeEach(async () => {
  await resetDb()
  location.hash = ''
})

test('shows the Fool above three named rows of seven', () => {
  render(Home)
  const map = screen.getByRole('region', { name: 'Map of the Journey' })
  const cards = within(map).getAllByRole('button')
  expect(cards).toHaveLength(22)
  expect(cards[0]).toHaveAccessibleName(/The Fool/)
  expect(screen.getByText('Realm of the Gods')).toBeInTheDocument()
  expect(screen.getByText('Realm of Earthly Reality and Ego Consciousness')).toBeInTheDocument()
  expect(screen.getByText('Realm of Heavenly Illumination and Self-Realization')).toBeInTheDocument()
})

test('clicking a card opens its page', async () => {
  render(Home)
  await userEvent.click(screen.getByRole('button', { name: /Justice/ }))
  expect(location.hash).toBe('#/card/8')
})

test('offers to resume an unfinished writing session', async () => {
  const { newSession } = await import('../../src/db/repo')
  const s = await newSession(2, 'poetry', 'poetry-1')
  render(Home)
  const link = await screen.findByRole('link', { name: /Resume your writing session/ })
  expect(link).toHaveAttribute('href', `#/session/${s.id}`)
})

test('a drawn but unrevealed session does not badge its card', async () => {
  const { newSession, saveSession } = await import('../../src/db/repo')
  const s = await newSession(16, 'journal', 'journal-1')
  await saveSession({ ...s, step: 'freewrite' })
  const { container } = render(Home)
  await screen.findByRole('link', { name: /Resume your writing session/ })
  expect(container.querySelector('.count')).toBeNull()
})
