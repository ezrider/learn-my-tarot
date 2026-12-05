<script lang="ts">
  import CardImage from '../components/CardImage.svelte'
  import StudyNav from '../components/StudyNav.svelte'
  import { type Row } from '../data/cards'
  import { getCard, ROWS } from '../data/map'
  import { dragIntent } from '../grid/gesture'
  import {
    isComplete, newGrid, slotKey, slotsFor, tryPlace, type GridState, type Mode, type Slot,
  } from '../grid/placement'

  let mode = $state<Mode>({ kind: 'row', row: 1 })
  let grid = $state<GridState>(newGrid({ kind: 'row', row: 1 }))
  let selected = $state<number | null>(null)
  let hideNames = $state(true)
  let message = $state('')
  let misses = $state(0)
  let shaking = $state<number | null>(null)

  // drag state
  let drag = $state<{ id: number; x: number; y: number } | null>(null)
  let pending: { id: number; x0: number; y0: number; pointerId: number } | null = null
  let suppressClick = false

  const slots = $derived(slotsFor(mode))
  const rowsShown = $derived(
    [0, 1, 2, 3].filter((r) => slots.some((s) => s.row === r)) as (Row | 0)[],
  )
  const done = $derived(isComplete(grid, mode))
  const total = $derived(slots.length)

  function setMode(m: Mode) {
    mode = m
    grid = newGrid(m)
    selected = null
    message = ''
    misses = 0
  }

  function slotLabel(s: Slot) {
    return s.row === 0 ? 'Above the rows' : `Row ${s.row}, column ${s.column}`
  }

  function place(id: number, slot: Slot | null) {
    const r = tryPlace(grid, id, slot)
    if (r.correct) {
      grid = r.state
      selected = null
      message = isComplete(r.state, mode) ? 'Complete. Every card is home.' : 'Yes.'
    } else if (slot) {
      misses += 1
      message = 'Not there. Try another place.'
      shaking = id
      setTimeout(() => (shaking = null), 400)
    }
  }

  function onSlot(s: Slot) {
    if (selected !== null) place(selected, s)
  }

  function onTrayClick(id: number) {
    if (suppressClick) return
    selected = selected === id ? null : id
  }

  function onPointerDown(e: PointerEvent, id: number) {
    if (e.button !== 0) return
    pending = { id, x0: e.clientX, y0: e.clientY, pointerId: e.pointerId }
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
  }

  function onPointerMove(e: PointerEvent) {
    if (!pending || e.pointerId !== pending.pointerId) return
    if (!drag) {
      const intent = dragIntent(e.clientX - pending.x0, e.clientY - pending.y0, e.pointerType)
      if (intent === 'wait') return
      if (intent === 'scroll') {
        ;(e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId)
        pending = null
        return
      }
    }
    drag = { id: pending.id, x: e.clientX, y: e.clientY }
    e.preventDefault()
  }

  function onPointerUp(e: PointerEvent) {
    if (!pending || e.pointerId !== pending.pointerId) return
    if (drag) {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-slot]') as HTMLElement | null
      const slot = el ? (JSON.parse(el.dataset.slot!) as Slot) : null
      place(drag.id, slot)
      drag = null
      suppressClick = true
      setTimeout(() => (suppressClick = false), 0)
    }
    pending = null
  }

  function onPointerCancel() {
    drag = null
    pending = null
  }

  const columnChoices = [1, 2, 3, 4, 5, 6, 7]
</script>

<StudyNav current="build" />

<header class="page-head">
  <h1>Build the grid</h1>
  <p class="lede">Drag each card to its place, or tap a card and then tap a place.</p>
</header>

