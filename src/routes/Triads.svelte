<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import CardImage from '../components/CardImage.svelte'
  import StudyNav from '../components/StudyNav.svelte'
  import WritingArea from '../components/WritingArea.svelte'
  import { triad } from '../data/map'
  import { getTriadNotes, saveTriadNotes } from '../db/repo'
  import { debounced } from '../lib/debounce'

  const COLUMNS = [1, 2, 3, 4, 5, 6, 7]
  let notes = $state<Record<number, string>>({})
  const savers = Object.fromEntries(
    COLUMNS.map((c) => [c, debounced((text: string) => saveTriadNotes(c, text), 500)]),
  )

  onMount(async () => {
    for (const c of COLUMNS) notes[c] = (await getTriadNotes(c))?.text ?? ''
  })
  onDestroy(() => COLUMNS.forEach((c) => savers[c].flush()))
</script>

<StudyNav current="triads" />

<header class="page-head">
  <h1>Triads</h1>
  <p class="lede">
    Read the map downward: each column links a card of the gods, a card of the world, and a card of illumination.
    What connects them for you?
  </p>
</header>

<div class="triads">
  {#each COLUMNS as c (c)}
    <section class="triad panel" aria-label="Column {c}">
      <h2>Column {c}</h2>
      <div class="cards">
        {#each triad(c) as card (card.id)}
          <a href="#/card/{card.id}">
            <CardImage {card} size="sm" alt="" />
            <span>{card.nameEn}</span>
          </a>
        {/each}
      </div>
      <WritingArea
        label="Notes on column {c}"
        hideLabel
        rows={3}
        value={notes[c] ?? ''}
        onChange={(v) => {
          notes[c] = v
          savers[c].call(v)
        }}
        onBlur={() => savers[c].flush()}
        placeholder="What links these three?"
      />
    </section>
  {/each}
</div>

<style>
  .triads { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
  h2 { font-size: 1.05rem; margin: 0 0 0.6rem; }
  .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.6rem; margin-bottom: 0.75rem; }
  .cards a { display: grid; gap: 0.2rem; font-size: 0.78rem; text-align: center; color: inherit; text-decoration: none; }
</style>
