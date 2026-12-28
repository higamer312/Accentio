# Accentio

Accentio is an open-source speech practice coach in the making. The goal is to help people become easier to understand, and more confident in how they sound, through short daily exercises that are backed by research.

**Status: research phase.** There is no app to install yet. This repository currently holds the evidence that the app will be built on.

## What it aims to do

- Give you a short set of speaking exercises each day, tell you what to repeat, and track how it goes.
- Put clarity first. You choose whether to change your accent, and how far.
- Tie every exercise to a source, and say how strong the evidence is.
- Run on the AI you already have: a Claude, ChatGPT, Antigravity or OpenCode setup where the provider allows it, or an OpenRouter or OpenAI-compatible API key.

## What it is not

- It does not treat an accent as a disorder. An accent is a normal feature of speech.
- It is not medical care and does not replace a speech-language pathologist. See a doctor about hoarseness that lasts more than three weeks, or straight away if you have trouble breathing or swallowing, cough up blood, or have a lump in your neck.

## Find your way around

| Path | What it holds |
|---|---|
| [What the evidence says](docs/synthesis.md) | What makes accents easy to understand, how to train it, small fixes, and why voices get deeper |
| [Draft daily training plan](docs/training-plan.md) | 12 minutes a day for eight weeks, usable without an app |
| [Profile: Telugu-influenced Indian English](docs/profiles/telugu-influenced-indian-english.md) | The first accent profile, including whether adults can change the accent of their first language |
| [Plans from voice samples](docs/voice-sample-plans.md) | What a recording can and cannot tell you |
| [docs/research](docs/research/README.md) | The evidence base, by topic, and how evidence is graded |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to add a study, correct a claim or suggest an exercise |

## Using your own AI

This is the planned support, based on provider terms read on 28 December 2026. Details and sources are in the [provider research](docs/research/05-ai-providers-and-landscape.md).

| You have | Planned route |
|---|---|
| Claude subscription | Accentio plugs into your own Claude Code. Apps may not offer Claude login or use plan credentials |
| ChatGPT plan | Accentio plugs into Codex, or you sign in with ChatGPT, which OpenAI offers in preview for open-source apps that run on your device |
| Antigravity CLI | Accentio plugs into the unmodified tool |
| OpenCode | Accentio plugs into it, with whichever provider you set up there |
| OpenRouter, OpenAI-compatible or Claude API key, or a local model | Accentio calls it directly |

## Roadmap

1. **Research:** gather and check the evidence. *(first version done)*
2. **Training plan:** try the draft daily plan without an app and correct it. *(next)*
3. **Prototype:** recording, feedback and reminders, on top of a user's own AI.
4. **Pilot:** measure whether listeners really understand people better after training.
