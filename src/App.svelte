<script lang="ts">
  import { route } from './lib/router'
  import BuildGrid from './routes/BuildGrid.svelte'
  import CardPage from './routes/CardPage.svelte'
  import Glossary from './routes/Glossary.svelte'
  import Home from './routes/Home.svelte'
  import Journal from './routes/Journal.svelte'
  import Recall from './routes/Recall.svelte'
  import Seeds from './routes/Seeds.svelte'
  import Session from './routes/Session.svelte'
  import Settings from './routes/Settings.svelte'
  import Triads from './routes/Triads.svelte'
  import Walk from './routes/Walk.svelte'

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
  {#key $route.name + ($route.params.id ?? '') + ($route.params.cardId ?? '')}
    {#if $route.name === 'card'}
      <CardPage id={Number($route.params.id)} />
    {:else if $route.name === 'build'}
      <BuildGrid />
    {:else if $route.name === 'walk'}
      <Walk />
    {:else if $route.name === 'triads'}
      <Triads />
    {:else if $route.name === 'recall'}
      <Recall />
    {:else if $route.name === 'glossary'}
      <Glossary focus={$route.params.id} />
    {:else if $route.name === 'session'}
      <Session id={$route.params.id} cardId={$route.params.cardId === undefined ? undefined : Number($route.params.cardId)} />
    {:else if $route.name === 'journal'}
      <Journal />
    {:else if $route.name === 'seeds'}
      <Seeds />
    {:else if $route.name === 'settings'}
      <Settings />
    {:else}
      <Home />
    {/if}
  {/key}
</main>
