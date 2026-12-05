<script lang="ts">
  let { current }: { current: 'build' | 'walk' | 'triads' | 'recall' } = $props()
  const LINKS: [typeof current, string][] = [
    ['build', 'Build the grid'],
    ['walk', 'Walk the journey'],
    ['triads', 'Triads'],
    ['recall', 'Quick recall'],
  ]
</script>

<nav class="study-nav" aria-label="Study">
  {#each LINKS as [key, text] (key)}
    <a href="#/study/{key}" aria-current={key === current ? 'page' : undefined}>{text}</a>
  {/each}
</nav>

<style>
  .study-nav { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.5rem; }
  .study-nav a {
    padding: 0.35rem 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--line);
    color: var(--muted);
    text-decoration: none;
    font-size: 0.9rem;
  }
  .study-nav a[aria-current='page'] { background: var(--surface); color: var(--text); border-color: var(--accent); }
</style>
