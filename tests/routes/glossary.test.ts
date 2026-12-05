import { render, screen } from '@testing-library/svelte'
import { expect, test } from 'vitest'
import Glossary from '../../src/routes/Glossary.svelte'

test('lists concepts with linked cards and the practice guide', () => {
  render(Glossary)
  expect(screen.getByRole('heading', { name: 'Shadow' })).toBeInTheDocument()
  const shadow = screen.getByRole('region', { name: 'Shadow' })
  expect(shadow.querySelector('a[href="#/card/15"]')).not.toBeNull()
  expect(screen.getByRole('heading', { name: 'Active imagination as a practice' })).toBeInTheDocument()
})
