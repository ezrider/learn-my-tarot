# Jungian Tarot Study App — Design

Date: 2026-12-05
Status: Draft for approval

## Intent and why

A personal app for one person (the owner) to study the 22 Tarot Major Arcana
through Sallie Nichols' Jungian framework in *Jung and Tarot: An Archetypal
Journey* (1980), and to use the cards as a doorway to active imagination.

The owner describes themselves as a rational thinker who often feels
creatively blocked and wants to "tap into a bit of the magic of the
unconscious" in order to **write more** (poetry, essay, journaling for now).
They are also joining a tarot group that will likely practice readings, which
they may dabble in later.

So the app has two halves with deliberately opposite moods:

1. **Map study (the rational scaffold).** Learn Nichols' "Map of the
   Journey" by heart: the Fool above three rows of seven, row meanings,
   card order, and the vertical triads.
2. **Imagination sessions (the point).** Image-first, label-later writing
   sessions with a card, ending in a "seed" the owner can carry into their
   own writing.

Over time the map fills up with the owner's own material: their sessions,
seeds and story beats, not the book's interpretations.

## Usage context

- Long, focused sessions at a desk or in a reading chair, with the book
  nearby. Not quick phone drills.
- Devices: a Windows laptop and an iPad. Everything must work fully with
  touch (including drag-and-drop) as well as mouse and keyboard.
- Single user. No accounts.

## Goals

- Owner can rebuild the full map from memory: card → number → row → column.
- Owner understands each row's theme and can tell the hero's journey across
  the rows in their own words.
- Owner sees and reflects on the seven vertical triads.
- Owner regularly does imagination sessions that produce real writing, and
  builds up a bank of writing seeds.
- Private writing stays on the owner's device.

## Non-goals (for now)

- Readings or spreads (a likely later feature, once the map is known).
- Minor Arcana.
- Sync between devices (export/import file instead).
- Multiple users, sharing, social features.
- Reproducing Nichols' text. The book is under copyright: the app holds only
  facts (names, numbers, rows), short descriptions in our own words, and page
  references back to the book. The owner's journal carries the meaning.

## Anti-goals (failure even if it "works")

- Imagination sessions that feel like homework: scores, checklists, correct
  answers, streak pressure, or gamification in the writing side.
- Showing analytical labels (card name, archetype, row) before the owner has
  responded to the image in an imagination session.
- A writing screen that invites the inner critic (spellcheck squiggles,
  clutter, notifications, visible word goals).
- Rider-Waite numbering or imagery passed off as the default. Nichols uses
  the Marseilles deck: **Justice is 8, Strength is 11.**

## Domain facts the app is built on

Marseilles order and Nichols' map layout:

| Position | Cards |
|---|---|
| Top, unnumbered | 0 The Fool (Le Mat) |
| Row 1, Realm of the Gods | 1 Magician, 2 Popess (High Priestess), 3 Empress, 4 Emperor, 5 Pope (Hierophant), 6 Lover, 7 Chariot |
| Row 2, Realm of Earthly Reality and Ego Consciousness | 8 Justice, 9 Hermit, 10 Wheel of Fortune, 11 Strength, 12 Hanged Man, 13 Death, 14 Temperance |
| Row 3, Realm of Heavenly Illumination and Self-Realization | 15 Devil, 16 Tower, 17 Star, 18 Moon, 19 Sun, 20 Judgement, 21 World |

Columns are triads of cards *n*, *n+7*, *n+14* (e.g. Magician / Justice /
Devil). Nichols develops the vertical connections in her row-3 chapters.

