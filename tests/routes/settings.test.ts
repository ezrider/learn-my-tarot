import { render, screen } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { exportAll } from '../../src/backup/backup'
import { listOwnerPrompts, listSessions, newSession, setMeta } from '../../src/db/repo'
import Home from '../../src/routes/Home.svelte'
import Settings from '../../src/routes/Settings.svelte'
import { resetDb } from '../helpers'

beforeEach(resetDb)

const fileOf = (content: string) => new File([content], 'backup.json', { type: 'application/json' })

test('importing a valid backup reports what was added', async () => {
  await newSession(3, 'poetry', 'poetry-1')
  const json = JSON.stringify(await exportAll())
  await resetDb()
  render(Settings)
  await userEvent.upload(screen.getByLabelText(/Import a backup/), fileOf(json))
  expect(await screen.findByRole('status')).toHaveTextContent(/1 added/)
  expect(await listSessions()).toHaveLength(1)
})

test('importing a damaged file shows a clear message and changes nothing', async () => {
  render(Settings)
  await userEvent.upload(screen.getByLabelText(/Import a backup/), fileOf('{"app":"something-else"}'))
  expect(await screen.findByRole('alert')).toHaveTextContent(/not a Jungian Tarot backup/)
  await userEvent.upload(screen.getByLabelText(/Import a backup/), fileOf('not json at all'))
  expect(await screen.findByRole('alert')).toHaveTextContent(/could not be read/)
  expect(await listSessions()).toHaveLength(0)
})

test('owner can add their own prompt', async () => {
  render(Settings)
  await userEvent.selectOptions(screen.getByLabelText('Prompt style'), 'essay')
  await userEvent.type(screen.getByLabelText('New prompt'), 'What would you never say aloud?')
  await userEvent.click(screen.getByRole('button', { name: 'Add prompt' }))
  await expect.poll(async () => (await listOwnerPrompts()).map((p) => [p.style, p.text])).toEqual([
    ['essay', 'What would you never say aloud?'],
  ])
  expect(await screen.findByText('What would you never say aloud?')).toBeInTheDocument()
})

test('home shows the backup reminder after 14 days without export', async () => {
  await setMeta('firstUseAt', Date.now() - 15 * 86_400_000)
  render(Home)
  expect(await screen.findByText(/haven't saved a backup/)).toBeInTheDocument()
  expect(screen.getByText(/Add to Home Screen/)).toBeInTheDocument()
})
