# Practice website (phase 1) Implementation Plan

> **For agentic workers:** work task by task and tick each step. With Superpowers installed, use `subagent-driven-development` or `executing-plans`. **Do not start until the design is approved.**

**Goal:** a person can complete the 12- or 16-minute daily session, and a listener check, on a phone with no account and no AI.

**Architecture:** all rules live in `packages/core` as pure functions with tests. `packages/content` holds sourced exercises and clips. `apps/web` draws screens, plays and records sound, and stores results in the browser.

**Tech stack:** TypeScript, npm workspaces, Vite, React, Vitest, Playwright, `idb`, `vite-plugin-pwa`. Voice clips are made ahead of time with Kokoro in Python. Python is never shipped.

**Spec:** [app design](../specs/2026-12-28-accentio-app-design.md)

## Global constraints

- No network calls after the site loads, except fetching its own clips.
- No score for accent, stress or desirability anywhere.
- Level up at ≥ 85% over the last 20 answers. Level down below 70%. Learned at ≥ 90% in two sessions in a row on held-back voices.
- 12 voices train and 3 are held back. A held-back voice never appears in training.
- Every exercise has a source link and a grade from A to D.
- No recordings, keys or personal details in the repository.
- Wording follows `AGENTS.md`: "practice", not "therapy". Accents are never "wrong".

## Review focus

Each has a test in the task named.

1. iPhone Safari records a different audio format from Chrome (task 5).
2. The page is closed in the middle of a session (task 4).
3. The microphone is refused (task 5).
4. The listener's answer has capitals, punctuation, extra words or a missing word (task 3).
5. The clock or time zone changes between sessions (task 4).

---

## Task 1: Exercises as checked data

**Files:** create `package.json`, `packages/core/src/content.ts`, `packages/core/test/content.test.ts`, `packages/content/data/contrasts.json`, `packages/content/data/sentences.json`, `.github/workflows/test.yml`

**Produces:**

```ts
type Grade = 'A' | 'B' | 'C' | 'D'
interface Pair { a: string; b: string }
interface Contrast { id: string; labelA: string; labelB: string; pairs: Pair[]; phrases: Pair[]; source: string; grade: Grade }
interface Sentence { id: string; text: string; set: number }
function parseContrasts(json: unknown): Contrast[]   // throws Error naming the bad entry
function parseSentences(json: unknown): Sentence[]
```

- [ ] Test: `parseContrasts` rejects a contrast with no `source`, with fewer than 15 pairs, or with a pair whose words are equal. Each error names the contrast id.
- [ ] Test: the real files load. They hold `v-w` and `l-r` with at least 15 pairs and 15 phrases each, and 5 sets of 6 sentences with no sentence repeated.
- [ ] Run `npm test`. Expect failures.
- [ ] Write the parsers and data. Make pairs from CMUdict, keep only words that differ in the one sound, and remove rare or offensive words by hand. The first sentence set is the one in `docs/training-plan.md`.
- [ ] Run `npm test`. Expect a pass, also in GitHub Actions. Commit.

## Task 2: Listening trainer rules

**Files:** create `packages/core/src/listen.ts`, `packages/core/test/listen.test.ts`

**Consumes:** `Contrast`

**Produces:**

```ts
type Level = 1 | 2 | 3 | 4            // one voice, mixed voices, phrases, noise
interface Trial { contrastId: string; word: string; foil: string; voice: string; level: Level }
interface Answer { trial: Trial; correct: boolean; at: string }   // ISO time in UTC
function nextTrial(c: Contrast, level: Level, recent: Answer[], voices: string[], random: () => number): Trial
function nextLevel(level: Level, answers: Answer[]): Level
function isLearned(probes: { correct: number; total: number }[]): boolean
```

- [ ] Tests for `nextLevel`: 17 of 20 goes up, 16 of 20 stays, 14 of 20 stays, 13 of 20 goes down. 19 answers never move. Levels stop at 1 and 4. Answers from an earlier level do not count.
- [ ] Tests for `nextTrial`: over 200 trials with a fixed random source, no word and voice pair repeats inside 20 trials, the two sides appear 45 to 55% of the time each, and level 1 keeps one voice for 10 trials.
- [ ] Tests for `isLearned`: 90% then 90% is true. 95% then 85% is false. One probe is false. A probe has 24 trials.
- [ ] Run and see them fail. Write the code. Run and see them pass. Commit.

## Task 3: Listener check score

**Files:** create `packages/core/src/listener.ts`, `packages/core/test/listener.test.ts`

**Produces:**

```ts
function wordsHeard(target: string, typed: string): { correct: number; total: number; missed: string[] }
```

- [ ] Tests, with target "Seven vets carried the wrong light." The same text in capitals without the full stop gives 6 of 6. "seven wets carried the long light" gives 4 of 6, missed `vets` and `wrong`. "seven vets carried wrong light" gives 5 of 6, missed `the`. An extra word costs nothing. An empty answer gives 0 of 6.
- [ ] Run and see them fail. Lower the case, strip punctuation, and count the longest common run of words in order. Run and see them pass. Commit.

## Task 4: Session flow and storage

**Files:** create `packages/core/src/session.ts`, `packages/core/test/session.test.ts`, `apps/web/src/store.ts`, `apps/web/test/store.test.ts`

**Consumes:** `Answer`, `Level`

**Produces:**

