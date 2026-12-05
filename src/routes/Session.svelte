<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import CardImage from '../components/CardImage.svelte'
  import MapGrid from '../components/MapGrid.svelte'
  import WritingArea from '../components/WritingArea.svelte'
  import { getCard, ROWS } from '../data/map'
  import { PROMPTS } from '../data/prompts'
  import {
    addSeed, getSession, inProgressSession, listOwnerPrompts, listSeeds, newSession, saveSession,
    sessionCounts,
  } from '../db/repo'
  import type { OwnerPrompt, Seed, Session, SessionStep, Style } from '../db/types'
  import { debounced } from '../lib/debounce'
  import { navigate } from '../lib/router'
  import { drawCard, labelsVisible, nextStep, pickPrompt, prevStep, STYLES } from '../sessions/flow'

  let { id, cardId }: { id?: string; cardId?: number } = $props()

  let loading = $state(true)
  let session = $state<Session | null>(null)
  let ownerPrompts = $state<OwnerPrompt[]>([])
  let resumable = $state<Session | null>(null)
  let seeds = $state<Seed[]>([])

  // choose step
  let styleChoice = $state<Style | 'surprise'>('surprise')
  let preferFewer = $state(true)
  let picking = $state(false)

  // sit step timer
  let timerLeft = $state<number | null>(null)
  let timerHandle: ReturnType<typeof setInterval> | null = null

  // seed step
  let lastSelection = ''
  let seedText = $state('')

  const chosenCard = $derived(session?.step === 'choose' ? session.cardId : (cardId ?? null))
  const step = $derived<SessionStep>(session?.step ?? 'choose')
  const card = $derived(session ? getCard(session.cardId) : null)
  const showLabels = $derived(labelsVisible(step))
  const promptText = $derived.by(() => {
    if (!session) return ''
    return [...PROMPTS, ...ownerPrompts].find((p) => p.id === session!.promptId)?.text ?? ''
  })
  const lastSpeaker = $derived(session?.dialogue.at(-1)?.speaker ?? 'figure')

  const persist = debounced(() => {
    if (session) return saveSession($state.snapshot(session) as Session)
  }, 800)

  function edit(change: Partial<Session>) {
    if (!session) return
    Object.assign(session, change)
    persist.call()
  }

  async function goTo(next: SessionStep) {
    if (!session) return
    if (next === 'dialogue' && session.dialogue.length === 0) session.dialogue = [{ speaker: 'me', text: '' }]
    if (next === 'seed') {
      seedText = seedText || session.draftSeed || lastSelection
      session.draftSeed = seedText
    }
    session.step = next
    stopTimer()
    await persist.flush()
    await saveSession($state.snapshot(session) as Session)
    window.scrollTo?.({ top: 0 })
  }

  async function begin(cardId: number) {
    const style = styleChoice === 'surprise' ? STYLES[Math.floor(Math.random() * STYLES.length)] : styleChoice
    const promptId = pickPrompt(style, [...PROMPTS, ...ownerPrompts])
    const base = session && session.step === 'choose' ? session : await newSession(cardId, style, promptId)
    session = { ...base, cardId, style, promptId, step: 'sit' }
    await saveSession($state.snapshot(session) as Session)
    if (location.hash !== `#/session/${session.id}`) navigate(`/session/${session.id}`)
  }

  async function drawAndBegin() {
    begin(drawCard(await sessionCounts(), preferFewer))
  }

  function addTurn() {
    if (!session) return
    session.dialogue = [...session.dialogue, { speaker: lastSpeaker === 'me' ? 'figure' : 'me', text: '' }]
    persist.call()
  }

  function setTurn(i: number, text: string) {
    if (!session) return
    session.dialogue[i].text = text
    persist.call()
  }

  async function finishWithSeed() {
    if (!session) return
    const text = seedText.trim()
    if (text) await addSeed({ sessionId: session.id, cardId: session.cardId, text, used: false })
    session.status = 'complete'
    session.draftSeed = undefined
    await goTo('done')
    seeds = (await listSeeds()).filter((s) => s.sessionId === session!.id)
  }

  function startTimer(minutes: number) {
    stopTimer()
    timerLeft = minutes * 60
    timerHandle = setInterval(() => {
      if (timerLeft !== null && timerLeft > 0) timerLeft -= 1
      else stopTimer(true)
    }, 1000)
  }

  function stopTimer(keep = false) {
    if (timerHandle) clearInterval(timerHandle)
    timerHandle = null
    if (!keep) timerLeft = null
  }

  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  function onVisibility() {
    if (document.visibilityState === 'hidden') persist.flush()
  }

  function onSelectionChange() {
    const el = document.activeElement
    if (el instanceof HTMLTextAreaElement && el.selectionEnd > el.selectionStart) {
      lastSelection = el.value.slice(el.selectionStart, el.selectionEnd).trim()
    }
  }

  $effect(() => {
    document.title = showLabels && card ? `${card.nameEn} · Writing session` : 'Writing session'
  })

  onMount(async () => {
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onVisibility)
    document.addEventListener('selectionchange', onSelectionChange)
    ownerPrompts = await listOwnerPrompts()
    if (id) {
      session = (await getSession(id)) ?? null
      if (session?.step === 'dialogue' && session.dialogue.length === 0) {
        session.dialogue = [{ speaker: 'me', text: '' }]
      }
      if (session?.step === 'seed') seedText = session.draftSeed ?? ''
      if (session?.step === 'done') seeds = (await listSeeds()).filter((s) => s.sessionId === id)
    } else {
      resumable = (await inProgressSession()) ?? null
    }
    loading = false
  })

  onDestroy(() => {
    persist.flush()
    stopTimer()
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('pagehide', onVisibility)
    document.removeEventListener('selectionchange', onSelectionChange)
    document.title = 'Jungian Tarot'
  })
