<script lang="ts">
  import type { Card } from '../data/cards'

  let {
    card,
    alt,
    size = 'md',
  }: { card: Card; alt?: string; size?: 'sm' | 'md' | 'lg' | 'full' } = $props()
</script>

<img
  class="card-img {size}"
  src={card.image}
  alt={alt ?? `${card.nameEn} (${card.roman})`}
  draggable="false"
  loading="lazy"
/>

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
  .sm { width: 100%; }
  .md { width: 180px; }
  .lg { width: min(320px, 70vw); }
  .full { height: min(78vh, 900px); width: auto; }
</style>
