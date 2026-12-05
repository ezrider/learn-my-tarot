import { cleanup, render, screen } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { getSession, inProgressSession, listSeeds, newSession, saveSession } from '../../src/db/repo'
import type { SessionStep } from '../../src/db/types'
import Session from '../../src/routes/Session.svelte'
import { resetDb } from '../helpers'

beforeEach(async () => {
  await resetDb()
  location.hash = ''
  document.title = 'Jungian Tarot'
})

async function sessionAt(cardId: number, step: SessionStep) {
  const s = await newSession(cardId, 'journal', 'journal-1')
  await saveSession({ ...s, step })
  location.hash = `#/session/${s.id}`
  return s.id
}

function setVisibility(state: 'hidden' | 'visible') {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
  document.dispatchEvent(new Event('visibilitychange'))
}

test('no card identity in DOM, title or hash before reveal', async () => {
  for (const step of ['sit', 'freewrite', 'dialogue'] as const) {
    const id = await sessionAt(13, step)
    const { container } = render(Session, { id })
    await screen.findByTestId(`step-${step}`)
    const texts = [
      container.textContent ?? '',
      ...[...container.querySelectorAll('img')].map((i) => i.alt),
      ...[...container.querySelectorAll('[title]')].map((e) => e.getAttribute('title') ?? ''),
      ...[...container.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label') ?? ''),
      document.title,
      location.hash,
    ].join(' | ')
    for (const leak of ['Death', 'XIII', 'Realm', 'sans nom']) expect(texts, `${step}: ${leak}`).not.toContain(leak)
    cleanup()
  }
})

test('reveal shows the card identity and place', async () => {
  const id = await sessionAt(13, 'reveal')
  render(Session, { id })
  await screen.findByTestId('step-reveal')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Death')
  expect(screen.getByText(/XIII/)).toBeInTheDocument()
  expect(screen.getByText(/Realm of Earthly Reality and Ego Consciousness/)).toBeInTheDocument()
})

test('autosave flushes on visibilitychange and resumes step', async () => {
  const id = await sessionAt(4, 'freewrite')
  render(Session, { id })
  await screen.findByTestId('step-freewrite')
  await userEvent.type(screen.getByLabelText('Free-write'), 'a throne of stone')
  setVisibility('hidden')
  await expect.poll(async () => (await getSession(id))?.freewrite).toBe('a throne of stone')
  setVisibility('visible')
  cleanup()
  render(Session, { id })
  await screen.findByTestId('step-freewrite')
  expect(screen.getByLabelText('Free-write')).toHaveValue('a throne of stone')
})

test('dialogue turns alternate between me and the figure', async () => {
  const id = await sessionAt(4, 'dialogue')
  render(Session, { id })
  await screen.findByTestId('step-dialogue')
  expect(screen.getByLabelText('Me (1)')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: /Add the figure's reply/ }))
  expect(screen.getByLabelText('Figure (2)')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: /Add your reply/ }))
  expect(screen.getByLabelText('Me (3)')).toBeInTheDocument()
})

test('saving a seed completes the session', async () => {
  const id = await sessionAt(17, 'seed')
  render(Session, { id })
  await screen.findByTestId('step-seed')
  await userEvent.type(screen.getByLabelText(/Your seed/), 'water poured on dry ground')
  await userEvent.click(screen.getByRole('button', { name: /Save seed and finish/ }))
  await expect.poll(async () => (await getSession(id))?.status).toBe('complete')
  const seeds = await listSeeds()
  expect(seeds).toHaveLength(1)
  expect(seeds[0]).toMatchObject({ sessionId: id, cardId: 17, text: 'water poured on dry ground' })
})

test('choosing: draw a card and begin goes to the image with a prompt chosen', async () => {
  render(Session, {})
  await userEvent.click(await screen.findByRole('radio', { name: 'Poetry' }))
  await userEvent.click(screen.getByRole('button', { name: /Draw a card and begin/ }))
  await screen.findByTestId('step-sit')
  const s = await inProgressSession()
  expect(s?.step).toBe('sit')
  expect(s?.style).toBe('poetry')
  expect(s?.promptId).toMatch(/^poetry-/)
  expect(location.hash).toBe(`#/session/${s?.id}`)
})
