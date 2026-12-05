import { render, screen, within } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { addSeed, listSeeds, newSession, saveSession } from '../../src/db/repo'
import Journal from '../../src/routes/Journal.svelte'
import Seeds from '../../src/routes/Seeds.svelte'
import { resetDb } from '../helpers'

beforeEach(resetDb)

test('empty journal', async () => {
  render(Journal)
  expect(await screen.findByText('No sessions yet')).toBeInTheDocument()
})

test('lists sessions newest first and filters by style', async () => {
  vi.useFakeTimers({ now: 1000, toFake: ['Date'] })
  const a = await newSession(17, 'poetry', 'poetry-1')
  await saveSession({ ...a, step: 'done', status: 'complete' })
  vi.setSystemTime(2000)
  const b = await newSession(9, 'essay', 'essay-1')
  await saveSession({ ...b, step: 'done', status: 'complete' })
  vi.useRealTimers()
  render(Journal)
  const items = await screen.findAllByRole('listitem')
  expect(items[0]).toHaveTextContent('The Hermit')
  expect(items[0]).toHaveTextContent('essay')
  expect(items[1]).toHaveTextContent('The Star')
  await userEvent.selectOptions(screen.getByLabelText('Style'), 'poetry')
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  expect(screen.getByRole('listitem')).toHaveTextContent('The Star')
})

test('unfinished session before reveal does not show its card', async () => {
  const s = await newSession(13, 'journal', 'journal-1')
  await saveSession({ ...s, step: 'freewrite' })
  render(Journal)
  const item = await screen.findByRole('listitem')
  expect(item).not.toHaveTextContent('Death')
  expect(item).toHaveTextContent('Unrevealed card')
})

test('seeds list with source, mark used and copy', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  await addSeed({ sessionId: 's1', cardId: 18, text: 'dogs barking at a pale light', used: false })
  render(Seeds)
  const item = await screen.findByRole('listitem')
  expect(item).toHaveTextContent('dogs barking at a pale light')
  expect(item).toHaveTextContent('The Moon')
  await userEvent.click(within(item).getByRole('button', { name: 'Copy' }))
  expect(writeText).toHaveBeenCalledWith('dogs barking at a pale light')
  await userEvent.click(within(item).getByRole('checkbox', { name: 'Used' }))
  await expect.poll(async () => (await listSeeds())[0].used).toBe(true)
})
