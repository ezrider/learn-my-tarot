<script lang="ts">
  import { onMount } from 'svelte'
  import { exportAll, ImportError, mergeImport, toMarkdown, validateExport } from '../backup/backup'
  import { PROMPTS } from '../data/prompts'
  import { deleteOwnerPrompt, getMeta, listOwnerPrompts, listSeeds, listSessions, saveOwnerPrompt } from '../db/repo'
  import type { OwnerPrompt, Style } from '../db/types'
  import { getTheme, setTheme, type Theme } from '../lib/theme'

  let lastExport = $state<number | undefined>(undefined)
  let status = $state('')
  let error = $state('')
  let theme = $state<Theme>(getTheme())
  let ownerPrompts = $state<OwnerPrompt[]>([])
  let newStyle = $state<Style>('poetry')
  let newText = $state('')

  const today = () => new Date().toISOString().slice(0, 10)

  function download(name: string, content: string, type: string) {
    const url = URL.createObjectURL(new Blob([content], { type }))
    const a = Object.assign(document.createElement('a'), { href: url, download: name })
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function exportJson() {
    const file = await exportAll()
    download(`jungian-tarot-${today()}.json`, JSON.stringify(file, null, 1), 'application/json')
    lastExport = file.exportedAt
    status = 'Backup saved.'
  }

  async function exportMarkdown() {
    const all = [...PROMPTS, ...ownerPrompts]
    const md = toMarkdown(await listSessions(), await listSeeds(), (id) => all.find((p) => p.id === id)?.text)
    download(`jungian-tarot-writing-${today()}.md`, md, 'text/markdown')
    status = 'Writing exported as Markdown.'
  }

  async function importFile(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    status = ''
    error = ''
    if (!file) return
    let parsed: unknown
    try {
      parsed = JSON.parse(await file.text())
    } catch {
      error = 'That file could not be read. Is it a backup file saved from this app?'
      input.value = ''
      return
    }
    try {
      const r = await mergeImport(validateExport(parsed))
      status = `Import finished: ${r.added} added, ${r.updated} updated, ${r.skipped} already up to date.`
      ownerPrompts = await listOwnerPrompts()
    } catch (err) {
      error = err instanceof ImportError ? err.message : 'Import failed. Nothing was changed.'
    }
    input.value = ''
  }

  async function addPrompt() {
    const text = newText.trim()
    if (!text) return
    await saveOwnerPrompt({ id: `own-${crypto.randomUUID()}`, style: newStyle, text })
    newText = ''
    ownerPrompts = await listOwnerPrompts()
  }

  async function removePrompt(id: string) {
    await deleteOwnerPrompt(id)
    ownerPrompts = await listOwnerPrompts()
  }

  onMount(async () => {
    lastExport = await getMeta('lastExportAt')
    ownerPrompts = await listOwnerPrompts()
  })
</script>

<header class="page-head">
  <h1>Settings</h1>
</header>

<div class="settings">
  <section class="panel">
    <h2>Backup</h2>
    <p>
      Your writing lives only in this browser on this device. Save a backup now and then, and use it to move your journal
      between your laptop and iPad.
    </p>
    <p class="muted">Last backup: {lastExport ? new Date(lastExport).toLocaleString() : 'never'}</p>
    <div class="buttons">
      <button class="primary" onclick={exportJson}>Save a backup file</button>
      <button onclick={exportMarkdown}>Export writing as Markdown</button>
    </div>
    <label class="import">
      <span>Import a backup file</span>
      <input type="file" accept="application/json,.json" onchange={importFile} />
    </label>
    <p class="muted small">Importing never deletes anything. If an item exists in both places, the more recently edited version is kept.</p>
    {#if status}<p role="status" class="ok">{status}</p>{/if}
    {#if error}<p role="alert" class="err">{error}</p>{/if}
  </section>

  <section class="panel">
    <h2>My prompts</h2>
    <p class="muted">Your own prompts join the built-in ones when a session picks a prompt.</p>
    {#if ownerPrompts.length}
      <ul class="prompts">
        {#each ownerPrompts as p (p.id)}
          <li><span class="tag">{p.style}</span> <span>{p.text}</span> <button onclick={() => removePrompt(p.id)}>Remove</button></li>
        {/each}
      </ul>
    {/if}
    <div class="new-prompt">
      <label>
        <span class="visually-hidden">Prompt style</span>
        <select bind:value={newStyle} aria-label="Prompt style">
          <option value="poetry">poetry</option>
          <option value="essay">essay</option>
          <option value="journal">journal</option>
        </select>
      </label>
      <input type="text" aria-label="New prompt" bind:value={newText} placeholder="Write a prompt…" />
      <button onclick={addPrompt}>Add prompt</button>
    </div>
  </section>

  <section class="panel">
    <h2>Appearance</h2>
    <div class="buttons" role="radiogroup" aria-label="Theme">
      {#each [['system', 'Match device'], ['light', 'Light'], ['dark', 'Dark']] as [value, label] (value)}
        <label class="radio">
          <input type="radio" name="theme" {value} bind:group={theme} onchange={() => setTheme(theme)} /> {label}
        </label>
      {/each}
    </div>
  </section>

  <section class="panel">
    <h2>On iPad</h2>
    <p>
      Open this app in Safari, tap Share, then <strong>Add to Home Screen</strong>. Launched from the Home Screen it works
      offline, and Safari is far less likely to clear its data.
    </p>
  </section>
</div>

<style>
  .settings { max-width: 760px; display: grid; gap: 1rem; }
  h2 { margin-top: 0; font-size: 1.2rem; }
  .muted { color: var(--muted); }
  .small { font-size: 0.85rem; }
  .buttons { display: flex; flex-wrap: wrap; gap: 0.6rem; margin: 0.5rem 0 1rem; }
  .import { display: grid; gap: 0.35rem; }
  .ok { color: var(--ok); }
  .err { color: var(--accent); font-weight: 600; }
  .prompts { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
  .prompts li { display: flex; gap: 0.6rem; align-items: center; }
  .prompts li span:nth-child(2) { flex: 1; font-family: var(--font-body); }
  .tag { font-size: 0.75rem; padding: 0.1rem 0.5rem; border-radius: 999px; background: var(--surface-2); color: var(--muted); }
  .new-prompt { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .new-prompt input { flex: 1; min-width: 220px; }
  .radio { display: flex; gap: 0.35rem; align-items: center; min-height: 44px; }
</style>
