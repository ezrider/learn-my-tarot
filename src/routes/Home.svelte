<script lang="ts">
  import { onMount } from 'svelte'
  import MapGrid from '../components/MapGrid.svelte'
  import { listCardNotes, sessionCounts } from '../db/repo'
  import { navigate } from '../lib/router'

  let counts = $state(new Map<number, number>())
  let beats = $state(new Set<number>())

  onMount(async () => {
    counts = await sessionCounts()
    beats = new Set((await listCardNotes()).filter((n) => n.beat.trim()).map((n) => n.cardId))
  })
</script>

<header class="page-head">
  <h1>Map of the Journey</h1>
  <p class="lede">
    The Fool wanders above three rows of seven. Tap a card to open it.
  </p>
</header>

<MapGrid onSelect={(id) => navigate(`/card/${id}`)}>
  {#snippet badge(card)}
    {#if counts.get(card.id)}
      <span class="count" title="Writing sessions">{counts.get(card.id)}</span>
    {/if}
    {#if beats.has(card.id)}<span class="dot" title="Has a story beat"></span>{/if}
  {/snippet}
</MapGrid>

<style>
  .count {
    display: inline-block;
    min-width: 1.3rem;
    padding: 0 0.3rem;
    border-radius: 999px;
    background: var(--accent);
    color: var(--on-accent);
    font-size: 0.72rem;
    line-height: 1.3rem;
    text-align: center;
  }
  .dot {
    display: inline-block;
    width: 0.55rem;
    height: 0.55rem;
    margin-left: 0.2rem;
    border-radius: 50%;
    background: var(--gold);
    box-shadow: 0 0 0 2px var(--surface);
  }
</style>
