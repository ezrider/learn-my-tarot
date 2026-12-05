# Jungian Tarot Study App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An installable, offline web app for learning Nichols' Major Arcana map and doing image-first active-imagination writing sessions, with data kept on the device.

**Architecture:** Static Svelte single-page app with hash routing, served from GitHub Pages and installable as a PWA. Static card/concept/prompt data ships as TypeScript modules; all user data lives in IndexedDB through a small repository layer. Pure logic (map helpers, grid placement, Leitner recall, session steps, export/merge) lives in plain TS modules with unit tests; Svelte components stay thin.

**Tech Stack:** Node 24 LTS, Vite, Svelte 5 (runes) + TypeScript, Dexie 4 (IndexedDB), vite-plugin-pwa, Vitest + @testing-library/svelte + jsdom + fake-indexeddb, GitHub Actions → GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-05-jungian-tarot-app-design.md`

## Global Constraints

- Marseilles numbering: **Justice is 8, Strength is 11.** Fool is 0, unnumbered position above the grid.
- Rows: 1 "Realm of the Gods" (1–7), 2 "Realm of Earthly Reality and Ego Consciousness" (8–14), 3 "Realm of Heavenly Illumination and Self-Realization" (15–21). Column *c* = cards *c*, *c+7*, *c+14*.
- No text from Nichols' book in the app. Archetype texts, glossary, prompts: original wording. Page references only.
- `resources/` (copyrighted PDF) is gitignored and must never be committed.
- No scores, streaks, word counts or goals on the writing side. Progress shading only in map study.
- In an imagination session, card name, number, row, column and archetype are not visible anywhere (text, alt text, `document.title`, tooltips, URL) before the Reveal step.
- Writing areas: `spellcheck="false"`, `autocorrect="off"`, `autocapitalize="sentences"`; autosave; never lose text.
- All interaction works with touch on iPad Safari and with mouse/keyboard.
- No backend. User data only in the device's IndexedDB.
- Vite `base: '/learn-my-tarot/'` (GitHub Pages project site); hash routing.
- Backup reminder after 14 days without an export.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Leaving mid-session** (tab closed, iPad app switched, back button): every keystroke so far is still there on return and the session resumes at its step. → Task 10, test `autosave flushes on visibilitychange and resumes step`.
2. **Importing the same export twice, or an older export over newer data**: no duplicates, newer edits are kept. → Task 12, tests `import is idempotent` and `newer local record wins`.
3. **Importing a wrong or damaged file**: clear message, nothing changed. → Task 12, test `invalid file rejected without writes`.
4. **Labels leaking before Reveal** through alt text, page title or the URL: none of them name the card. → Task 10, test `no card identity in DOM, title or hash before reveal`.
5. **Dragging on iPad**: page doesn't scroll during a drag; dropping outside the grid returns the card to the tray; a tap-to-place fallback exists. → Task 6, tests `drop outside grid returns card to tray` and `tap card then tap slot places it`.

---

## File Structure

```
index.html
vite.config.ts                 base path, svelte, PWA plugin, vitest config
.github/workflows/deploy.yml   build + deploy to Pages
CREDITS.md                     card image source + license
public/cards/00.webp … 21.webp
public/icons/                  PWA icons
src/main.ts, src/App.svelte    shell, nav, route switch
src/app.css                    theme tokens (light/dark), base type
src/lib/router.ts              hash router store
src/data/cards.ts              22 Card records
src/data/map.ts                ROWS + map helpers
src/data/concepts.ts           glossary Concept records
src/data/prompts.ts            built-in prompts
src/db/types.ts                user-data record types
src/db/db.ts                   Dexie database
src/db/repo.ts                 read/write functions
src/grid/placement.ts          grid placement logic
src/recall/leitner.ts          spaced repetition
src/recall/questions.ts        recall question generation
src/sessions/flow.ts           session steps, draw, label gating
src/backup/backup.ts           export, validate, merge, markdown
src/backup/reminder.ts         backup reminder + persistent storage
src/components/CardImage.svelte, MapGrid.svelte, WritingArea.svelte
src/routes/Home.svelte, CardPage.svelte, BuildGrid.svelte, Walk.svelte,
  Triads.svelte, Recall.svelte, Session.svelte, Journal.svelte,
  Seeds.svelte, Glossary.svelte, Settings.svelte
