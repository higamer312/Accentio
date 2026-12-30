# Accentio roadmap

## Phase 0 — Research

- [x] Collect effect-size evidence on pronunciation training (meta-analyses).
- [x] Collect evidence on HVPT, motor learning and practice design.
- [x] Collect feature priorities and first-language error profiles.
- [x] Collect voice, pitch, charisma and accent-bias evidence.
- [x] Collect habit and transfer evidence.
- [x] Collect speech-assessment feasibility and the free-tool pipeline.
- [x] Collect bring-your-own-AI options (Claude, ChatGPT, Antigravity, OpenCode, OpenRouter, keys).
- [x] Collect existing apps, open-source projects, datasets and licences.
- [x] Check citations: all 97 DOIs in the topic files resolved on 28 December 2026, and 33 more were checked for the Indian English review; key sources checked (see [`docs/research/citation-checks.md`](docs/research/citation-checks.md)).
- [x] Merge the two research passes into one numbered knowledge base (00–16); add the Indian English and diaspora review (17) and its dead ends, gaps and citation checks.
- [x] Add AI entry points: `AGENTS.md`, `CLAUDE.md`, `llms.txt`, `docs/AI_GUIDE.md`, `key-facts.json`.
- [x] Record dead ends, myths, contradictions and unverified items (`docs/research/16-dead-ends-and-gaps.md`).
- [x] Add glossary, resources and a decisions log.
- [x] Write accent profiles: Telugu-influenced Indian English and Spanish-influenced English.
- [ ] Pick the first-language coverage for v1 (suggested: Spanish, Hindi/Urdu, Mandarin, Arabic, Portuguese; two profiles exist: Telugu-influenced Indian English and Spanish-influenced English).
- [ ] Test the draft [training plan](docs/training-plan.md) by hand and correct it. **(next)**
- [ ] Write the content spec: phoneme set, minimal pairs, passages, 10-minute session templates.
- [ ] Decide the licence for content (code is MIT; text and audio need a decision) and confirm the repo licence (MIT vs Apache-2.0).
- [ ] Confirm the AI architecture order and ask Anthropic about launching `claude -p` from our app.

## Phase 1 — MVP (web app, now)

The build order comes from the [app design](docs/superpowers/specs/2026-12-28-accentio-app-design.md): the practice website first, then measurements, then the AI coach.

- [x] Daily session player: listening test (HVPT), speaking drill, unscripted prompt.
- [x] Listener check: another person writes down what they hear.
- [ ] Two people check the computer voices by ear ([how](tools/voices/README.md#ear-check)).
- [ ] Try a full session on a real iPhone and a real Android phone.
- [x] Put the site online with GitHub Pages: [the practice app](https://higamer312.github.io/Accentio/) and [the document library](https://higamer312.github.io/Accentio/library/) with every Markdown file as a web page.
- [x] Recording with local analysis: pitch range, pace and pauses, plus a filler count by ear ([how, and how accurate](docs/measurements.md)).
- [ ] Check those measurements on free talk, on a phone, and with the target accents.
- [ ] Phoneme-level scoring from the free pipeline (forced alignment + GOP-style scoring).
- [ ] "First session" voice check: pick 2 priority targets from the learner's L1 prior and the sample.
- [x] AI coach chat with the user's own API key, OpenRouter or a local model ([how it works](docs/coach.md)).
- [x] The coach inside the user's own tools (Claude Code, Codex, OpenCode, Antigravity): Skill and MCP server ([set it up](docs/coach-in-your-tools.md)).
- [ ] Try a full coaching chat in each of the four tools.
- [x] Local-first storage; no account required for solo use.
- [ ] Honest progress report: comprehensibility targets, not an "accent score".

## Phase 2 — Better coaching

- [ ] Spaced-review scheduler (spacing 1–3 days, expanding intervals).
- [ ] Adaptive difficulty staircase around 75–85% accuracy; mastery at ≥90% twice.
- [ ] Weekly recording comparison and 4 / 8 / 12-week re-tests.
- [ ] Habit tools: if-then plan builder, forgiving streak, fading reminders.
- [ ] Presentation mode: pacing, fillers, pitch variation, stress on key words.
- [ ] Text-to-speech model voices for shadowing (many voices, varied contexts; check voice licences).

## Phase 3 — Open source and community

- [ ] Public release of prompt library and session content.
- [ ] Content contribution guide and review checklist.
- [ ] Community recordings only with clear consent.

## Open questions

See [docs/decisions.md](docs/decisions.md) for the full list, and [docs/research/13-synthesis-accentio-blueprint.md](docs/research/13-synthesis-accentio-blueprint.md) section 9.

1. Which languages do we support first? (English is assumed as the target for now.)
2. Local-only analysis, or a hosted API option?
3. How much of the "desirability" goal (voice, presence) belongs in the core product vs a separate mode?
4. Which speech API, if any, do we recommend as an optional upgrade?
5. Which AI route comes first: Skill + MCP server, provider adapter, or both?
