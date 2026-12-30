# Accentio knowledge base

This folder holds what we know about accent, speech, voice, practice and AI. The practice website built from it is in `apps/web`. Everything here is written so that a person can read it and an AI assistant can use it as context.

**Read it online:** every Markdown file in this folder is also a web page in the [Accentio Library](https://higamer312.github.io/Accentio/library/). The Publish workflow rebuilds it on each push to `main`.

## Reading paths

| If you want to… | Read in this order |
|---|---|
| Get the answer in one page | [Executive summary](research/00-executive-summary.md) → [README](../README.md) |
| Understand the graded conclusions | [Evidence synthesis](synthesis.md) |
| Start practising today | [Draft training plan](training-plan.md) |
| Practise with a profile for your accent | [Telugu-influenced Indian English](profiles/telugu-influenced-indian-english.md) · [Spanish-influenced English](profiles/spanish-influenced-english.md) → [Draft training plan](training-plan.md) |
| Understand Indian English and the Indian diaspora | [Indian-influenced English and the diaspora](research/17-indian-english-and-diaspora.md) → [Telugu profile](profiles/telugu-influenced-indian-english.md) |
| Know what a recording can and cannot tell us | [Voice-sample plans](voice-sample-plans.md) → [Speech technology](research/04-speech-technology.md) |
| Plan the product or build the MVP | [Blueprint](research/13-synthesis-accentio-blueprint.md) → [ROADMAP](../ROADMAP.md) → [Decisions](decisions.md) |
| Connect an AI provider | [AI backends](research/12-ai-backends-byok.md) → [AI providers and landscape](research/05-ai-providers-and-landscape.md) |
| Work with an AI agent (Claude, Codex, OpenCode, Antigravity) | [AGENTS.md](../AGENTS.md) → [AI guide](AI_GUIDE.md) → [key facts](research/key-facts.json) |
| Check a fact or a myth | [Dead ends and gaps](research/16-dead-ends-and-gaps.md) → [Citation checks](research/citation-checks.md) → [Glossary](research/14-glossary.md) |
| Find a tool, dataset, paper or licence | [Resources](research/15-resources.md) |

## Map of `docs/`

| Path | What it holds |
|---|---|
| [research/README.md](research/README.md) | Index of all research files, evidence grades, editing rules |
| [research/00-executive-summary.md](research/00-executive-summary.md) | The takeaway in one page |
| [research/01-accent-intelligibility.md](research/01-accent-intelligibility.md) – [05](research/05-ai-providers-and-landscape.md) | Topic evidence tables with study-level links |
| [research/06-evidence-pronunciation-training.md](research/06-evidence-pronunciation-training.md) – [13-synthesis-accentio-blueprint.md](research/13-synthesis-accentio-blueprint.md) | Focused guides and the product blueprint |
| [research/14-glossary.md](research/14-glossary.md) | Plain definitions of technical terms |
| [research/15-resources.md](research/15-resources.md) | Datasets, tools, APIs, apps, papers, docs, licences |
| [research/16-dead-ends-and-gaps.md](research/16-dead-ends-and-gaps.md) | Failed searches, myths, contradictions, unverified items |
| [research/17-indian-english-and-diaspora.md](research/17-indian-english-and-diaspora.md) | Indian English, diaspora studies, training outcomes, satisfaction with a chosen voice change |
| [research/citation-checks.md](research/citation-checks.md) | How far key sources were checked |
| [research/key-facts.json](research/key-facts.json) | Headline numbers in machine-readable JSON |
| [research/references.bib](research/references.bib) | BibTeX entries |
| [synthesis.md](synthesis.md) | Graded conclusions from the topic tables (A–D grades) |
| [measurements.md](measurements.md) | How the app measures pace, pauses and pitch range, and how accurate it is |
| [training-plan.md](training-plan.md) | 8-week, 12-minute daily plan that works without an app |
| [voice-sample-plans.md](voice-sample-plans.md) | What a plan from voice samples can and cannot do |
| [profiles/telugu-influenced-indian-english.md](profiles/telugu-influenced-indian-english.md) | Accent profile: Telugu-influenced Indian English |
| [profiles/spanish-influenced-english.md](profiles/spanish-influenced-english.md) | Accent profile: Spanish-influenced English |
| [App design](superpowers/specs/2026-12-28-accentio-app-design.md) and [phase 1 plan](superpowers/plans/2026-12-28-practice-website.md) | Proposed, not yet approved |
| [AI_GUIDE.md](AI_GUIDE.md) | Detailed onboarding and working rules for AI assistants |
| [decisions.md](decisions.md) | Decisions made and decisions still open |

## How to read effect sizes

- **d** or **g** is an effect size. 0.2 is small, 0.5 is medium, 0.8 is large.
- **r** is a correlation. 0 is none, 1 is perfect.
- **k** is the number of studies in a subgroup. **N** is the number of people.
- **CI** is a confidence interval. If it includes 0, the result is uncertain.

More terms: [Glossary](research/14-glossary.md).

## Evidence labels in this repo

There are three label systems. They are explained in full in [research/README.md](research/README.md#evidence-grades):

1. **A–D grades** in [synthesis.md](synthesis.md), [training-plan.md](training-plan.md) and the summary tables in files 01–05.
2. **Word labels** in the source tables: *Strong*, *Moderate*, *Weak*.
3. **Labels in guides 06–13:** *Strong*, *Moderate*, *Early*, *Design choice*, *Not verified*.

Keep the label that a file uses when you quote it. Do not merge labels across files without saying so. **Design choice** means "not proven, but consistent with the evidence".

## Status and warnings

- Research and first practice website, as of 28 December 2026. The website is in `apps/web`. It has an optional [AI coach](coach.md) since 30 December 2026. There is no automatic speech score yet.
- Many claims rest on abstracts or secondary sources. They are marked `[abs]` or `[2nd]`. Check the full text before putting a number in product text.
- AI provider terms, prices and tool licences change. Re-check before coding or publishing.
- This is not medical advice. See the red flags in [synthesis.md](synthesis.md#why-a-voice-sometimes-gets-deeper) and [research/02-voice-and-speech-therapy.md](research/02-voice-and-speech-therapy.md).
