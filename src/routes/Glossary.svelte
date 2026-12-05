<script lang="ts">
  import { onMount } from 'svelte'
  import { ACTIVE_IMAGINATION_GUIDE, CONCEPTS } from '../data/concepts'
  import { getCard } from '../data/map'

  let { focus }: { focus?: string } = $props()

  onMount(() => {
    if (focus) document.getElementById(`concept-${focus}`)?.scrollIntoView({ block: 'start' })
  })
</script>

<header class="page-head">
  <h1>Glossary</h1>
  <p class="lede">Jung's ideas in a few lines each, and the cards where they show up.</p>
</header>

<div class="glossary">
  <section class="guide panel" aria-labelledby="ai-guide">
    <h2 id="ai-guide">Active imagination as a practice</h2>
    <ol>
      {#each ACTIVE_IMAGINATION_GUIDE as step, i (i)}<li>{step}</li>{/each}
    </ol>
  </section>

  {#each CONCEPTS as c (c.id)}
    <section
      class="concept"
      id="concept-{c.id}"
      class:focused={focus === c.id}
      aria-labelledby="h-{c.id}"
    >
      <h2 id="h-{c.id}">{c.name}</h2>
      <p>{c.text}</p>
      <p class="cards">
        Cards:
        {#each c.cardIds as id, i (id)}<a href="#/card/{id}">{getCard(id).nameEn}</a>{i < c.cardIds.length - 1 ? ' · ' : ''}{/each}
      </p>
    </section>
  {/each}
</div>

<style>
  .glossary { max-width: 760px; margin: 0 auto; display: grid; gap: 1.5rem; }
  .guide ol { padding-left: 1.2rem; display: grid; gap: 0.5rem; font-family: var(--font-body); }
  .concept { scroll-margin-top: 5rem; border-left: 3px solid transparent; padding-left: 0.9rem; }
  .concept.focused { border-left-color: var(--gold); }
  .concept h2 { margin: 0 0 0.3rem; font-size: 1.25rem; }
  .concept p { margin: 0.25rem 0; font-family: var(--font-body); font-size: 1.05rem; }
  .cards { font-family: var(--font-ui) !important; font-size: 0.9rem !important; color: var(--muted); }
</style>
