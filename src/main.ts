import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import { initStorage } from './backup/reminder'
import { applyTheme } from './lib/theme'

applyTheme()
void initStorage()

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