tests/                         mirrors src/ (*.test.ts)
```

---

### Task 0: Toolchain and scaffold

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.ts`, `src/App.svelte`, `src/app.css`, `tests/setup.ts`, `tests/smoke.test.ts`, `.github/workflows/deploy.yml`

**Interfaces:**
- Produces: `npm run dev`, `npm test` (vitest run), `npm run build`, `npm run check` (svelte-check).

- [ ] **Step 1: Upgrade Node.** Ask the owner to confirm, then `winget install OpenJS.NodeJS.LTS` (removing 25.2.1). Verify: `node --version` prints `v24.x`.
- [ ] **Step 2: Scaffold** with `npm create vite@latest . -- --template svelte-ts`, keeping existing `docs/`, `.gitignore`. Add deps: `dexie`; dev: `vitest jsdom @testing-library/svelte @testing-library/jest-dom fake-indexeddb vite-plugin-pwa svelte-check`.
- [ ] **Step 3: Configure** `vite.config.ts`: `base: '/learn-my-tarot/'`, vitest `environment: 'jsdom'`, `setupFiles: ['tests/setup.ts']` (`setup.ts` imports `fake-indexeddb/auto` and jest-dom matchers).
- [ ] **Step 4: Write `tests/smoke.test.ts`**: renders `App` and asserts text `Map of the Journey` is present. Run `npm test` → FAIL.
- [ ] **Step 5:** Minimal `App.svelte` with heading `Map of the Journey`. `npm test` → PASS; `npm run build` → succeeds.
- [ ] **Step 6: Deploy workflow** `.github/workflows/deploy.yml`: on push to `main`, Node 24, `npm ci`, `npm test`, `npm run build`, `actions/upload-pages-artifact` (dist), `actions/deploy-pages`.
- [ ] **Step 7: Commit** `chore: scaffold Svelte app with tests and Pages deploy`.

### Task 1: Card data and map helpers

**Files:**
- Create: `src/data/cards.ts`, `src/data/map.ts`
- Test: `tests/data/map.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type Row = 1 | 2 | 3;
  interface Card { id: number; roman: string; nameFr: string; nameEn: string;
    row: Row | null; column: number | null; image: string; page: number;
    archetype: string; conceptIds: string[] }
  const CARDS: Card[];                       // index === id
  const ROWS: { row: Row; name: string; theme: string }[];
  getCard(id: number): Card
  rowCards(row: Row): Card[]                 // in order
  triad(column: number): Card[]              // [top, middle, bottom]
  neighbors(id: number): { prev: Card | null; next: Card | null }
  ```
  `image` = `` `${import.meta.env.BASE_URL}cards/${id padded 2}.webp` ``; `archetype` and `conceptIds` may be filled in Task 9 (empty string / [] allowed until then).

- [ ] **Step 1: Write failing tests**:
  - `CARDS.length === 22`; `getCard(8).nameEn === 'Justice'`; `getCard(11).nameEn === 'Strength'`; `getCard(0).row === null && getCard(0).column === null`.
  - `rowCards(2).map(c => c.id)` equals `[8,9,10,11,12,13,14]`.
  - `triad(1).map(c => c.id)` equals `[1,8,15]`; `triad(7)` → `[7,14,21]`.
  - `neighbors(7)` → prev 6, next 8; `neighbors(0).prev === null`; `neighbors(21).next === null`.
  - Pages: `getCard(0).page === 23`, `getCard(1).page === 45`, `getCard(11).page === 201`, `getCard(21).page === 349`.
  - `ROWS[0].name === 'Realm of the Gods'`.
- [ ] **Step 2:** `npm test -- map` → FAIL.
- [ ] **Step 3: Implement** `cards.ts` with names: 0 Le Mat/The Fool, I Le Bateleur/The Magician, II La Papesse/The Popess, III L'Impératrice/The Empress, IIII L'Empereur/The Emperor, V Le Pape/The Pope, VI L'Amoureux/The Lover, VII Le Chariot/The Chariot, VIII La Justice/Justice, VIIII L'Hermite/The Hermit, X La Roue de Fortune/The Wheel of Fortune, XI La Force/Strength, XII Le Pendu/The Hanged Man, XIII (unnamed)/Death, XIIII Tempérance/Temperance, XV Le Diable/The Devil, XVI La Maison Dieu/The Tower, XVII L'Étoile/The Star, XVIII La Lune/The Moon, XVIIII Le Soleil/The Sun, XX Le Jugement/Judgement, XXI Le Monde/The World. Roman numerals as printed on Marseilles cards (IIII, VIIII, XIIII, XVIIII). Pages from the spec. `map.ts` derives row/column: `row = ceil(id/7)`, `column = ((id-1) % 7) + 1` for id ≥ 1.
- [ ] **Step 4:** `npm test -- map` → PASS.
- [ ] **Step 5: Commit** `feat: card data and map helpers`.

