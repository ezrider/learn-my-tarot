<script lang="ts">
  import { onMount } from 'svelte'
  import CardImage from '../components/CardImage.svelte'
  import { getConcept } from '../data/concepts'
  import { getCard, neighbors, ROWS, triad } from '../data/map'
  import { getCardNotes, listSeeds, listSessions } from '../db/repo'
  import type { Seed, Session } from '../db/types'
  import { navigate } from '../lib/router'
  import { labelsVisible } from '../sessions/flow'

  let { id }: { id: number } = $props()

  const card = $derived(getCard(id))
  const near = $derived(neighbors(id))
  const rowInfo = $derived(card.row ? ROWS[card.row - 1] : null)
  const column = $derived(card.column ? triad(card.column) : [])
  const concepts = $derived(card.conceptIds.map(getConcept).filter((c) => c !== undefined))

  let beat = $state('')
  let sessions = $state<Session[]>([])
  let seeds = $state<Seed[]>([])

  onMount(async () => {
    beat = (await getCardNotes(id))?.beat ?? ''
    sessions = (await listSessions({ cardId: id })).filter((s) => labelsVisible(s.step))
    seeds = (await listSeeds()).filter((s) => s.cardId === id)
  })

  function startSession() {
    navigate(`/write/${id}`)
  }
</script>

<article class="card-page">
  <div class="image-col">
    <CardImage {card} size="lg" />
    <button class="primary start" onclick={startSession}>Start a writing session with this card</button>
  </div>

  <div class="info-col">
    <p class="numeral">{card.roman}</p>
    <h1>{card.nameEn}</h1>
    <p class="french">{card.nameFr}</p>

    <p class="place">
      {#if rowInfo}
        Row {rowInfo.row} · {rowInfo.name} · Column {card.column}
      {:else}
        Above the rows: the wanderer with no fixed place
      {/if}
    </p>
    <p class="ref">Nichols, p. {card.page}</p>

    {#if card.archetype}<p class="archetype">{card.archetype}</p>{/if}

    {#if concepts.length}
      <p class="concepts">
        Jungian ideas:
        {#each concepts as c, i (c.id)}<a href="#/glossary/{c.id}">{c.name}</a>{i < concepts.length - 1 ? ', ' : ''}{/each}
      </p>
    {/if}

    <nav class="neighbours" aria-label="Sequence">
      {#if near.prev}<a href="#/card/{near.prev.id}">← Previous: {near.prev.nameEn}</a>{:else}<span></span>{/if}
      {#if near.next}<a href="#/card/{near.next.id}">Next: {near.next.nameEn} →</a>{/if}
    </nav>

    {#if card.column}
      <section class="triad panel" aria-label="Column {card.column}">
        <h2>Column {card.column}</h2>
        <div class="triad-cards">
          {#each column as c (c.id)}
            <a href="#/card/{c.id}" class:current={c.id === id}>
              <CardImage card={c} size="sm" alt="" />
              <span>{c.nameEn}</span>
            </a>
          {/each}
        </div>
      </section>
    {/if}

    <section class="mine">
      <h2>Your material</h2>
      {#if beat}
        <p class="beat">{beat}</p>
      {:else}
        <p class="empty">No story beat yet. Add one in <a href="#/study/walk">Walk the journey</a>.</p>
      {/if}
      {#if sessions.length}
        <h3>Sessions</h3>
        <ul>
          {#each sessions as s (s.id)}
            <li><a href="#/session/{s.id}">{new Date(s.createdAt).toLocaleDateString()} · {s.style}{s.status === 'in-progress' ? ' (in progress)' : ''}</a></li>
          {/each}
        </ul>
      {/if}
      {#if seeds.length}
        <h3>Seeds</h3>
        <ul class="seeds">
          {#each seeds as s (s.id)}<li>{s.text}</li>{/each}
        </ul>
      {/if}
    </section>
  </div>
</article>

<style>
  .card-page {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 2rem;
    align-items: start;
  }
  @media (max-width: 720px) {
    .card-page { grid-template-columns: 1fr; }
  }
  .image-col { display: grid; gap: 1rem; justify-items: center; position: sticky; top: 4.5rem; }
  .start { width: 100%; }
  .numeral { font-family: var(--font-body); color: var(--gold); font-size: 1.2rem; margin: 0; letter-spacing: 0.08em; }
  h1 { margin-top: 0; }
  .french { font-style: italic; color: var(--muted); margin: 0 0 0.75rem; }
  .place { margin: 0; }
  .ref { color: var(--muted); font-size: 0.9rem; margin: 0.2rem 0 1rem; }
  .archetype { font-family: var(--font-body); font-size: 1.08rem; }
  .neighbours { display: flex; justify-content: space-between; margin: 1.25rem 0; }
  .triad h2 { font-size: 1.05rem; margin: 0 0 0.6rem; }
  .triad-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; max-width: 360px; }
  .triad-cards a { display: grid; gap: 0.25rem; text-align: center; font-size: 0.8rem; color: inherit; text-decoration: none; }
  .triad-cards a.current span { font-weight: 700; color: var(--accent); }
  .mine { margin-top: 1.5rem; }
  .beat { font-family: var(--font-body); font-style: italic; font-size: 1.1rem; }
  .seeds li { font-family: var(--font-body); }
</style>
