<script lang="ts">
  import { route } from './lib/router'
  import BuildGrid from './routes/BuildGrid.svelte'
  import CardPage from './routes/CardPage.svelte'
  import Home from './routes/Home.svelte'

  const NAV: [string, string, string[]][] = [
    ['#/', 'Map', ['home', 'card']],
    ['#/study/build', 'Study', ['build', 'walk', 'triads', 'recall']],
    ['#/session', 'Write', ['session']],
    ['#/journal', 'Journal', ['journal']],
    ['#/seeds', 'Seeds', ['seeds']],
    ['#/glossary', 'Glossary', ['glossary']],
    ['#/settings', 'Settings', ['settings']],
  ]
</script>

<nav class="topnav" aria-label="Main">
  <span class="brand">Jungian Tarot</span>
  {#each NAV as [href, text, names] (href)}
    <a {href} aria-current={names.includes($route.name) ? 'page' : undefined}>{text}</a>
  {/each}
</nav>

<main>
  {#key $route.name + ($route.params.id ?? '')}
    {#if $route.name === 'card'}
      <CardPage id={Number($route.params.id)} />
    {:else if $route.name === 'build'}
      <BuildGrid />
    {:else}
      <Home />
    {/if}
  {/key}
</main>