</script>

{#snippet stepNav(nextLabel: string, back = true)}
  <div class="step-nav">
    {#if back}<button onclick={() => goTo(prevStep(step))}>← Back</button>{:else}<span></span>{/if}
    <button class="primary" onclick={() => goTo(nextStep(step))}>{nextLabel}</button>
  </div>
{/snippet}

<div class="session">
  {#if loading}
    <p class="empty">Opening…</p>
  {:else if id && !session}
    <p class="empty">This session could not be found. <a href="#/session">Start a new one</a>.</p>
  {:else if step === 'choose'}
    <section data-testid="step-choose" class="choose">
      <h1>A writing session</h1>
      <p class="lede">Meet an image before you know its name. Write first; understand later.</p>

      {#if resumable && !session && chosenCard === null}
        <div class="panel resume">
          <p>You have a session in progress.</p>
          <a class="btn primary" href="#/session/{resumable.id}">Resume it</a>
        </div>
      {/if}

      <fieldset class="styles">
        <legend>How do you want to write today?</legend>
        {#each [['poetry', 'Poetry'], ['essay', 'Essay'], ['journal', 'Journal'], ['surprise', 'Surprise me']] as [value, label] (value)}
          <label><input type="radio" name="style" {value} bind:group={styleChoice} /> {label}</label>
        {/each}
      </fieldset>

      {#if chosenCard !== null}
        <div class="actions">
          <button class="primary" onclick={() => begin(chosenCard!)}>Begin with your chosen card</button>
        </div>
      {:else}
        <div class="actions">
          <button class="primary" onclick={drawAndBegin}>Draw a card and begin</button>
          <label class="toggle"><input type="checkbox" bind:checked={preferFewer} /> Prefer cards I've written with less</label>
        </div>
        <p>
          <button class="link" onclick={() => (picking = !picking)}>{picking ? 'Hide the map' : 'Or choose a card from the map'}</button>
        </p>
        {#if picking}<MapGrid label="Choose a card" onSelect={(cid) => begin(cid)} />{/if}
      {/if}
    </section>
  {:else if session && card}
    {#if step === 'sit'}
      <section data-testid="step-sit" class="sit">
        <CardImage {card} size="full" veiled alt="The card" />
        <div class="sit-side">
          <p class="instruction">Just look. Let your eyes wander. Notice what draws you and what you would rather not see.</p>
          <div class="timer" role="group" aria-label="Optional timer">
            {#if timerLeft === null}
              <span class="muted">Sit for</span>
              {#each [1, 3, 5] as m (m)}<button onclick={() => startTimer(m)}>{m} min</button>{/each}
            {:else}
              <span class="time" aria-live="off">{timerLeft > 0 ? mmss(timerLeft) : 'Time.'}</span>
              <button onclick={() => stopTimer()}>Clear</button>
            {/if}
          </div>
          {@render stepNav('Begin writing →', false)}
        </div>
      </section>
    {:else if step === 'freewrite'}
      <section data-testid="step-freewrite" class="write">
        <aside><CardImage {card} size="sm" veiled alt="The card" /></aside>
        <div>
          {#if promptText}<p class="prompt">{promptText}</p>{/if}
          <p class="instruction">Write without stopping or correcting. Whatever comes is right.</p>
          <WritingArea label="Free-write" hideLabel value={session.freewrite} onChange={(v) => edit({ freewrite: v })} rows={16} />
          {@render stepNav('Speak with the figure →')}
        </div>
      </section>
    {:else if step === 'dialogue'}
      <section data-testid="step-dialogue" class="write">
        <aside><CardImage {card} size="sm" veiled alt="The card" /></aside>
        <div>
          <p class="instruction">Ask the figure something, and let it answer in its own voice. Don't decide its replies in advance.</p>
          <div class="turns">
            {#each session.dialogue as turn, i (i)}
              <div class="turn {turn.speaker}">
                <WritingArea
                  label={`${turn.speaker === 'me' ? 'Me' : 'Figure'} (${i + 1})`}
                  value={turn.text}
                  onChange={(v) => setTurn(i, v)}
                  rows={3}
                />
              </div>
            {/each}
          </div>
          <button class="add-turn" onclick={addTurn}>
            {lastSpeaker === 'me' ? "+ Add the figure's reply" : '+ Add your reply'}
          </button>
          {@render stepNav('Reveal the card →')}
        </div>
      </section>
    {:else if step === 'reveal'}
      <section data-testid="step-reveal" class="reveal">
        <CardImage {card} size="lg" />
        <div>
          <p class="numeral">{card.roman}</p>
          <h1>{card.nameEn}</h1>
          <p class="french">{card.nameFr}</p>
          <p>
            {#if card.row}Row {card.row} · {ROWS[card.row - 1].name} · Column {card.column}{:else}Above the rows: the wanderer{/if}
          </p>
          <p class="archetype">{card.archetype}</p>
          <WritingArea
            label="What does knowing the card stir up?"
            value={session.reflection}
            onChange={(v) => edit({ reflection: v })}
            rows={6}
          />
          {@render stepNav('Choose a seed →')}
        </div>
      </section>
    {:else if step === 'seed'}
      <section data-testid="step-seed" class="seed">
        <h1>Keep a seed</h1>
        <p class="lede">Choose one line or image from what you wrote, something with life in it, to carry into your writing.</p>
        <details class="look-back">
          <summary>Look back at what you wrote</summary>
          <div class="look-back-text">
            {#if session.freewrite}<p>{session.freewrite}</p>{/if}
            {#each session.dialogue.filter((t) => t.text) as t, i (i)}
              <p><strong>{t.speaker === 'me' ? 'Me' : 'Figure'}:</strong> {t.text}</p>
            {/each}
          </div>
        </details>
        <label class="seed-field">
          <span>Your seed</span>
          <input
            type="text"
            value={seedText}
            oninput={(e) => {
              seedText = e.currentTarget.value
              edit({ draftSeed: seedText })
            }}
            autocomplete="off"
            spellcheck="false"
          />
        </label>
        <div class="step-nav">
          <button onclick={() => goTo('reveal')}>← Back</button>
          <button class="primary" onclick={finishWithSeed}>Save seed and finish</button>
        </div>
      </section>
    {:else}
      <section data-testid="step-done" class="done">
        <header class="done-head">
          <CardImage {card} size="sm" />
          <div>
            <h1>{card.nameEn}</h1>
            <p class="muted">{new Date(session.createdAt).toLocaleString()} · {session.style}</p>
            {#if promptText}<p class="prompt">{promptText}</p>{/if}
          </div>
        </header>
        <WritingArea label="Free-write" value={session.freewrite} onChange={(v) => edit({ freewrite: v })} rows={10} />
        {#each session.dialogue as turn, i (i)}
          <WritingArea
            label={`${turn.speaker === 'me' ? 'Me' : 'Figure'} (${i + 1})`}
            value={turn.text}
            onChange={(v) => setTurn(i, v)}
            rows={3}
          />
        {/each}
        <WritingArea label="Reflection" value={session.reflection} onChange={(v) => edit({ reflection: v })} rows={5} />
        {#if seeds.length}
          <h2>Seeds</h2>
          <ul class="seed-list">{#each seeds as s (s.id)}<li>{s.text}</li>{/each}</ul>
        {/if}
        <p class="links"><a href="#/journal">Journal</a> · <a href="#/seeds">Seeds</a> · <a href="#/session">New session</a></p>
      </section>
    {/if}
  {/if}
</div>

<style>
  .session { max-width: 980px; margin: 0 auto; }
  .muted { color: var(--muted); }
  .styles { border: none; padding: 0; margin: 1rem 0; display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; }
  .styles legend { font-weight: 600; margin-bottom: 0.5rem; }
  .styles label { display: flex; align-items: center; gap: 0.35rem; min-height: 44px; }
  .styles input { width: 1.15rem; height: 1.15rem; }
  .actions { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; margin: 1rem 0; }
  .toggle { display: flex; gap: 0.4rem; align-items: center; color: var(--muted); }
  .link { border: none; background: none; color: var(--accent); text-decoration: underline; padding: 0; min-height: 0; }
  .resume { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1rem; }
  .resume p { margin: 0; }
  .btn { text-decoration: none; display: inline-block; }

  .sit { display: flex; flex-wrap: wrap; gap: 2rem; align-items: center; justify-content: center; min-height: 70vh; }
  .sit-side { max-width: 320px; display: grid; gap: 1.5rem; }
  .instruction { color: var(--muted); font-family: var(--font-body); font-size: 1.05rem; }
  .timer { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
  .time { font-family: var(--font-body); font-size: 1.6rem; min-width: 4ch; }

  .write { display: grid; grid-template-columns: 150px 1fr; gap: 1.75rem; align-items: start; }
  .write aside { position: sticky; top: 5rem; }
  @media (max-width: 720px) {
    .write { grid-template-columns: 1fr; }
    .write aside { position: static; width: 110px; }
  }
  .prompt { font-family: var(--font-body); font-size: 1.3rem; font-style: italic; margin: 0 0 0.5rem; }
  .turns { display: grid; gap: 0.75rem; }
  .turn.figure { margin-left: 2.5rem; }
  .turn.figure :global(textarea) { background: var(--surface-2); }
  .add-turn { margin-top: 0.75rem; }
  .step-nav { display: flex; justify-content: space-between; gap: 1rem; margin-top: 1.25rem; }

  .reveal { display: grid; grid-template-columns: auto 1fr; gap: 2rem; align-items: start; }
  @media (max-width: 720px) { .reveal { grid-template-columns: 1fr; justify-items: center; } }
  .numeral { color: var(--gold); font-family: var(--font-body); margin: 0; letter-spacing: 0.08em; font-size: 1.2rem; }
  .reveal h1 { margin: 0; }
  .french { font-style: italic; color: var(--muted); margin: 0 0 0.75rem; }
  .archetype { font-family: var(--font-body); font-size: 1.08rem; }

  .seed { max-width: 680px; margin: 0 auto; }
  .look-back { margin: 1rem 0; }
  .look-back-text { font-family: var(--font-body); white-space: pre-wrap; max-height: 40vh; overflow: auto; padding: 0.5rem 1rem; border-left: 3px solid var(--line); }
  .seed-field { display: grid; gap: 0.35rem; }
  .seed-field span { color: var(--muted); font-size: 0.9rem; }
  .seed-field input { font-family: var(--font-body); font-size: 1.2rem; padding: 0.75rem 1rem; }

  .done { display: grid; gap: 1rem; max-width: 760px; margin: 0 auto; }
  .done-head { display: grid; grid-template-columns: 100px 1fr; gap: 1.25rem; align-items: start; }
  .done-head h1 { margin: 0; }
  .seed-list li { font-family: var(--font-body); }
</style>
