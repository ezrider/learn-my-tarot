<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { Card } from '../data/cards'
  import { getCard, ROWS, rowCards } from '../data/map'
  import CardImage from './CardImage.svelte'

  let {
    onSelect,
    badge,
    tint,
    showNames = true,
    label = 'Map of the Journey',
    fit = false,
  }: {
    onSelect?: (id: number) => void
    badge?: Snippet<[Card]>
    tint?: (card: Card) => number | undefined
    showNames?: boolean
    label?: string
    fit?: boolean
  } = $props()

  const fool = getCard(0)
</script>

{#snippet tile(card: Card)}
  {@const t = tint?.(card)}
  <button
    class="tile"
    style={t === undefined ? '' : `--mastery:${t}`}
    class:tinted={t !== undefined}
    aria-label={`${card.roman} ${card.nameEn}`}
    onclick={() => onSelect?.(card.id)}
  >
    <CardImage {card} size="sm" alt="" />
    {#if showNames}<span class="name">{card.nameEn}</span>{/if}
    {#if badge}<span class="badge">{@render badge(card)}</span>{/if}
  </button>
{/snippet}

<section class="map" class:fit aria-label={label}>
  <div class="fool">{@render tile(fool)}</div>
  {#each ROWS as r (r.row)}
    <div class="row">
      <h3 class="row-name">{r.name}</h3>
      <div class="cards">
        {#each rowCards(r.row) as card (card.id)}
          {@render tile(card)}
        {/each}
      </div>
    </div>
  {/each}
</section>

<style>
  .map {
    display: grid;
    gap: 0.75rem;
    max-width: 1100px;
    margin: 0 auto;
  }
  /* Fit the whole map in the viewport height: 4 card rows (~1.85 × width each) plus labels. */
  .map.fit { max-width: clamp(460px, calc(0.946 * (100vh - 390px) + 58px), 1100px); }
  .map.fit .name { font-size: 0.68rem; line-height: 1.15; min-height: 2.3em; }
  .map.fit .row-name { margin: 0.2rem 0; font-size: 0.75rem; }
  .fool {
    width: calc((100% - 6 * 0.6rem) / 7);
    margin: 0 auto;
  }
  .row-name {
    font-size: 0.85rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 0.4rem 0 0.3rem;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 0.6rem;
  }
  .tile {
    position: relative;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    padding: 0;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    border-radius: 8px;
  }
  .tile:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 3px;
  }
  .tile.tinted :global(img) {
    filter: saturate(calc(0.15 + var(--mastery) * 0.85)) opacity(calc(0.45 + var(--mastery) * 0.55));
  }
  .name {
    font-size: 0.78rem;
    text-align: center;
    line-height: 1.2;
  }
  .badge {
    position: absolute;
    top: 4px;
    right: 4px;
  }
</style>
