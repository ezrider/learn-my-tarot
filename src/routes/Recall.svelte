<script lang="ts">
  import { onMount } from 'svelte'
  import MapGrid from '../components/MapGrid.svelte'
  import StudyNav from '../components/StudyNav.svelte'
  import { getRecallItems, saveRecallItem } from '../db/repo'
  import type { RecallItem } from '../db/types'
  import { cardMastery, grade, newItem, pickNext } from '../recall/leitner'
  import { allQuestionKeys, makeQuestion, type Question } from '../recall/questions'

  const KEYS = allQuestionKeys()
  let items = $state<RecallItem[]>([])
  let question = $state<Question | null>(null)
  let chosen = $state<string | null>(null)
  let nothingDue = $state(false)
  const mastery = $derived(cardMastery(items))

  async function nextQuestion(anyway = false) {
    chosen = null
    const key = anyway ? KEYS[Math.floor(Math.random() * KEYS.length)] : pickNext(items, KEYS, Date.now())
    nothingDue = key === null
    question = key ? makeQuestion(key) : null
  }

  async function answer(choice: string) {
    if (!question || chosen) return
    chosen = choice
    const now = Date.now()
    const existing = items.find((i) => i.key === question!.key) ?? newItem(question.key, now)
    const updated = grade(existing, choice === question.answer, now)
    await saveRecallItem(updated)
    items = [...items.filter((i) => i.key !== updated.key), updated]
  }

  onMount(async () => {
    items = await getRecallItems()
    await nextQuestion()
  })
</script>

<StudyNav current="recall" />

<header class="page-head">
  <h1>Quick recall</h1>
  <p class="lede">Short questions about the map. Cards you miss come back sooner.</p>
</header>

<div class="recall">
  {#if question}
    <div class="panel q">
      <p class="prompt">{question.prompt}</p>
      <div class="choices">
        {#each question.choices as c (c)}
          <button
            aria-describedby="choice-desc"
            class:right={chosen !== null && c === question.answer}
            class:wrong={chosen === c && c !== question.answer}
            disabled={chosen !== null}
            onclick={() => answer(c)}>{c}</button
          >
        {/each}
      </div>
      <span id="choice-desc" class="visually-hidden">answer choice</span>
      <p class="feedback" role="status" aria-live="polite">
        {#if chosen !== null}
          {chosen === question.answer ? 'Yes.' : `The answer is ${question.answer}.`}
        {/if}
      </p>
      {#if chosen !== null}
        <button class="primary" onclick={() => nextQuestion()}>Next question</button>
      {/if}
    </div>
  {:else if nothingDue}
    <div class="panel q">
      <p>Nothing is due right now. The map is settling in.</p>
      <button onclick={() => nextQuestion(true)}>Practice anyway</button>
    </div>
  {/if}

  <section class="mastery">
    <h2>How the map is settling</h2>
    <p class="lede">Cards grow brighter as you recall them reliably.</p>
    <MapGrid label="Recall map" showNames={false} tint={(c) => mastery.get(c.id) ?? 0} />
  </section>
</div>

<style>
  .recall { max-width: 900px; margin: 0 auto; display: grid; gap: 2rem; }
  .prompt { font-family: var(--font-body); font-size: 1.4rem; margin: 0 0 1rem; }
  .choices { display: grid; gap: 0.5rem; }
  .choices button { text-align: left; }
  .choices button.right { border-color: var(--ok); box-shadow: inset 0 0 0 2px var(--ok); opacity: 1; }
  .choices button.wrong { border-color: var(--accent); opacity: 1; }
  .feedback { min-height: 1.5rem; color: var(--muted); }
  .mastery h2 { font-size: 1.1rem; margin-bottom: 0.2rem; }
  .mastery :global(.map) { max-width: 560px; }
</style>