### Task 2: Card images

**Files:**
- Create: `public/cards/00.webp`–`21.webp`, `CREDITS.md`, `scripts/convert-cards.mjs`
- Test: `tests/data/images.test.ts`

- [ ] **Step 1: Write failing test**: for each card, `fs.existsSync('public/cards/NN.webp')` is true; `CREDITS.md` contains `Wikimedia Commons`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Source images**: Nicolas Conver 1760 Marseilles trumps from Wikimedia Commons. Confirm each file page shows public-domain status; if Conver is not available complete and PD, use the Jean Noblet or Jean Dodal deck and say so. Download into a fresh scratch dir (untrusted data), convert with `scripts/convert-cards.mjs` (`sharp`, dev dep) to WebP, ~600px tall, quality 80. Record per-file source URLs and license in `CREDITS.md`.
- [ ] **Step 4:** Run → PASS. Visually spot-check 0, 8, 11, 21 are the right cards.
- [ ] **Step 5: Commit** `feat: add public-domain Marseilles card images`.

### Task 3: Database and repository

**Files:**
- Create: `src/db/types.ts`, `src/db/db.ts`, `src/db/repo.ts`
- Test: `tests/db/repo.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type Style = 'poetry' | 'essay' | 'journal';
  type SessionStep = 'choose'|'sit'|'freewrite'|'dialogue'|'reveal'|'seed'|'done';
  interface DialogueTurn { speaker: 'me' | 'figure'; text: string }
  interface Session { id: string; cardId: number; style: Style; promptId: string;
    step: SessionStep; status: 'in-progress' | 'complete';
    freewrite: string; dialogue: DialogueTurn[]; reflection: string;
    createdAt: number; updatedAt: number }
  interface Seed { id: string; sessionId: string; cardId: number; text: string;
    used: boolean; createdAt: number; updatedAt: number }
  interface CardNotes { cardId: number; beat: string; updatedAt: number }
  interface TriadNotes { column: number; text: string; updatedAt: number }
  interface OwnerPrompt { id: string; style: Style; text: string; updatedAt: number }
  interface RecallItem { key: string; box: 1|2|3|4|5; due: number; updatedAt: number }
  interface Meta { key: 'lastExportAt' | 'firstUseAt'; value: number }
  // repo.ts — every save sets updatedAt = Date.now() unless preserveTimestamp
  newSession(cardId: number, style: Style, promptId: string): Promise<Session>
  saveSession(s: Session): Promise<void>
  getSession(id: string): Promise<Session | undefined>
  listSessions(f?: { cardId?: number; style?: Style }): Promise<Session[]> // newest first
  inProgressSession(): Promise<Session | undefined>
  addSeed(s: Omit<Seed,'id'|'createdAt'|'updatedAt'>): Promise<Seed>
  listSeeds(): Promise<Seed[]>; setSeedUsed(id: string, used: boolean): Promise<void>
  getCardNotes(cardId): Promise<CardNotes|undefined>; saveCardNotes(cardId, beat): Promise<void>
  getTriadNotes(col): Promise<TriadNotes|undefined>; saveTriadNotes(col, text): Promise<void>
  listOwnerPrompts(): Promise<OwnerPrompt[]>; saveOwnerPrompt(p): Promise<void>
  getRecallItems(): Promise<RecallItem[]>; saveRecallItem(i): Promise<void>
  getMeta(key): Promise<number|undefined>; setMeta(key, value): Promise<void>
  sessionCounts(): Promise<Map<number, number>>   // cardId -> complete+in-progress count
  ```
  Ids via `crypto.randomUUID()`. Dexie stores: `sessions: 'id, cardId, style, updatedAt, status'`, `seeds: 'id, sessionId, cardId'`, `cardNotes: 'cardId'`, `triadNotes: 'column'`, `prompts: 'id'`, `recall: 'key'`, `meta: 'key'`.