```ts
type StepId = 'listen' | 'say' | 'stress' | 'use' | 'redo'
interface Session { id: string; startedAt: string; minutes: 12 | 16; step: StepId; done: boolean }
function stepMinutes(minutes: 12 | 16): Record<StepId, number>
function advance(s: Session): Session
interface Store {
  saveSession(s: Session): Promise<void>; openSession(): Promise<Session | null>
  addAnswer(a: Answer): Promise<void>; answers(contrastId: string): Promise<Answer[]>
  saveRecording(r: { id: string; kind: string; blob: Blob; at: string }): Promise<void>
  exportAll(): Promise<Blob>; importAll(file: Blob): Promise<void>
}
```

- [ ] Tests: `stepMinutes(12)` is 4, 3, 2, 2, 1 and `stepMinutes(16)` is 8, 3, 2, 2, 1. `advance` past `redo` sets `done`.
- [ ] Tests: a session left at `stress` is offered again on return for 12 hours and then closed. Sessions sort by UTC time after a time zone change.
- [ ] Tests: export then import into an empty store gives equal data, recordings included. Importing a broken file changes nothing.
- [ ] Run and see them fail. Write the code with `idb`. Run and see them pass. Commit.

## Task 5: Play and record sound

**Files:** create `apps/web/src/audio/player.ts`, `apps/web/src/audio/recorder.ts`, `apps/web/test/recorder.test.ts`

**Produces:**

```ts
function play(url: string): Promise<void>          // resolves when the clip ends
type RecorderState = 'idle' | 'recording' | 'refused' | 'unsupported'
interface Recorder { state: RecorderState; start(): Promise<void>; stop(): Promise<Blob> }
function pickMimeType(supported: (t: string) => boolean): string | null
```

- [ ] Tests: `pickMimeType` returns `audio/webm;codecs=opus` when supported, `audio/mp4` when only that is, and `null` when neither is. A refused microphone gives `refused` and does not throw. `stop` turns the microphone off.
- [ ] Run and see them fail. Write the code. Run and see them pass.
- [ ] Record and replay by hand on one iPhone and one Android phone. Write the result in the pull request. Commit.

## Task 6: Voice clips and the ear check

**Files:** create `tools/voices/make-clips.mjs`, `tools/voices/README.md`, `packages/content/voices.json`, `packages/content/clips/`, `apps/web/src/screens/EarCheck.tsx`

**Produces:** `voices.json` as `{ "train": string[], "heldBack": string[] }` and clips at `clips/{voice}/{contrastId}/{word}.mp3`

- [ ] Make clips of "The word is ___." for every pair and voice, with the 15 Kokoro English voices rated C or better.
- [ ] Test: every word and phrase has a clip for every voice, no clip is under 0.6 s or over 4 s, and the two voice lists do not overlap.
- [ ] Build the check page: it plays 60 random clips per contrast and saves the listener's choices to a file.
- [ ] **Needs people:** two listeners who hear the contrast easily. Drop voices below 95%. With fewer than 8 left, stop and go back to the design.
- [ ] Record the model, version, voices and licence in `DATA_LICENSES.md`. Commit.

## Task 7: The daily session screens

**Files:** create `apps/web/src/App.tsx`, `apps/web/src/screens/Start.tsx`, `Listen.tsx`, `Say.tsx`, `Stress.tsx`, `Use.tsx`, `Redo.tsx`, `apps/web/e2e/session.spec.ts`

**Consumes:** everything above

- [ ] End-to-end test at phone size: choose V/W and 12 minutes, answer 20 listening trials, get one wrong and be made to tap the right word, record a clip, reach the end, and see the session in the history.
- [ ] End-to-end test: with the microphone refused, listening works and the speaking steps explain what to do.
- [ ] End-to-end test: answering "yes" to "Is your voice hoarse or sore today?" skips every speaking step and shows the warning signs.
- [ ] Run and see them fail. Build the screens. Each exercise has a "Why this?" link to its source and grade. Every action works from the keyboard. Run and see them pass. Commit.

## Task 8: Listener check and progress

**Files:** create `apps/web/src/screens/ListenerCheck.tsx`, `apps/web/src/screens/Progress.tsx`, `apps/web/e2e/listener.spec.ts`

**Consumes:** `wordsHeard`, `Sentence`, `Store`

- [ ] End-to-end test: record six sentences, share or download files named `clip-1` to `clip-6` that do not reveal the words, type the listener's answers, rate ease from 1 to 9, and see the percentage and the rating shown apart. The next check uses a sentence set not used before.
- [ ] End-to-end test: the progress page shows accuracy per contrast and listener checks. It never shows one combined score.
- [ ] Run and see them fail. Build. Run and see them pass. Commit.

## Task 9: Put it online

**Files:** create `apps/web/public/manifest.webmanifest`, `.github/workflows/pages.yml`; modify `README.md`, `ROADMAP.md`

- [ ] End-to-end test: after one visit, a full listening block works offline.
- [ ] Publish to GitHub Pages from `main`. This needs the owner to turn Pages on.
- [ ] Add "Try it" and "Your data stays in your browser" to the README. Tick the roadmap. Commit.

## Done when

- `npm test` and `npm run e2e` pass in GitHub Actions.
- A full 12-minute session works on a real iPhone and a real Android phone.
- The ear check results are in the repository, without listeners' names.
- One person has done 10 sessions in two weeks and written down what got in the way.
