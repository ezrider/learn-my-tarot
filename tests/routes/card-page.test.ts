import { render, screen } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { inProgressSession, listSessions, newSession, saveCardNotes, saveSession } from '../../src/db/repo'
import CardPage from '../../src/routes/CardPage.svelte'
import { resetDb } from '../helpers'

beforeEach(async () => {
  await resetDb()
  location.hash = ''
})

test('shows identity, place on the map and book page', () => {
  render(CardPage, { id: 11 })
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Strength')
  expect(screen.getByText('XI')).toBeInTheDocument()
  expect(screen.getByText('La Force')).toBeInTheDocument()
  expect(screen.getByText(/Realm of Earthly Reality and Ego Consciousness/)).toBeInTheDocument()
  expect(screen.getByText('Nichols, p. 201')).toBeInTheDocument()
})

test('links to neighbours and triad partners', () => {
  render(CardPage, { id: 11 })
  expect(screen.getByRole('link', { name: /Previous.*Wheel of Fortune/ })).toHaveAttribute('href', '#/card/10')
  expect(screen.getByRole('link', { name: /Next.*Hanged Man/ })).toHaveAttribute('href', '#/card/12')
  const triad = screen.getByRole('region', { name: 'Column 4' })
  expect(triad.querySelector('a[href="#/card/4"]')).not.toBeNull()
  expect(triad.querySelector('a[href="#/card/18"]')).not.toBeNull()
})

test('shows the saved story beat', async () => {
  await saveCardNotes(11, 'She calms the lion without force')
  render(CardPage, { id: 11 })
  expect(await screen.findByText('She calms the lion without force')).toBeInTheDocument()
})

test('start a session with this card opens the writer without creating a record yet', async () => {
  render(CardPage, { id: 11 })
  await userEvent.click(screen.getByRole('button', { name: /Start a writing session/ }))
  expect(location.hash).toBe('#/write/11')
  expect(await inProgressSession()).toBeUndefined()
  expect(await listSessions()).toHaveLength(0)
})

test('unrevealed sessions are not listed on the card page', async () => {
  const s = await newSession(11, 'journal', 'journal-1')
  await saveSession({ ...s, step: 'dialogue' })
  render(CardPage, { id: 11 })
  await screen.findByText(/No story beat yet/)
  await new Promise((r) => setTimeout(r, 50))
  expect(screen.queryByText(/in progress/)).toBeNull()
})