- [ ] **Step 1: Write failing tests** (fresh db per test via `db.delete(); db.open()`):
  - `newSession(3,'poetry','p1')` returns step `'choose'`, status `'in-progress'`, empty texts; `getSession(id)` round-trips.
  - `saveSession` bumps `updatedAt`.
  - `listSessions({cardId:3})` only card 3, newest first.
  - `addSeed` then `listSeeds()` has 1 with `used === false`; `setSeedUsed` flips it.
  - `sessionCounts()` counts per card.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `feat: IndexedDB repository for user data`.

### Task 4: App shell, router, Home map

**Files:**
- Create: `src/lib/router.ts`, `src/components/CardImage.svelte`, `src/components/MapGrid.svelte`, `src/routes/Home.svelte`; modify `src/App.svelte`, `src/app.css`
- Test: `tests/lib/router.test.ts`, `tests/routes/home.test.ts`

**Interfaces:**
- Produces:
  ```ts
  route: Readable<{ name: RouteName; params: Record<string,string> }>
  type RouteName = 'home'|'card'|'build'|'walk'|'triads'|'recall'|'session'
    |'journal'|'seeds'|'glossary'|'settings'
  navigate(path: string): void            // sets location.hash
  parseHash(hash: string): { name: RouteName; params: Record<string,string> }
  ```
  Paths: `#/`, `#/card/:id`, `#/study/build`, `#/study/walk`, `#/study/triads`, `#/study/recall`, `#/session/:id?`, `#/journal`, `#/seeds`, `#/glossary`, `#/settings`. Unknown → home.
  `MapGrid` props: `{ onSelect?(id:number): void; renderBadge?: Snippet<[Card]>; showNames?: boolean }`. `CardImage` props: `{ card: Card; alt?: string; size?: 'sm'|'md'|'lg' }`.

- [ ] **Step 1: Failing tests**: `parseHash('#/card/8')` → `{name:'card', params:{id:'8'}}`; `parseHash('#/nope')` → home. Home renders 22 card buttons, three row labels with `ROWS` names, Fool first; clicking card 8 sets hash `#/card/8`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. Nav: Map, Study, Write (session), Journal, Seeds, Glossary, Settings. Theme tokens in `app.css` with `prefers-color-scheme` dark. Grid fits a 1024px iPad landscape without horizontal scroll; card badges show session count and a dot if a story beat exists (from `sessionCounts`, `getCardNotes`).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `feat: app shell, router and home map`.

### Task 5: Card page

**Files:**
- Create: `src/routes/CardPage.svelte`
- Test: `tests/routes/card-page.test.ts`

**Interfaces:** Consumes `getCard`, `neighbors`, `triad`, `ROWS`, repo `getCardNotes`, `listSessions`, `listSeeds`, concepts (Task 9; render list if present).

