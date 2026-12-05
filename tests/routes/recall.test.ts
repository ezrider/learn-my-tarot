import { render, screen } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { getRecallItems } from '../../src/db/repo'
import Recall from '../../src/routes/Recall.svelte'
import { resetDb } from '../helpers'

beforeEach(resetDb)

test('answering a question records it and offers the next', async () => {
  render(Recall)
  const choices = await screen.findAllByRole('button', { name: /.+/, description: 'answer choice' })
  expect(choices.length).toBeGreaterThanOrEqual(3)
  await userEvent.click(choices[0])
  expect(screen.getByRole('status')).toHaveTextContent(/Yes|The answer is/)
  await expect.poll(async () => (await getRecallItems()).length).toBe(1)
  expect(screen.getByRole('button', { name: 'Next question' })).toBeInTheDocument()
})

test('no points or streaks are shown', async () => {
  const { container } = render(Recall)
  await screen.findAllByRole('button', { description: 'answer choice' })
  expect(container.textContent).not.toMatch(/score|points|streak/i)
})
