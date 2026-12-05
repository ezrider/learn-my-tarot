<script lang="ts">
  import { onMount } from 'svelte'
  import { shouldShowReminder } from '../backup/reminder'
  import MapGrid from '../components/MapGrid.svelte'
  import { inProgressSession, listCardNotes, sessionCounts, setMeta } from '../db/repo'
  import type { Session } from '../db/types'
  import { navigate } from '../lib/router'

  let counts = $state(new Map<number, number>())
  let beats = $state(new Set<number>())
  let open = $state<Session | null>(null)
  let remind = $state(false)

  async function dismiss() {
    remind = false
    await setMeta('reminderDismissedAt', Date.now())
  }

  onMount(async () => {
    counts = await sessionCounts(true)
    open = (await inProgressSession()) ?? null
    remind = await shouldShowReminder()
    beats = new Set((await listCardNotes()).filter((n) => n.beat.trim()).map((n) => n.cardId))
  })
</script>

<header class="page-head">
  <h1>Map of the Journey</h1>
  <p class="lede">
    The Fool wanders above three rows of seven. Tap a card to open it.
  </p>
</header>

{#if remind}
  <div class="reminder panel" role="note">
    <p>
      You haven't saved a backup in a while. Your writing lives only on this device.
      <a href="#/settings">Save a backup</a>. On iPad, Add to Home Screen so Safari keeps your data.
    </p>
    <button onclick={dismiss}>Later</button>
  </div>
{/if}

{#if open}
  <p class="resume panel"><a href="#/session/{open.id}">Resume your writing session →</a></p>
{/if}

<MapGrid fit onSelect={(id) => navigate(`/card/${id}`)}>
  {#snippet badge(card)}
    {#if counts.get(card.id)}
      <span class="count" title="Writing sessions">{counts.get(card.id)}</span>
    {/if}
    {#if beats.has(card.id)}<span class="dot" title="Has a story beat"></span>{/if}
  {/snippet}
</MapGrid>

<style>
  .resume { max-width: 1100px; margin: 0 auto 1rem; }
  .reminder { max-width: 1100px; margin: 0 auto 1rem; display: flex; gap: 1rem; align-items: center; border-color: var(--gold); }
  .reminder p { margin: 0; flex: 1; }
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