- [ ] **Step 1: Failing test**: `#/card/11` shows `XI`, `La Force`, `Strength`, row name `Realm of Earthly Reality and Ego Consciousness`, `Nichols, p. 201`, prev link to 10, next to 12, triad links to 4 and 18; shows story beat text when saved.
- [ ] **Step 2:** FAIL. **Step 3:** Implement, plus a "Start a session with this card" button → creates session with this card and navigates. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat: card page`.

### Task 6: Build the grid

**Files:**
- Create: `src/grid/placement.ts`, `src/routes/BuildGrid.svelte`
- Test: `tests/grid/placement.test.ts`, `tests/routes/build-grid.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type Slot = { row: Row | 0; column: number }   // Fool slot = {row:0, column:4}
  type Mode = { kind: 'row'; row: Row } | { kind: 'full' } | { kind: 'column'; column: number }
  type GridState = { tray: number[]; placed: Record<string, number> } // key `${row}-${col}`
  newGrid(mode: Mode, rng?: () => number): GridState   // tray = shuffled cards in mode
  slotsFor(mode: Mode): Slot[]
  correctSlot(cardId: number): Slot
  tryPlace(state: GridState, cardId: number, slot: Slot | null): { state: GridState; correct: boolean }
  isComplete(state: GridState, mode: Mode): boolean
  ```
  Wrong or `null` slot → card stays in tray, `correct:false`. Recording to recall is not required.

- [ ] **Step 1: Failing tests**:
  - `newGrid({kind:'row',row:1})` tray has ids 1–7 exactly.
  - `tryPlace(s, 8, {row:2,column:1}).correct === true` and 8 leaves tray; `tryPlace(s, 11, {row:2,column:1}).correct === false` and 11 stays.
  - `drop outside grid returns card to tray`: `tryPlace(s, 8, null)` → tray still contains 8.
  - Full mode includes Fool at `{row:0,column:4}`; `isComplete` true after all correct.
  - Component `tap card then tap slot places it`: click tray card 1 then slot row1/col1 → slot shows card 1.
- [ ] **Step 2:** FAIL. **Step 3: Implement.** Drag with Pointer Events (`setPointerCapture`, ghost follows pointer, hit-test slots by `elementFromPoint`); `touch-action: none` on tray cards and grid; tap-to-select then tap-slot as fallback and keyboard path (Enter selects, arrow keys + Enter places). Toggle "Hide names" (default on). Wrong drop animates back to tray. Mode picker: Row 1/2/3, Columns, Full map.
- [ ] **Step 4:** PASS. Manually check drag in iPad Safari (or Chrome devtools touch emulation) before commit.
- [ ] **Step 5: Commit** `feat: build-the-grid drill with touch drag`.

### Task 7: Walk the journey and Triads

**Files:**
- Create: `src/routes/Walk.svelte`, `src/routes/Triads.svelte`
- Test: `tests/routes/walk.test.ts`, `tests/routes/triads.test.ts`

**Interfaces:** Consumes `CARDS`, `ROWS`, `triad`, repo `getCardNotes/saveCardNotes`, `getTriadNotes/saveTriadNotes`, `WritingArea` (Task 10 — if not yet built, use a plain textarea with the same props and swap later).

- [ ] **Step 1: Failing tests**: Walk starts at card 0, Next goes to 1; shows a "Row 2 begins: Realm of Earthly Reality…" marker when arriving at 8; typing a beat and moving on saves it (`getCardNotes(0).beat`). Triads shows 7 columns, column 1 shows Magician/Justice/Devil; typed notes persist.
- [ ] **Step 2:** FAIL. **Step 3:** Implement (saves debounced 500ms and on navigation). **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat: walk-the-journey beats and triad notes`.

### Task 8: Quick recall

**Files:**
- Create: `src/recall/leitner.ts`, `src/recall/questions.ts`, `src/routes/Recall.svelte`
- Test: `tests/recall/leitner.test.ts`, `tests/recall/questions.test.ts`

**Interfaces:**
- Produces:
  ```ts
  const INTERVAL_DAYS = [0, 1, 3, 7, 14];          // by box 1..5
  grade(item: RecallItem, correct: boolean, now: number): RecallItem
  pickNext(items: RecallItem[], allKeys: string[], now: number, rng?): string | null
  interface Question { key: string; prompt: string; answer: string; choices: string[] }
  allQuestionKeys(): string[]       // 'number:<id>', 'row:<id>' (id 1..21), 'triad:<col>'
  makeQuestion(key: string, rng?): Question   // 4 choices incl. answer, no dupes
  cardMastery(items: RecallItem[]): Map<number, number>  // 0..1 per card (avg box-1)/4
  ```
  New keys (no item) are treated as box 1, due now. `pickNext`: due items first, lowest box first, then random among ties; null if nothing due.

- [ ] **Step 1: Failing tests**: correct on box 2 → box 3, `due = now + 3 days`; wrong on box 4 → box 1, due now; box 5 correct stays 5. `makeQuestion('number:13')` prompt `Which card is XIII?` answer `Death`, 4 unique choices. `makeQuestion('row:9')` answer is row 2's name. `makeQuestion('triad:1')` answer `The Magician · Justice · The Devil`. `pickNext` prefers a due box-1 item over a due box-3 item, returns null when all are in the future.
- [ ] **Step 2:** FAIL. **Step 3:** Implement + Recall page (one question at a time, gentle right/wrong reveal, small mastery map using `MapGrid` with shading; no points or streaks). **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat: spaced-repetition quick recall`.

### Task 9: Content — archetypes, glossary, prompts

**Files:**
- Create: `src/data/concepts.ts`, `src/data/prompts.ts`, `src/routes/Glossary.svelte`; modify `src/data/cards.ts` (archetype, conceptIds)
- Test: `tests/data/content.test.ts`

**Interfaces:**
- Produces:
  ```ts
  interface Concept { id: string; name: string; text: string; cardIds: number[] }
  const CONCEPTS: Concept[]; getConcept(id: string): Concept | undefined
  interface BuiltInPrompt { id: string; style: Style; text: string }
  const PROMPTS: BuiltInPrompt[]
  ```
  Concept ids: `ego, persona, shadow, anima-animus, self, collective-unconscious, archetype, projection, individuation, compensation, active-imagination, four-functions, trickster, great-mother, wise-old-man, hero`. Plus a guide page "Active imagination as a practice" in Glossary.

- [ ] **Step 1: Failing tests**: every card has non-empty `archetype` and ≥1 `conceptIds`, each resolving to a concept; every concept's `cardIds` are valid and each listed card lists the concept back; `PROMPTS` has ≥6 per style; all prompt texts are card-agnostic (contain no card name from `CARDS`).
- [ ] **Step 2:** FAIL. **Step 3:** Write content in original wording (2–4 sentences per archetype and concept; no Nichols quotes). Glossary page lists concepts with linked cards. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat: archetype texts, Jungian glossary and writing prompts`.

