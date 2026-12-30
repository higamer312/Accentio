# Accentio

**Accentio is an open-source, science-backed speech trainer.** It helps adults become easier to understand and more confident in their own voice. It gives a short daily practice plan, pronunciation tests, and an AI speech coach that tells you what to repeat.

> **Status: first version of the practice website (28 December 2026).** It trains two sound pairs (V/W and L/R), word stress and short talks. After a talk it shows your pace, pauses and pitch range ([how accurate this is](docs/measurements.md)). An optional [AI coach](docs/coach.md) answers questions and suggests exercises, using your own API key, OpenRouter or a model on your computer. It also works [inside Claude Code, Codex, OpenCode and Antigravity](docs/coach-in-your-tools.md). There is no automatic speech score yet. The voices still need a [check by human listeners](tools/voices/README.md#ear-check). For the evidence behind it, start with the [executive summary](docs/research/00-executive-summary.md) or the [evidence synthesis](docs/synthesis.md).

## Try it

**Online:** the published site is [higamer312.github.io/Accentio](https://higamer312.github.io/Accentio/). The [document library](https://higamer312.github.io/Accentio/library/) on the same site has every research file, plan and profile as a web page.

You need [Node.js](https://nodejs.org) 22 or later.

```
npm install
npm run dev
```

Open the address it prints. One session takes 12 or 16 minutes: listen, say it, stress it, use it, redo. The listener check on the same page measures how much another person understands.

**Your data stays in your browser.** There is no account, server or tracking. Recordings leave your device only when you share them yourself. Use "Save a copy" on the Progress page to keep a backup.

To run the checks: `npm test`, `npm run typecheck` and `npm run e2e` (first time: `npx playwright install chromium`). `npm run build` builds the practice app and then the document library (from `tools/site`) into `apps/web/dist`.

## Why Accentio

Most accent apps sell "accent removal". The evidence says that is the wrong goal:

- Training improves **comprehensibility** about twice as much as it changes **accentedness** (Saito, 2021: d = 0.61 vs d = 0.28).
- Adults rarely reach a native-like accent, and that is fine. Being clear and easy to listen to is the realistic and useful outcome.
- Accent bias is real, but changing an accent does not by itself remove bias. Being understood does help communication.

Accentio aims at **intelligibility and comprehensibility first**. It treats sounding clearer or more confident as a second, slower goal. It also covers the small habits that shape how we sound: pitch variation, loudness, pace, fillers, voice warm-up and presentation.

## What Accentio plans to do

1. **Daily practice session (10–15 minutes).** Short, spaced sessions with immediate feedback: listening tests with many voices (HVPT), a speaking drill, and a short unscripted talk.
2. **A plan from your voice.** Record a few samples. Accentio estimates which sounds, stress patterns and habits cost you the most clarity, and builds a personal priority list. This is prioritisation, not diagnosis.
3. **An active AI speech coach.** The coach tells you exactly what to repeat, checks your attempt, explains the result in plain words, and picks the next drill. It runs on the AI you already have: Claude, ChatGPT, Antigravity, OpenCode, OpenRouter, an API key, or a local model.
4. **Habits and progress.** If-then practice cues, forgiving streaks, weekly recordings, and re-tests at 4, 8 and 12 weeks.

## Non-goals and safety

- Accentio is **not a medical device** and does not diagnose or treat speech disorders (stuttering, dysarthria, apraxia, voice disorders). A speech-language pathologist does that.
- Accentio does not promise a native accent. It promises measurable, honest progress in clarity.
- Accentio does not treat a local accent or a second-language accent as a defect.
- Hoarseness that does not clear within 3–4 weeks, trouble breathing or swallowing, coughing blood, a neck lump, or sudden slurred speech: see a clinician, urgently for the last signs. See [voice red flags](docs/research/02-voice-and-speech-therapy.md).

## The takeaway in 30 seconds

| Question | Short answer | Read |
|---|---|---|
| Does training work? | Yes for comprehensibility (d ≈ 0.6); small for accent (d ≈ 0.3). | [06](docs/research/06-evidence-pronunciation-training.md) |
| How long and how often? | 10–15 min/day, 5–6 days a week, 4–6 week blocks; spaced beats crammed. The best daily minutes are unknown. | [06](docs/research/06-evidence-pronunciation-training.md), [10](docs/research/10-practice-science-and-habits.md) |
| What should I practise? | Word and sentence stress, rhythm, high-impact consonants, vowel length, then your own first-language pattern. | [08](docs/research/08-comprehensibility-and-l1-features.md) |
| How should each task work? | Many voices, short items, immediate feedback, adaptive difficulty, then say it yourself. | [07](docs/research/07-hvpt-and-motor-learning.md) |
| Can an app score my speech? | Yes, to rank and coach (r ≈ 0.6–0.8 vs humans), not to diagnose. Score with audio, explain with the LLM. | [11](docs/research/11-assessment-ai-feasibility.md) |
| Can it use my Claude/ChatGPT plan? | Yes, through your own installed CLI or an API key. Rules apply. | [12](docs/research/12-ai-backends-byok.md), [05](docs/research/05-ai-providers-and-landscape.md) |
| Why does my voice sound deeper some days? | Mostly morning voice after sleep, hydration, vocal load and reflux; not posture or caffeine. | [09](docs/research/09-voice-pitch-and-presence.md) |

## Find your way around

| Path | What it holds |
|---|---|
| [Executive summary](docs/research/00-executive-summary.md) | The takeaway in one page |
| [Evidence synthesis](docs/synthesis.md) | Graded conclusions (A–D) |
| [Draft daily training plan](docs/training-plan.md) | 12 minutes a day for 8 weeks; works without an app |
| [Profile: Telugu-influenced Indian English](docs/profiles/telugu-influenced-indian-english.md) | The first accent profile |
| [Profile: Spanish-influenced English](docs/profiles/spanish-influenced-english.md) | The second accent profile |
| [Indian English and the Indian diaspora](docs/research/17-indian-english-and-diaspora.md) | Features, diaspora studies, training outcomes, multi-part improvement menu |
| [Plans from voice samples](docs/voice-sample-plans.md) | What a recording can and cannot tell you |
| [Research base](docs/research/README.md) | All research files, evidence grades, citation checks |
| [Product blueprint](docs/research/13-synthesis-accentio-blueprint.md) | Daily session, 6-week plan, habits, architecture |
| [Glossary](docs/research/14-glossary.md) | Technical terms in plain words |
| [Resources](docs/research/15-resources.md) | Datasets, tools, papers, apps, licences |
| [Dead ends and gaps](docs/research/16-dead-ends-and-gaps.md) | Failed searches, myths, contradictions, unverified items |
| [ROADMAP.md](ROADMAP.md) | Phases and open questions |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to help |
| [Decisions log](docs/decisions.md) | Decisions made and open |

## For AI assistants

This repository is built to be read by AI agents as well as by people.

- [AGENTS.md](AGENTS.md) — start here: rules, repo map, non-negotiables. Claude Code reads [CLAUDE.md](CLAUDE.md), which imports it. [llms.txt](llms.txt) is a short index.
- [docs/AI_GUIDE.md](docs/AI_GUIDE.md) — reading paths by task, key numbers, the coach contract, maintenance playbook.
- [docs/research/key-facts.json](docs/research/key-facts.json) — headline numbers in JSON.

## Using your own AI (planned)

Based on provider terms read on 28 December 2026. Details: [12](docs/research/12-ai-backends-byok.md), [05](docs/research/05-ai-providers-and-landscape.md).

| You have | Planned route |
|---|---|
| Claude subscription | Accentio plugs into your own Claude Code (through a Skill or MCP server). Apps may not offer Claude login or use plan credentials. |
| ChatGPT plan | Accentio plugs into Codex, or you sign in with ChatGPT through OpenAI's official flow for open-source apps that run on your device. |
| Antigravity CLI | Accentio plugs into the unmodified tool. |
| OpenCode | Accentio plugs into it, with whichever provider you set up there. |
| OpenRouter, an API key, or a local model | Accentio calls it directly. |

## Repository layout

```
README.md  AGENTS.md  CLAUDE.md  llms.txt  ROADMAP.md  CONTRIBUTING.md  LICENSE
apps/web/            the practice website (React, Vite)
packages/core/       session, listening and scoring rules, with tests
packages/content/    word pairs, sentences, prompts, listening clips
tools/voices/        makes the listening clips
tools/site/          builds the document library for GitHub Pages
docs/
  README.md  AI_GUIDE.md  decisions.md  synthesis.md  training-plan.md  voice-sample-plans.md
  profiles/  telugu-influenced-indian-english.md  spanish-influenced-english.md
  research/  00 executive summary, 01–17 research files, citation-checks.md,
             key-facts.json, references.bib
.github/  issue form, tests, publishing
```

## Sources and licence

Every claim links to a paper or an official document. Full citations are in [references.bib](docs/research/references.bib). How far key sources were checked is in [citation-checks.md](docs/research/citation-checks.md).

Repository licence: [MIT](LICENSE). Data and voices: [DATA_LICENSES.md](DATA_LICENSES.md). The licence for content (word lists, passages, audio) is still open; see [decisions](docs/decisions.md) (D4, D16).
