<script lang="ts">
  import { onMount } from 'svelte'
  import CardImage from '../components/CardImage.svelte'
  import { CARDS } from '../data/cards'
  import { getCard } from '../data/map'
  import { listSessions } from '../db/repo'
  import type { Session, Style } from '../db/types'
  import { labelsVisible } from '../sessions/flow'

  let sessions = $state<Session[]>([])
  let loaded = $state(false)
  let style = $state<Style | ''>('')
  let cardFilter = $state('')

  const shown = $derived(
    sessions.filter(
      (s) =>
        (style === '' || s.style === style) &&
        (cardFilter === '' || (labelsVisible(s.step) && s.cardId === Number(cardFilter))),
    ),
  )

  const preview = (s: Session) => {
    const text = s.freewrite || s.dialogue.find((t) => t.text)?.text || s.reflection
    return text.length > 160 ? `${text.slice(0, 160)}…` : text
  }

  onMount(async () => {
    sessions = await listSessions()
    loaded = true
  })
</script>

<header class="page-head">
  <h1>Journal</h1>
  <p class="lede">Every session you've written, newest first.</p>
</header>

<div class="filters">
  <label>Style
    <select bind:value={style}>
      <option value="">All</option>
      <option value="poetry">poetry</option>
      <option value="essay">essay</option>
      <option value="journal">journal</option>
    </select>
  </label>
  <label>Card
    <select bind:value={cardFilter}>
      <option value="">All</option>
      {#each CARDS as c (c.id)}<option value={String(c.id)}>{c.nameEn}</option>{/each}
    </select>
  </label>
</div>

{#if loaded && sessions.length === 0}
  <p class="empty">No sessions yet</p>
{:else}
  <ul class="entries">
    {#each shown as s (s.id)}
      {@const revealed = labelsVisible(s.step)}
      <li class="entry">
        <a href="#/session/{s.id}">
          <span class="thumb">
            {#if revealed}<CardImage card={getCard(s.cardId)} size="sm" alt="" />{:else}<span class="hidden-card">?</span>{/if}
          </span>
          <span class="body">
            <span class="title">{revealed ? getCard(s.cardId).nameEn : 'Unrevealed card'}</span>
            <span class="meta">
              {new Date(s.createdAt).toLocaleDateString()} · {s.style}{s.status === 'in-progress' ? ' · in progress' : ''}
            </span>
            {#if preview(s)}<span class="preview">{preview(s)}</span>{/if}
          </span>
        </a>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .filters { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; }
  .filters label { display: flex; gap: 0.4rem; align-items: center; color: var(--muted); }
  .entries { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.6rem; max-width: 820px; }
  .entry a {
    display: grid;
    grid-template-columns: 56px 1fr;
    gap: 1rem;
    padding: 0.75rem;
    border-radius: 10px;
    background: var(--surface);
    border: 1px solid var(--line);
    color: inherit;
    text-decoration: none;
  }
  .hidden-card {
    display: grid;
    place-items: center;
    aspect-ratio: 54 / 100;
    border-radius: 6px;
    background: var(--surface-2);
    color: var(--muted);
    font-family: var(--font-body);
    font-size: 1.4rem;
  }
  .body { display: grid; gap: 0.15rem; }
  .title { font-family: var(--font-body); font-weight: 600; font-size: 1.1rem; }
  .meta { color: var(--muted); font-size: 0.85rem; }
  .preview { font-family: var(--font-body); color: var(--text); opacity: 0.85; }
</style>