### Task 10: Imagination session

**Files:**
- Create: `src/sessions/flow.ts`, `src/components/WritingArea.svelte`, `src/routes/Session.svelte`
- Test: `tests/sessions/flow.test.ts`, `tests/routes/session.test.ts`

**Interfaces:**
- Consumes: repo session/seed functions, `PROMPTS`, `listOwnerPrompts`, `getCard`.
- Produces:
  ```ts
  const STEPS: SessionStep[]   // choose, sit, freewrite, dialogue, reveal, seed, done
  nextStep(s: SessionStep): SessionStep; prevStep(s: SessionStep): SessionStep
  labelsVisible(s: SessionStep): boolean     // true only for reveal, seed, done
  drawCard(counts: Map<number, number>, preferFewer: boolean, rng?): number
  pickPrompt(style: Style, prompts: {id:string; style:Style; text:string}[], rng?): string // id
  ```
  `WritingArea` props: `{ value: string; onChange(v: string): void; label: string; placeholder?: string }` — textarea with spellcheck/autocorrect off, no counters.
  Session URL is `#/session/<sessionId>` (a uuid; never the card id). Image alt before reveal: `"The card"`. `document.title` before reveal: `"Writing session"`.

- [ ] **Step 1: Failing tests**:
  - `labelsVisible('freewrite') === false`, `labelsVisible('reveal') === true`.
  - `drawCard` with `preferFewer` only returns ids among those with the minimum count; returns any of 0–21 when all counts equal.
  - `no card identity in DOM, title or hash before reveal`: render a drawn session for card 13 at steps sit/freewrite/dialogue; `container.textContent`, every `img.alt`, every `[title]`, `document.title` and `location.hash` contain none of `Death`, `XIII`, `Realm`, and the image `src` is not inspected (file names are numeric; acceptable).
  - Same session at `reveal` shows `Death`, `XIII` and `Realm of Earthly Reality and Ego Consciousness`.
  - `autosave flushes on visibilitychange and resumes step`: type into free-write, dispatch `visibilitychange` (hidden) → `getSession(id).freewrite` equals typed text; re-render route → same step, text present.
  - Dialogue: "Add turn" alternates speaker me → figure → me.
  - Seed: entering seed text and finishing creates a Seed linked to session and card; session `status === 'complete'`.
- [ ] **Step 2:** FAIL. **Step 3: Implement.** Choose step: pick card from map (names visible here are fine only if chosen by the owner; random draw hides it) or "Draw a card" (with "prefer cards I've used less"); style poetry/essay/journal/surprise; prompt shown from free-write onward. Sit step: full-bleed image, optional 1–5 min gentle timer. Autosave debounced 800ms + flush on `visibilitychange`/`pagehide`. Home and Write nav offer "Resume session" when `inProgressSession()` exists. Reveal step shows name, number, row, column, archetype + reflection field. Seed step: text field prefilled with current text selection if any.
- [ ] **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat: image-first imagination writing sessions`.

### Task 11: Journal and Seeds

**Files:**
- Create: `src/routes/Journal.svelte`, `src/routes/Seeds.svelte`
- Test: `tests/routes/journal.test.ts`, `tests/routes/seeds.test.ts`

- [ ] **Step 1: Failing tests**: Journal lists sessions newest first with card name and style; filter by style hides others; empty state text `No sessions yet`. Seeds lists seeds with source card; "Mark used" toggles; "Copy" calls `navigator.clipboard.writeText` with the seed text.
- [ ] **Step 2:** FAIL. **Step 3:** Implement (opening a session goes to `#/session/<id>`; completed sessions open in an editable read view). **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat: journal and seeds pages`.