<div class="controls">
  <div class="modes" role="group" aria-label="What to build">
    {#each [1, 2, 3] as r (r)}
      <button
        aria-pressed={mode.kind === 'row' && mode.row === r}
        onclick={() => setMode({ kind: 'row', row: r as Row })}>Row {r}</button
      >
    {/each}
    <label class="col-pick">
      Column
      <select
        value={mode.kind === 'column' ? String(mode.column) : ''}
        onchange={(e) => setMode({ kind: 'column', column: Number(e.currentTarget.value) })}
      >
        <option value="" disabled>–</option>
        {#each columnChoices as c (c)}<option value={String(c)}>{c}</option>{/each}
      </select>
    </label>
    <button aria-pressed={mode.kind === 'full'} onclick={() => setMode({ kind: 'full' })}>Full map</button>
  </div>
  <label class="toggle"><input type="checkbox" bind:checked={hideNames} /> Hide names</label>
</div>

<div class="board" class:column-mode={mode.kind === 'column'} class:row-mode={mode.kind === 'row'}>
  {#each rowsShown as r (r)}
    <div class="board-row" class:fool-row={r === 0}>
      {#if r !== 0}<h3 class="row-name">{ROWS[r - 1].name}</h3>{/if}
      <div class="slots" class:single={mode.kind === 'column' || r === 0}>
        {#each slots.filter((s) => s.row === r) as s (slotKey(s))}
          {@const placed = grid.placed[slotKey(s)]}
          <button
            class="slot"
            class:filled={placed !== undefined}
            class:armed={selected !== null && placed === undefined}
            data-slot={JSON.stringify(s)}
            aria-label={slotLabel(s)}
            disabled={placed !== undefined}
            onclick={() => onSlot(s)}
          >
            {#if placed !== undefined}
              <CardImage card={getCard(placed)} size="sm" alt={getCard(placed).nameEn} />
            {:else if mode.kind !== 'row'}
              <span class="slot-hint">{s.row === 0 ? '0' : s.column}</span>
            {/if}
          </button>
        {/each}
      </div>
    </div>
  {/each}
</div>

<p class="status" role="status" aria-live="polite">{message}</p>

{#if done}
  <div class="done panel">
    <p>All {total} placed{misses ? ` with ${misses} ${misses === 1 ? 'retry' : 'retries'}` : ' on the first try'}.</p>
    <button class="primary" onclick={() => setMode(mode)}>Again</button>
  </div>
{:else}
  <div class="tray" aria-label="Cards to place">
    {#each grid.tray as id (id)}
      {@const card = getCard(id)}
      <button
        class="tray-card"
        class:selected={selected === id}
        class:shake={shaking === id}
        class:lifted={drag?.id === id}
        data-card={id}
        aria-label={hideNames ? `Card to place` : card.nameEn}
        aria-pressed={selected === id}
        onclick={() => onTrayClick(id)}
        onpointerdown={(e) => onPointerDown(e, id)}
        onpointermove={onPointerMove}
        onpointerup={onPointerUp}
        onpointercancel={onPointerCancel}
      >
        <CardImage {card} size="sm" alt="" />
        {#if !hideNames}<span class="name">{card.nameEn}</span>{/if}
      </button>
    {/each}
  </div>
{/if}

{#if drag}
  <div class="ghost" style="left:{drag.x}px; top:{drag.y}px" aria-hidden="true">
    <CardImage card={getCard(drag.id)} size="sm" alt="" />
  </div>
{/if}

<style>
  .controls { display: flex; flex-wrap: wrap; gap: 0.75rem 1.5rem; align-items: center; margin-bottom: 1rem; }
  .modes { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; }
  .modes button[aria-pressed='true'] { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
  .col-pick { display: flex; gap: 0.35rem; align-items: center; font-size: 0.95rem; }
  .toggle { display: flex; gap: 0.4rem; align-items: center; }
  .toggle input { width: 1.2rem; height: 1.2rem; }

  .board { display: grid; gap: 0.5rem; max-width: 1000px; margin: 0 auto; }
  /* Row mode: one row of slots plus the tray should fit on screen. */
  .board.row-mode { max-width: clamp(380px, calc(3.78 * (100vh - 470px) + 48px), 1000px); }
  .row-name { font-size: 0.8rem; font-weight: 500; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); margin: 0.3rem 0; }
  .slots { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 0.5rem; }
  .slots.single { grid-template-columns: minmax(0, calc((100% - 3rem) / 7)); justify-content: center; }
  .column-mode .board-row { text-align: center; }
  .slot {
    aspect-ratio: 54 / 100;
    padding: 0;
    min-height: 0;
    border: 2px dashed var(--line);
    border-radius: 8px;
    background: var(--surface-2);
    display: grid;
    place-items: center;
    color: var(--muted);
  }
  .slot.armed { border-color: var(--accent); }
  .slot.filled { border: none; background: none; opacity: 1; }
  .slot-hint { font-family: var(--font-body); font-size: 1.1rem; opacity: 0.6; }

  .status { min-height: 1.5rem; text-align: center; color: var(--muted); margin: 0.75rem 0; }

  .tray {
    position: sticky;
    bottom: 0;
    z-index: 5;
    display: flex;
    gap: 0.6rem;
    overflow-x: auto;
    max-width: 1000px;
    margin: 0 auto;
    padding: 0.75rem;
    padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
    border-radius: 12px 12px 0 0;
    background: var(--surface);
    border: 1px solid var(--line);
    box-shadow: 0 -4px 16px rgb(0 0 0 / 0.08);
  }
  .tray-card {
    flex: none;
    width: 72px;
    padding: 0;
    min-height: 0;
    border: 2px solid transparent;
    background: none;
    display: grid;
    gap: 0.2rem;
    font-size: 0.75rem;
    text-align: center;
    touch-action: pan-x;
    border-radius: 8px;
  }
  .tray-card.selected { border-color: var(--accent); transform: translateY(-4px); }
  .tray-card.lifted { opacity: 0.35; }
  .shake { animation: shake 0.35s; }
  @keyframes shake {
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
  }
  .ghost {
    position: fixed;
    width: 84px;
    transform: translate(-50%, -60%) rotate(-3deg);
    pointer-events: none;
    z-index: 100;
  }
  .done { max-width: 480px; margin: 0 auto; text-align: center; }
</style>
