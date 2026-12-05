<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import CardImage from '../components/CardImage.svelte'
  import StudyNav from '../components/StudyNav.svelte'
  import WritingArea from '../components/WritingArea.svelte'
  import { CARDS } from '../data/cards'
  import { getCard, ROWS } from '../data/map'
  import { getCardNotes, saveCardNotes } from '../db/repo'
  import { debounced } from '../lib/debounce'

  let index = $state(0)
  let beat = $state('')
  const card = $derived(getCard(index))
  const rowStart = $derived(card.column === 1 && card.row ? ROWS[card.row - 1] : null)

  const save = debounced((id: number, text: string) => saveCardNotes(id, text), 500)

  async function load(id: number) {
    beat = (await getCardNotes(id))?.beat ?? ''
  }

  async function go(to: number) {
    await save.flush()
    index = to
    await load(to)
  }

  function onChange(v: string) {
    beat = v
    save.call(index, v)
  }

  onMount(() => load(0))
  onDestroy(() => save.flush())
</script>

<StudyNav current="walk" />

<header class="page-head">
  <h1>Walk the journey</h1>
  <p class="lede">Step from the Fool to the World. For each card, write one line of the hero's story in your own words.</p>
</header>

<div class="walk">
  {#if rowStart}
    <p class="row-marker">Row {rowStart.row} begins: {rowStart.name}</p>
  {/if}
  <div class="stage">
    <CardImage {card} size="lg" />
    <div class="text">
      <p class="numeral">{card.roman}</p>
      <h2>{card.nameEn}</h2>
      <p class="progress">{index + 1} of {CARDS.length}</p>
      <WritingArea
        label="Story beat for {card.nameEn}"
        value={beat}
        {onChange}
        onBlur={() => save.flush()}
        rows={3}
        placeholder="In this card, the hero…"
      />
      <div class="steps">
        <button onclick={() => go(index - 1)} disabled={index === 0}>← Previous</button>
        <button class="primary" onclick={() => go(index + 1)} disabled={index === CARDS.length - 1}>Next →</button>
      </div>
    </div>
  </div>
</div>

<style>
  .walk { max-width: 900px; margin: 0 auto; }
  .row-marker {
    font-family: var(--font-body);
    font-size: 1.1rem;
    color: var(--accent);
    border-left: 3px solid var(--gold);
    padding-left: 0.75rem;
  }
  .stage { display: grid; grid-template-columns: auto 1fr; gap: 2rem; align-items: start; }
  @media (max-width: 720px) { .stage { grid-template-columns: 1fr; justify-items: center; } }
  .text { width: 100%; }
  .numeral { color: var(--gold); font-family: var(--font-body); margin: 0; letter-spacing: 0.08em; }
  h2 { margin: 0; font-size: 1.7rem; }
  .progress { color: var(--muted); font-size: 0.85rem; margin: 0.25rem 0 1rem; }
  .steps { display: flex; justify-content: space-between; margin-top: 1rem; }
</style>
