import { render, screen } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { getCardNotes, getTriadNotes } from '../../src/db/repo'
import Triads from '../../src/routes/Triads.svelte'
import Walk from '../../src/routes/Walk.svelte'
import { resetDb } from '../helpers'

beforeEach(resetDb)

const next = () => userEvent.click(screen.getByRole('button', { name: /^Next/ }))

test('walk starts at the Fool and steps forward', async () => {
  render(Walk)
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('The Fool')
  await next()
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('The Magician')
  expect(screen.getByText(/Row 1 begins: Realm of the Gods/)).toBeInTheDocument()
})

test('row 2 marker appears at Justice', async () => {
  render(Walk)
  for (let i = 0; i < 8; i++) await next()
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Justice')
  expect(screen.getByText(/Row 2 begins: Realm of Earthly Reality and Ego Consciousness/)).toBeInTheDocument()
})

test('story beat is saved when moving on', async () => {
  render(Walk)
  await userEvent.type(screen.getByLabelText(/Story beat/), 'A wanderer steps off the cliff')
  await next()
  expect((await getCardNotes(0))?.beat).toBe('A wanderer steps off the cliff')
})

test('writing areas have spellcheck and autocorrect off', () => {
  render(Walk)
  const ta = screen.getByLabelText(/Story beat/)
  expect(ta).toHaveAttribute('spellcheck', 'false')
  expect(ta).toHaveAttribute('autocorrect', 'off')
})

test('triads shows seven columns and saves notes', async () => {
  render(Triads)
  const col1 = screen.getByRole('region', { name: 'Column 1' })
  expect(col1).toHaveTextContent('The Magician')
  expect(col1).toHaveTextContent('Justice')
  expect(col1).toHaveTextContent('The Devil')
  expect(screen.getAllByRole('region')).toHaveLength(7)
  await userEvent.type(screen.getByLabelText('Notes on column 1'), 'skill, judgement, temptation')
  await userEvent.tab()
  await expect.poll(async () => (await getTriadNotes(1))?.text).toBe('skill, judgement, temptation')
})