### Task 12: Export, import, backup reminder

**Files:**
- Create: `src/backup/backup.ts`, `src/backup/reminder.ts`, `src/routes/Settings.svelte`
- Test: `tests/backup/backup.test.ts`, `tests/backup/reminder.test.ts`

**Interfaces:**
- Produces:
  ```ts
  interface ExportFile { app: 'jungian-tarot'; version: 1; exportedAt: number;
    data: { sessions: Session[]; seeds: Seed[]; cardNotes: CardNotes[];
      triadNotes: TriadNotes[]; prompts: OwnerPrompt[]; recall: RecallItem[] } }
  exportAll(): Promise<ExportFile>              // also setMeta('lastExportAt', now)
  validateExport(x: unknown): ExportFile        // throws ImportError(message)
  mergeImport(f: ExportFile): Promise<{ added: number; updated: number; skipped: number }>
  toMarkdown(sessions: Session[], seeds: Seed[]): string
  needsBackupReminder(lastExportAt: number | undefined, firstUseAt: number, now: number): boolean
  requestPersistence(): Promise<boolean>        // navigator.storage.persist if available
  ```
  Merge: match by primary key; incoming wins only if `updatedAt` is greater; never deletes. Writes use preserved timestamps. Validation checks `app`, `version === 1`, arrays present, and required fields/types on each record; all-or-nothing in one Dexie transaction.

- [ ] **Step 1: Failing tests**:
  - Round trip: seed data → `exportAll` → clear db → `mergeImport` → same records.
  - `import is idempotent`: importing the same file twice → second result `{added:0, updated:0, skipped:N}`, record counts unchanged.
  - `newer local record wins`: local session updatedAt 200, incoming 100 → local text kept.
  - `invalid file rejected without writes`: `validateExport({})`, wrong `app`, and a session missing `id` each throw `ImportError`; db unchanged.
  - `toMarkdown` output contains `## The Star`, style, the free-write text, dialogue lines prefixed `**Me:**` / `**Figure:**`, and a `# Seeds` section.
  - `needsBackupReminder(undefined, now-15d, now) === true`; `(now-3d, …) === false`; `(undefined, now-2d, now) === false`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. Settings page: Export JSON (download `jungian-tarot-YYYY-MM-DD.json`), Export Markdown, Import (file input, shows result counts or error), theme toggle, and **My prompts** (add/edit owner prompts per style via `saveOwnerPrompt`; they join the built-ins in `pickPrompt`). Set `firstUseAt` on first launch, call `requestPersistence()` once. Show a dismissible reminder banner on Home when `needsBackupReminder`, with an iPad note: "Add to Home Screen so Safari keeps your data."
- [ ] **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat: export, import and backup reminder`.

### Task 13: PWA, deploy, final checks

**Files:**
- Modify: `vite.config.ts` (VitePWA), `index.html`; create `public/icons/*`

- [ ] **Step 1: Configure** VitePWA: `registerType: 'autoUpdate'`, precache all build assets including `cards/*.webp`, manifest `name: 'Jungian Tarot'`, `short_name: 'Tarot'`, `display: 'standalone'`, `start_url` and `scope` `/learn-my-tarot/`, icons 192/512 + apple-touch-icon.
- [ ] **Step 2: Verify offline:** `npm run build && npx vite preview`, load once, set devtools offline, reload → app and card images load.
- [ ] **Step 3: Full checks:** `npm test`, `npm run check`, `npm run build` all pass.
- [ ] **Step 4: GitHub:** ask the owner to confirm, then create public repo `learn-my-tarot` (`gh repo create learn-my-tarot --public --source . --push`), enable Pages with source "GitHub Actions". Confirm `git ls-files resources` is empty before pushing. Wait for the deploy workflow to pass; open the Pages URL.
- [ ] **Step 5: iPad checklist** (owner, guided): open URL in Safari → Share → Add to Home Screen; launch from icon; drag in Build the grid; do one session; switch apps mid-free-write and return (text intact); airplane mode → app still works; export a file.
- [ ] **Step 6: Commit** `feat: installable offline PWA` and push.
