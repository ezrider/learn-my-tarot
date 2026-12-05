import { render, screen } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import BuildGrid from '../../src/routes/BuildGrid.svelte'

const trayCard = (c: HTMLElement, id: number) =>
  c.querySelector(`.tray [data-card="${id}"]`) as HTMLElement | null

test('tap card then tap slot places it', async () => {
  const { container } = render(BuildGrid)
  await userEvent.click(trayCard(container, 1)!)
  await userEvent.click(screen.getByRole('button', { name: 'Row 1, column 1' }))
  expect(trayCard(container, 1)).toBeNull()
  expect(screen.getByRole('button', { name: 'Row 1, column 1' }).querySelector('img')).not.toBeNull()
})

test('wrong slot leaves the card in the tray with a gentle message', async () => {
  const { container } = render(BuildGrid)
  await userEvent.click(trayCard(container, 1)!)
  await userEvent.click(screen.getByRole('button', { name: 'Row 1, column 2' }))
  expect(trayCard(container, 1)).not.toBeNull()
  expect(screen.getByRole('status')).toHaveTextContent(/Not there/)
})

test('names hidden by default, can be shown', async () => {
  const { container } = render(BuildGrid)
  expect(container.querySelector('.tray')!.textContent).not.toContain('The Magician')
  await userEvent.click(screen.getByLabelText('Hide names'))
  expect(container.querySelector('.tray')!.textContent).toContain('The Magician')
})

test('full map mode offers the Fool slot', async () => {
  render(BuildGrid)
  await userEvent.click(screen.getByRole('button', { name: 'Full map' }))
  expect(screen.getByRole('button', { name: 'Above the rows' })).toBeInTheDocument()
})
