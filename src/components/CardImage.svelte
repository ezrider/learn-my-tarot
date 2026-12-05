<script lang="ts">
  import type { Card } from '../data/cards'

  let {
    card,
    alt,
    size = 'md',
    veiled = false,
  }: { card: Card; alt?: string; size?: 'sm' | 'md' | 'lg' | 'full'; veiled?: boolean } = $props()
</script>

{#if veiled}
  <!-- Crops away the printed numeral (top band) and name (bottom band) of Marseilles cards. -->
  <div class="veil {size}">
    <img src={card.image} alt={alt ?? 'The card'} draggable="false" />
  </div>
{:else}
  <img
    class="card-img {size}"
    src={card.image}
    alt={alt ?? `${card.nameEn} (${card.roman})`}
    draggable="false"
    loading="lazy"
  />
{/if}

<style>
  .card-img {
    display: block;
    aspect-ratio: 54 / 100;
    object-fit: cover;
    border-radius: 6px;
    box-shadow: var(--shadow);
    background: var(--surface-2);
    user-select: none;
    -webkit-user-drag: none;
  }
  .veil {
    aspect-ratio: 54 / 82.5;
    overflow: hidden;
    border-radius: 6px;
    box-shadow: var(--shadow);
    background: var(--surface-2);
  }
  .veil img {
    display: block;
    width: 100%;
    aspect-ratio: 54 / 100;
    object-fit: cover;
    margin-top: -14.8%;
    user-select: none;
    -webkit-user-drag: none;
  }
  .sm { width: 100%; }
  .md { width: 180px; }
  .lg { width: min(320px, 70vw); }
  .card-img.full { height: min(78vh, 900px); width: auto; }
  .veil.full { height: min(74vh, 760px); width: auto; }
</style>
