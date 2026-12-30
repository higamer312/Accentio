# Accentio app: design

**Status: proposed, 28 December 2026. Waiting for approval. No code until then.**

This follows the published method of the [Superpowers](https://github.com/obra/superpowers) skills (compare approaches, write the design, get approval, then write an implementation plan). The plugin itself was not installed when this was written. The first plan is [phase 1: practice website](../plans/2026-12-28-practice-website.md).

## Why build it

Adults who want to be easier to understand need three things that rarely come together: training the ear on many voices, specific corrections, and proof from real listeners. Accentio puts them in one short daily session, keeps the person's accent theirs, and runs on the AI they already have.

## Goals

1. A person can finish a daily session on a phone or computer with no account, no key and no AI.
2. Every exercise links to its evidence and grade.
3. Progress is judged by a listener writing down new sentences, not by an app score.
4. AI coaching works through Claude, ChatGPT, Antigravity, OpenCode, OpenRouter, or any OpenAI-compatible key.
5. Recordings stay on the device unless the person shares one.

**Not now:** accounts, a server, payments, a single accent score, a desirability score, diagnosis, languages other than English.

## Three ways to start

| | A. Practice website first | B. Skill and MCP server first | C. Desktop app with Python scoring first |
|---|---|---|---|
| What you get first | A daily session you can use on a phone | A coach inside Claude Code, Codex, OpenCode or `agy` | Automatic flags on your sounds |
| Good | Works without AI. Easy to share. Tests the training itself | Uses existing subscriptions at once | Closest to an "AI hears my mistakes" app |
| Bad | Coaching comes later | Needs a terminal, so it is awkward for daily listening drills and phones | Hard to install. Rests on scoring that has not been tested on this accent |
| Verdict | **Recommended** | Phase 3 | Phase 4, only if it passes a test |

This changes the order in [research file 05](../../research/05-ai-providers-and-landscape.md), which put the Skill and MCP server first. The listening drill has the strongest evidence, and it needs a screen, sound and quick taps, not a chat model.

## Phases

Each phase works by itself, gets its own plan, and has a gate before the next.

| Phase | What it adds | Gate to move on |
|---|---|---|
| **1. Practice website** | Listening trainer, guided speaking, recorder, listener check, progress | Someone uses it for 10 sessions in two weeks, and the made-up voices pass a human ear check |
| **2. Measurements** | Pace, pauses and pitch range on the device. The learner counts fillers by ear ([why](../../measurements.md)). The transcript moves to phase 3 | Two recordings from the same day differ less than the changes we want to show |
| **3. AI coach** | Skill and MCP server for the four tools. Then keys, OpenRouter and local models in the website | The coach never states a number it was not given, in a fixed set of test conversations |
| **4. Sound flags** | A local model suggests sounds to work on. The learner confirms each one | At least 66% of flags match what human listeners marked, with speakers of the target accent |
| **5. Open release** | More accent profiles, contributor guide for exercises, packaged install | Someone who did not build it completes a week unaided |

Why 66% in phase 4: in [one small study](https://hdl.handle.net/10125/73582), learners improved with feedback that was 66% accurate and did not at 33%. It is a floor, not a target.

## How a session works

The 12-minute default is the one in the [training plan](../../training-plan.md). The longer option exists because 4 minutes of listening for 40 sessions is only about 160 minutes, and the studies averaged 294.

| Step | 12 min | 16 min | What happens |
|---|---|---|---|
| Listen | 4 | 8 | Hear "The word is *vest*". Tap *vest* or *west*. See the answer at once. After a miss, hear it again and tap the right one |
| Say it | 3 | 3 | Hear a model, record, compare, name one change |
| Stress it | 2 | 2 | Strong syllable, then key word in a sentence. Compare by ear, no score |
| Use it | 2 | 2 | One minute of free talk using today's target |
| Redo | 1 | 1 | Repeat the weakest sentence |

**Listening levels:** one voice at a time, then mixed voices, then phrases, then background noise. Move up at 85% or more over the last 20 answers, and down below 70%. **A contrast is learned** at 90% or more in two sessions in a row on voices never used in training. These cut-offs are design choices.

**Listener check, every four weeks:** record six new odd sentences, share the clips, type in what the listener wrote. The app counts the words they got right and stores a 1 to 9 ease rating separately.

## Architecture

```
packages/core      plain TypeScript: exercises, levels, session, listener score. No screen, no network
packages/content   word pairs, sentences, sources and grades, voice clips
apps/web           the website (installable, works offline). Data stays in the browser
apps/helper        phase 3: runs on your computer. Serves the same website locally,
                   keeps data in a folder, and gives MCP tools to your AI
skills/accentio    phase 3: the coaching method as SKILL.md
```

| Choice | Why |
|---|---|
| Static website | Free to host, nothing to run, and no server that could hold recordings |
| TypeScript everywhere | The same code runs in the website and the helper. No Python install |
| Data in the browser, with export and import | Private by default. Export guards against a browser clearing its storage |
| Helper as a separate program | A website cannot use a Claude or ChatGPT plan by itself. The official tool runs the AI, and Accentio only offers it tools |
| Permissive parts only | [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) and transformers.js (Apache-2.0), pitchy (MIT or 0BSD, to confirm), whisper models (MIT). No Praat or espeak-ng in what we ship |

## AI coach (phase 3)

| You have | Route |
|---|---|
| Claude plan | Skill and MCP server in your own Claude Code |
| ChatGPT plan | The same in Codex. "Sign in with ChatGPT" later, after a small prototype |
| Antigravity | The same in unmodified `agy` |
| OpenCode | The same |
| OpenRouter | Sign in from the website |
| Any API key or a local model | OpenAI-compatible address and key, kept on the device |

The coach receives numbers, the transcript and the list of allowed exercises. It returns a short message, one thing to repeat, and exercise ids. The app rejects any id that is not on the list and any number that was not sent. The helper offers four tools: read the profile, read recent results, start an exercise, save a plan.

## Voices for the listening trainer

This is the riskiest part of phase 1.

- Kokoro lists 28 English voices, and rates 15 of them C or better. Use those 15: 12 to train and 3 held back for tests. Studies used [about 6 voices on average](https://doi.org/10.1017/S0272263125100879).
- Its own notes say it is weak on very short text. So each word sits in a short sentence, never alone.
- A brief search found no good study of computer-made voices for this kind of training. Treat it as untested.
- **Ear check before use:** two people who hear the contrast easily label a random 60 clips per contrast. Drop any voice below 95%. If fewer than 8 voices survive, record real people instead, with written consent.

## If something goes wrong

| Problem | What the app does |
|---|---|
| Microphone refused | Listening still works. Speaking steps explain how to turn it on |
| Storage full | Keeps results, offers to delete old recordings, never deletes on its own |
| AI unavailable or wrong format | One retry, then the session goes on without it |
| Hoarse or in pain | A first-screen question. "Yes" skips speaking and shows the [warning signs](../../synthesis.md#why-a-voice-sometimes-gets-deeper) |

## Choices made here that you can change

| Choice | Default |
|---|---|
| First contrasts | V/W and L/R. The learner picks. Other pairs are added as data |
| First accent profile | The Telugu-influenced Indian English profile that already exists |
| Licence | Stay on MIT, as it is now. Word lists and clips under CC BY 4.0 |
| Look | Plain and quiet. No streak pressure. A missed day is shown as normal |
| Hosting | GitHub Pages |

## Left to the builder

Screen layout, component names, colours and animation, within the accessibility needs: works with a keyboard and a screen reader, and never relies on colour alone.
