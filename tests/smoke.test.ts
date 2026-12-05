import { render, screen } from '@testing-library/svelte'
import { expect, test } from 'vitest'
import App from '../src/App.svelte'

test('app renders the map heading', () => {
  render(App)
  expect(screen.getByText('Map of the Journey')).toBeInTheDocument()
})