Book chapter start pages (from the book's contents page) are stored per card
so the app can say "Nichols, p. 45":

Fool 23 · Magician 45 · Popess 71 · Empress 87 · Emperor 103 · Pope 119 ·
Lover 129 · Chariot 139 · Justice 153 · Hermit 165 · Wheel of Fortune 179 ·
Strength 201 · Hanged Man 215 · Death 227 · Temperance 249 · Devil 261 ·
Tower 283 · Star 295 · Moon 313 · Sun 327 · Judgement 337 · World 349.
Other sections: Introduction to the Tarot 1 · Map of the Journey 9 ·
On Spreading the Cards 369.

## Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **A. Installable offline web app (PWA)**, data in the browser on each device | Full control of the drag-grid, hide-then-reveal flow and quiet writing screen; journal never leaves the device; no automatic sync between laptop and iPad | **Chosen by the owner** |
| B. Claude artifact with saved data | Laptop and iPad share one journal; needs connection and sign-in; private writing stored on Anthropic's servers; less app-like polish | Not chosen |
| C. Obsidian vault with templates and a canvas map | No code, great writing tool, easy sync; can't hide labels, check placements or guide a session | Not chosen: loses the "active" parts |
| Native iPad app | Best iPad feel | Ruled out: needs a Mac to build; owner is on Windows |

## Features

### 1. Home: the Map

- Nichols' layout: the Fool centered above a 3 × 7 grid, row names shown
  beside each row.
- Each card shows its Marseilles image. Tapping a card opens its Card page.
- Quiet indicators per card: how many imagination sessions it has, and
  whether it has a story beat. No scores on the home map.

### 2. Card page

- Large image, number (Roman numeral as printed), French and English names.
- Its row and column, with neighbours (previous/next card, triad partners).
- A short archetype description and linked Jungian concepts, **written in
  our own words** (not quoted from Nichols), plus the book page reference.
- The owner's material for this card: story beat, triad notes, sessions,
  seeds.

### 3. Map study

All of these are learning tools for the rational side; light progress
tracking is fine here.

- **Build the grid.** Drag the 22 cards from a shuffled tray into the empty
  map. Modes: one row at a time, the full map, or columns. Immediate gentle
  feedback on placement (a card that is wrong slides back to the tray).
  Option to hide card names on the tiles so placement relies on the image.
- **Walk the journey.** Step through 0 → 21 in order, with the row
  transitions marked. For each card the owner writes a one-line story beat
  of the hero's journey in their own words. The app supplies no beats.
- **Triads.** View each column of three side by side with a notes field for
  how the owner sees them connected.
- **Quick recall** (lightweight): prompts like "Which card is 13?", "What
  row is the Hermit in?", "Name the Magician's triad." Track which cards the
  owner gets right reliably, and bring weaker cards up more often (simple
  spaced repetition). Show this as a calm per-card mastery shade on a small
  map, not points.

### 4. Imagination sessions (the heart)

A guided, step-by-step writing flow. Steps:

1. **Choose.** Pick a card, or draw one at random (optionally from cards
   with fewer sessions). Choose a style: **poetry, essay, or journal**, or
   "surprise me".
2. **Sit with the image.** The card image alone, full-screen, **no name, no
   number, no row**. An optional short timer to just look.
3. **Free-write.** What you see, feel, remember. A prompt in the chosen
   style sits above the writing area.
4. **Dialogue.** Write a conversation with the figure as alternating
   "Me" / "Figure" turns: each turn is its own text box, and a button (or
   keyboard shortcut) adds the next turn for the other voice. *(Designer's
   call: separate turns make the two voices feel distinct, which is the
   point of the exercise.)*
5. **Reveal.** Only now show the card's name, number, row, column and
   archetype notes, with a prompt to notice what the reveal stirs up and an
   optional reflection field.
6. **Seed.** Pick one line or image from what was written (select text or
   type it) and save it as a seed.

Writing screen rules: plain, roomy, large comfortable type; spellcheck and
autocorrect off; no word counts or goals visible; optional timer;
autosave continuously; backing out never loses text. Sessions can be left
mid-way and resumed.

Prompts: a built-in set per style (poetry, essay, journal), several per
style, worded generically enough to apply to any card (e.g. poetry: "Write
the poem this figure would whisper"; essay: "When has this figure shown up in
your life?"; journal: "What does this image want from you today?"). Written
in our own words. The owner can add their own prompts.

### 5. Journal and Seeds

- **Journal:** all sessions, newest first, filterable by card and style.
  Open a session to read or edit it.
- **Seeds:** the running list of seeds with their source card and session.
  Mark a seed as "used". Copy a seed to the clipboard.
- The map can also be viewed as a journal: each card opens its sessions.

### 6. Glossary of Jungian concepts

Short entries **in our own words**, each linked to the cards that embody it:
ego, persona, shadow, anima/animus, Self, collective unconscious, archetype
vs archetypal image, projection, individuation, compensation, active
imagination, the four functions and the inferior function, trickster, Great
Mother, Wise Old Man, hero. Include a page with a short guide to active
imagination as a practice.

### 7. Data: export, import, backup

- Everything is stored in the browser on the device (IndexedDB).
- **Export** all data (sessions, seeds, beats, triad notes, prompts,
  recall progress) as one JSON file, plus a separate **Markdown export** of
  sessions and seeds for use in writing tools.
- **Import** a JSON export. Merge rule: items are matched by id and the
  more recently edited version wins; nothing is deleted by an import.
- Ask the browser for persistent storage, and gently remind the owner to
  export a backup if none has been made in a while (e.g. 14 days). This is
  important on iPad, where Safari may clear site data for apps not added to
  the Home Screen.

## Data model (outline)

- **Card** (static, shipped with the app): id, number, roman numeral,
  names (French, English), row, column, image path, chapter page,
  archetype text, concept ids.
- **Concept** (static): id, name, text, card ids.
- **Prompt**: id, style, text, built-in or owner-made.
- **Session**: id, card id, style, prompt id, created/updated timestamps,
  status (in progress / complete), free-write text, dialogue text,
  reflection text.
- **Seed**: id, session id, card id, text, used flag, timestamps.
- **CardNotes**: card id, story beat, updated timestamp.
- **TriadNotes**: column number, text, updated timestamp.
- **RecallItem**: question key, spaced-repetition state, history.

Every user-created record has an id and an updated timestamp so import can
merge.

## Technical decisions (builder's calls, stated by the designer)

- Static single-page web app, installable as a PWA with an offline service
  worker. No backend.
- Suggested stack: Vite + TypeScript + Svelte, IndexedDB via a small
  wrapper (e.g. Dexie or idb), a Vite PWA plugin. The builder may choose an
  equivalent if there is a good reason.
- Hosting (**owner's decision**): GitHub Pages, from a GitHub repository for
  this project, deployed automatically on push (e.g. GitHub Actions). The
  app's code and card images are public; the owner's journal is not, since
  it lives only in each device's browser. The project folder is not yet a
  git repository, so setting one up is part of the build. Local dev server
  for building.
- Card images: a historical Marseilles deck in the public domain, preferably
  the **Nicolas Conver deck (1760)** from Wikimedia Commons; confirm the
  public-domain status and record the source in the repo. Images are bundled
  with the app (optimized, e.g. WebP) so it works offline.
- Touch-first drag-and-drop that also works with a mouse (pointer events or
  a library that supports touch reliably on iPad Safari).
- Accessibility basics: keyboard navigation, alt text, good contrast.
- Visual tone: calm, warm, uncluttered; card images are the star. Light and
  dark themes.
- Note: the development machine's Node.js (25.2.1) is end-of-life and has a
  high-severity vulnerability; upgrade to a supported LTS (e.g. 24.x) before
  building.

## Left to the builder

- Exact visual design, typography and layout details within the tone above.
- Spaced-repetition algorithm details for Quick recall (a simple
  Leitner-style box system is enough).
- Wording of the built-in prompts, archetype texts and glossary entries,
  within the "own words, not Nichols' text" rule.
- Folder structure, testing approach, and build tooling details.

## Possible later features (not in this build)

- Spreads and readings practice for the tarot group.
- Optional sync between devices.
- Comparing the Marseilles image with other decks side by side.
