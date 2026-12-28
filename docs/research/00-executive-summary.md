# 00 — Executive summary: the takeaway

**Status:** first research pass complete, 28 December 2026. A first practice website is in `apps/web`.

**In one sentence:** Accentio should help adults become easier to understand and more confident in their own voice, through a 10–15 minute daily session, a plan built from their own voice samples, and an AI coach that tells them exactly what to repeat.

## Ten things to remember

1. **Train to be understood, not to erase an accent.** Training improves comprehensibility about twice as much as accentedness (d = 0.61 vs 0.28; Saito 2021). "Accent removal" is not supported by the evidence. The frame is **accent addition**. ([06](06-evidence-pronunciation-training.md))
2. **Training works, with medium effects.** Between-group d ≈ 0.68–0.80 (Saito & Plonsky 2019; Lee et al. 2015). Gains are clearest for what was drilled and for careful speech. Unscripted speech needs its own practice. ([06](06-evidence-pronunciation-training.md))
3. **Priority order: stress, rhythm, high-impact sounds, fluency.** Word stress and sentence stress first. Then the consonant contrasts that separate many words in the learner's first language. Then vowel length in stressed syllables, word endings and clusters. Low-impact polish (like "th") last, or never. ([08](08-comprehensibility-and-l1-features.md))
4. **The engine is multi-voice listening training (HVPT).** Short identification trials, 20–30 voices, new words each time, immediate right/wrong feedback, difficulty kept around 75–85% correct. Perception g = 0.67 vs control; speaking +10.5% on trained items. Gains level off after about 400 minutes. ([07](07-hvpt-and-motor-learning.md))
5. **Add speaking and free talk to every session.** Explicit correction works best (g = 0.86 vs 0.50 for indirect hints). In one trial, only the prosody-trained group improved unscripted stories. Listening alone does not transfer enough. ([06](06-evidence-pronunciation-training.md), [07](07-hvpt-and-motor-learning.md), [10](10-practice-science-and-habits.md))
6. **Short, spaced sessions beat cramming.** Six 10-minute sessions over days beat one massed hour, and held a week later (Saito & Chen 2026). Use 4–6 week blocks; re-test at 4, 8 and 12 weeks. The best minutes per day are unknown; 10–15 minutes is a design choice. ([06](06-evidence-pronunciation-training.md), [10](10-practice-science-and-habits.md))
7. **Habits take about two months, not 21 days.** Median 66 days (range 18–254). If-then plans help (d = 0.65). A missed day is fine. Reminders help repetition but can slow habit building, so fade them. ([10](10-practice-science-and-habits.md))
8. **Presence is measurable and trainable.** Pitch variation (r = 0.64) and 80% pitch range (r = 0.69) tracked charisma ratings in one small study of 12 speakers. Also loudness variation on key words, a steady pace, shorter fillers (each +400 ms went with about 1 point less out of 10), and pauses at clause boundaries. ([09](09-voice-pitch-and-presence.md))
9. **"Why is my voice deeper today?"** Mostly morning voice after sleep, low water (about +23% effort to start voicing), heavy voice use the day before, or reflux. Not posture. Not caffeine. ([09](09-voice-pitch-and-presence.md))
10. **A plan from voice samples is realistic as prioritisation, not diagnosis.** Measure prosody and fluency first. Add phoneme errors with a free local pipeline (r ≈ 0.4–0.6 per sound, 0.6–0.75 per sentence). Never let an LLM listen and score on its own. Never show speech-recognition word error rate as a pronunciation score. ([11](11-assessment-ai-feasibility.md), [04](04-speech-technology.md))

## What the AI coach must do

- One adapter, four routes: API keys (Anthropic, OpenAI, Gemini), OpenRouter, a CLI bridge (`claude -p`, `codex exec --json`, `opencode run`, `agy -p`), and any OpenAI-compatible base URL.
- Never collect or copy subscription tokens. Never offer "Sign in with Claude/Google" buttons.
- Scores come from the audio pipeline. The LLM explains and picks drills. It never invents a score.
- Every coach reply ends with one concrete thing to repeat.
- The daily session works fully without an LLM.
- The terms for launching a user's own `claude -p` from our app are unclear. Ask Anthropic first. ([12](12-ai-backends-byok.md), [05](05-ai-providers-and-landscape.md))

## What we will not claim

- No "accent removal", no "native accent" promise, no single "accent score", no "desirability score".
- No diagnosis or therapy. Hoarseness that does not clear within 3–4 weeks needs a doctor.
- No promise that a changed accent stops bias.
- No claim from an abstract-only, secondary or unverified source without a visible label.
- More in [16 — Dead ends and gaps](16-dead-ends-and-gaps.md).

## Profiles and the Indian English review

- Accent profiles: [Telugu-influenced Indian English](../profiles/telugu-influenced-indian-english.md) and [Spanish-influenced English](../profiles/spanish-influenced-english.md).
- Indian English across first languages, the Indian diaspora, training outcomes and "happiness with voice" (satisfaction with a chosen adaptation): [17 — Indian-influenced English and the Indian diaspora](17-indian-english-and-diaspora.md).

## Biggest unknowns

- The best minutes per day: no trial randomises it.
- Transfer to real conversation over months.
- Accuracy of free scoring tools across many accents.
- No large independent trial of a consumer pronunciation app with blinded listeners.
- Native speakers with regional accents, and languages other than English, are barely studied.
- See [ROADMAP.md](../../ROADMAP.md) and [13, section 9](13-synthesis-accentio-blueprint.md).
