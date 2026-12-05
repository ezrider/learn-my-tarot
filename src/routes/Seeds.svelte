<script lang="ts">
  import { onMount } from 'svelte'
  import { getCard } from '../data/map'
  import { listSeeds, setSeedUsed } from '../db/repo'
  import type { Seed } from '../db/types'

  let seeds = $state<Seed[]>([])
  let loaded = $state(false)
  let copied = $state<string | null>(null)
  let hideUsed = $state(false)

  const shown = $derived(hideUsed ? seeds.filter((s) => !s.used) : seeds)

  async function copy(s: Seed) {
    await navigator.clipboard?.writeText(s.text)
    copied = s.id
    setTimeout(() => (copied = null), 1500)
  }

  async function toggleUsed(s: Seed, used: boolean) {
    s.used = used
    await setSeedUsed(s.id, used)
  }

  onMount(async () => {
    seeds = await listSeeds()
    loaded = true
  })
</script>

<header class="page-head">
  <h1>Seeds</h1>
  <p class="lede">Lines and images from your sessions, waiting to grow into writing.</p>
</header>

<label class="toggle"><input type="checkbox" bind:checked={hideUsed} /> Hide used seeds</label>

{#if loaded && seeds.length === 0}
  <p class="empty">No seeds yet. Each writing session ends by keeping one.</p>
{:else}
  <ul class="seeds">
    {#each shown as s (s.id)}
      <li class:used={s.used}>
        <p class="text">{s.text}</p>
        <div class="row">
          <a href="#/session/{s.sessionId}" class="source">{getCard(s.cardId).nameEn}</a>
          <label class="used-toggle">
            <input type="checkbox" checked={s.used} onchange={(e) => toggleUsed(s, e.currentTarget.checked)} /> Used
          </label>
          <button onclick={() => copy(s)}>{copied === s.id ? 'Copied' : 'Copy'}</button>
        </div>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .toggle { display: flex; gap: 0.4rem; align-items: center; color: var(--muted); margin-bottom: 1rem; }
  .seeds { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.75rem; max-width: 760px; }
  .seeds li { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 0.9rem 1.1rem; }
  .seeds li.used { opacity: 0.6; }
  .text { font-family: var(--font-body); font-size: 1.2rem; margin: 0 0 0.5rem; }
  .row { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
  .source { margin-right: auto; font-size: 0.9rem; }
  .used-toggle { display: flex; gap: 0.35rem; align-items: center; color: var(--muted); }
</style>
