# AI guide: how to work with this repository

**Audience:** AI assistants (Claude, ChatGPT, Codex, Gemini/Antigravity, OpenCode, OpenRouter models, local models) and the people who prompt them.

Read [AGENTS.md](../AGENTS.md) first. It holds the non-negotiables. This file gives the longer briefing, reading paths, a key-number cheat sheet, and the playbook for changing the knowledge base.

## 1. The 60-second briefing

- **What:** Accentio is an open-source, science-backed speech trainer for adults who want to be easier to understand and more confident in their own voice.
- **Status:** first version of the practice website (28 December 2026), in `apps/web`. It is published at <https://higamer312.github.io/Accentio/>, with the document library at <https://higamer312.github.io/Accentio/library/>. Do not start a new phase unless the user asks.
- **Goal frame:** comprehensibility and confidence first. **Accent addition, not accent removal.** Never promise a native accent.
- **Three layers:** **Clarity** (core: stress, rhythm, high-impact sounds, fluency), **Presence** (pitch variation, loudness variation, pace, fillers, pausing), **Voice** (warm-up, pitch floor, resonance, hydration, sleep).
- **Training engine:** a 10–15 minute daily session: multi-voice listening training (HVPT) → speaking drill with explicit feedback → short unscripted talk. Spaced practice over 4–6 week blocks.
- **Plan from voice samples:** realistic for prioritisation, not diagnosis. Prosody and fluency first; phoneme scoring second (free local pipeline); human listeners for the real test.
- **AI coach:** one adapter, four routes (API keys, OpenRouter, CLI bridge, OpenAI-compatible URL). Scores come from audio analysis; the LLM only explains and picks drills. Every reply ends with one concrete thing to repeat. The session works without an LLM.
- **Where the value is:** honest evidence labels, intelligibility-first targets, accent kept, privacy, and use of the AI the user already pays for.

## 2. Reading paths by task

| Task | Read in this order |
|---|---|
| Explain Accentio to a user or reviewer | [00-executive-summary](research/00-executive-summary.md) → [README](../README.md) → [synthesis](synthesis.md) |
| Answer "what works for accents?" | [synthesis](synthesis.md) → [06-evidence](research/06-evidence-pronunciation-training.md) → [08-L1 features](research/08-comprehensibility-and-l1-features.md) |
| Design or critique the daily session | [13-blueprint](research/13-synthesis-accentio-blueprint.md) → [07-HVPT](research/07-hvpt-and-motor-learning.md) → [training-plan](training-plan.md) |
| Choose what a learner should practise | [08-L1 features](research/08-comprehensibility-and-l1-features.md) → [01-evidence tables](research/01-accent-intelligibility.md) → [synthesis](synthesis.md) |
| Write an accent profile | [Telugu profile](profiles/telugu-influenced-indian-english.md), [Spanish profile](profiles/spanish-influenced-english.md) → [17 Indian English](research/17-indian-english-and-diaspora.md) → [08](research/08-comprehensibility-and-l1-features.md) → [16 gaps](research/16-dead-ends-and-gaps.md) |
| Plan for Indian English or diaspora speakers | [17 Indian English and diaspora](research/17-indian-english-and-diaspora.md) → [Telugu profile](profiles/telugu-influenced-indian-english.md) → [08](research/08-comprehensibility-and-l1-features.md) |
| Design speech scoring / MVP pipeline | [11-assessment](research/11-assessment-ai-feasibility.md) → [04-speech technology](research/04-speech-technology.md) → [voice-sample-plans](voice-sample-plans.md) |
| Add or review an AI provider route | [12-ai backends](research/12-ai-backends-byok.md) → [05-providers](research/05-ai-providers-and-landscape.md) → [decisions](decisions.md) |
| Design habits, reminders, progress | [10-practice science](research/10-practice-science-and-habits.md) → [03-presentation and habits](research/03-presentation-and-habits.md) |
| Design presentation / presence features | [09-voice and presence](research/09-voice-pitch-and-presence.md) → [03](research/03-presentation-and-habits.md) |
| Check a myth or a gap before repeating it | [16-dead-ends-and-gaps](research/16-dead-ends-and-gaps.md) |
| Check how much to trust a source | [citation-checks](research/citation-checks.md) → the source file's read labels |
| Pick a dataset, tool or licence | [15-resources](research/15-resources.md) → [05-providers §7–8](research/05-ai-providers-and-landscape.md) |
| Update the repo safely | [research/README rules](research/README.md#rules-for-editing-research-files) → section 9 below |

## 3. Key numbers cheat sheet

Full set, with JSON: [key-facts.json](research/key-facts.json). If this table and a research file disagree, the research file wins.

| Topic | Number | Source |
|---|---|---|
| Pronunciation instruction vs control | d = 0.68 [0.49, 0.86]; d = 0.80 in an earlier meta-analysis | Saito & Plonsky 2019; Lee et al. 2015 |
| Comprehensibility vs accentedness | d = 0.61 vs 0.28 | Saito 2021 |
| HVPT perception | g = 0.92 pre–post; g = 0.67 vs control; gain plateau around 400 min | Uchihara et al. 2025 |
| HVPT to speaking | g = 0.49 within, 0.66 between; +10.5% trained, +4.5% untrained | Uchihara et al. 2024 |
| Spaced vs massed | massed 0.55, expanding 1.00, equal 1.14; at 7 days massed 0.26 | Saito & Chen 2026 |
| ASR feedback | g = 0.69; explicit 0.86 vs indirect 0.50; 1–4 weeks 0.07, 5–8 weeks 1.01 | Ngo et al. 2024 |
| High functional load errors | r ≈ −0.56 to −0.62 with comprehensibility | Suzukida & Saito 2021 |
| Pitch variation and charisma | F0 SD r = 0.64; 80% pitch range r = 0.69; only 12 speakers, exploratory | Niebuhr 2018 |
| Fillers | +400 ms each ≈ −1 point out of 10 (correlation, r = −0.31) | Niebuhr 2019 |
| Habit formation | median 66 days (18–254) | Lally et al. 2010 |
| If-then plans / monitoring | d = 0.65 / d = 0.40 | Gollwitzer & Sheeran 2006; Harkin et al. 2016 |
| Morning voice | women −15.9 Hz after sleep in one study (conflicting small studies) | file 09; file 16 |
| Scoring accuracy (GOPT) | sound .61, word .55, sentence .74, word stress .29 | Gong et al. 2022 |
| General LLM as scorer | sound-level r ≈ 0.21–0.25; 39.6% coherent but wrong | Wang et al. 2025; Wang & Sun 2026 |
| Speech recognition bias | WER 10–15% higher for non-native speech; never show as a score | file 11 |

## 4. Rules for anything you write for Accentio

1. **Cite or say "no evidence".** No invented studies, DOIs, statistics or quotes.
2. **Keep labels.** `[abs]` = abstract only; `[2nd]` = secondary source; `Design choice` = not proven; `Not verified` = unconfirmed. Copy them along with the claim. Never turn an abstract into "research shows".
3. **Plain English.** Short sentences, active voice, one idea per sentence. Define technical words on first use, or link the [glossary](research/14-glossary.md).
4. **Respect.** Say "learner" or "user", not "patient". Describe accents as differences, not faults. No "bad accent", "broken English", "accent removal".
5. **No promises.** No native accent, no guaranteed job or social success, no "this will stop bias". Bias is real, and changing an accent does not remove it.
6. **No medical claims.** No diagnosis, no therapy, no cures. Use "practice" and "coaching".
7. **Privacy.** Do not ask for or log recordings, keys or personal data in examples.
8. **When the evidence is uncertain, say so.** "The evidence is mixed" is a valid and useful answer.

## 5. The AI coach contract (proposed; refine before coding)

The LLM never creates scores. It receives: the learner profile (first language, goal, target listeners, targets), the computed scores and flagged errors, and the allowed drill list from a fixed, sourced catalogue.

It returns validated JSON like this:

```json
{
  "message": "Your V sounded like B in 6 of 10 words. Round your lips for W; touch your top teeth to your lower lip for V.",
  "repeat": "Say: 'We have very wet vests' three times, slowly.",
  "drills": [
    {"type": "listen", "target": "v-w", "trials": 20},
    {"type": "speak", "target": "v-w", "items": ["vest", "west", "vine", "wine"], "feedback": "summary"}
  ],
  "next_target": "v-w"
}
```

Rules:

- Always end with **one concrete thing to repeat**.
- Use the computed numbers only; never invent them.
- Never diagnose; never promise a native accent; never say an accent is wrong.
- Short reply. One or two priorities. No lists of ten corrections.
- If the user describes red-flag symptoms (hoarseness over 3–4 weeks, trouble breathing or swallowing, coughing blood, neck lump, sudden slurred speech), stop coaching and advise a clinician, urgent for the last signs.
- If a provider fails or no model is configured, the session still works without AI.
- Say which plan or key pays for the call ("Uses your Claude plan through your local Claude Code" / "Billed to your API key" / "Free OpenRouter model").

## 6. How evidence is labelled in this repo

There are three systems, kept on purpose so that we do not silently upgrade old work:

| Where | Labels | Meaning |
|---|---|---|
| [synthesis](synthesis.md), [training plan](training-plan.md), summary tables in files 01–05 | **A–D** | A strongest (meta-analysis or consistent controlled trials) → D expert opinion or mechanism only |
| Tables in files 01–05 | **Strong / Moderate / Weak** | Meta-analysis or repeated finding / controlled study or several consistent small studies / single small or uncontrolled study |
| Guides 06–13 | **Strong / Moderate / Early / Design choice / Not verified** | Several meta-analyses agree / some controlled evidence / one or a few small studies / fits the evidence but untested / not confirmed |

Read-depth labels (files 01–05, and `[abs]`/`[2nd]` in review 17): `[full]` page text opened (sometimes truncated); `[abs]` abstract only; `[2nd]` seen only via another source.

Rule: **quote the label with the claim.** If you combine sources with different labels, say so and use the weaker one.

## 7. What we already tried that did not work

Before you propose a search or a feature, read [16-dead-ends-and-gaps](research/16-dead-ends-and-gaps.md). In short:

- No large independent RCT of a consumer pronunciation app; no trial randomising minutes per day; no trial of an AI chat coach for accents (brief search).
- Myths we reject: accent removal, AI accent conversion, "neutral accent", 7-38-55, power poses, 21-day habits, "fillers always hurt", "slower is always clearer", "reminders build habits", "caffeine dries the voice", "posture changes voice range".
- Traps: ASR word error rate as a score, LLM-as-judge, one-clip diagnosis, L1 guessing from small models, self-rating alone, benchmark bias (Mandarin, read speech).

## 8. Known conflicts and open decisions

See [decisions.md](decisions.md) and [16 §4](research/16-dead-ends-and-gaps.md#4-contradictions-between-sources-unresolved). The main ones:

- **Launching `claude -p` from our app:** terms unclear; ask Anthropic. Prefer Skill/MCP for subscriptions until confirmed.
- **Architecture order:** Skill + MCP server first (05) vs provider adapter first (12). They are complementary. Unresolved.
- **Licence:** MIT is in `LICENSE`; 05 §8 recommends Apache-2.0 for the patent grant. Unresolved; keep MIT for now.
- **Morning voice:** small studies disagree. Compare a person only with their own recordings.
- **Consonants vs vowels first:** train consonants first; confirm vowels from the learner's recording.
- **Feedback frequency:** evidence is mixed; start frequent, fade to summary feedback.

## 9. Maintenance playbook

**Add a study**

1. Put the citation in the matching file in `docs/research/` (01–05 for broad evidence, 06–13 for focused guides).
2. Include: participants, what was measured, result with size, main limit, read depth (`[full]`/`[abs]`/`[2nd]`).
3. Add it to [references.bib](research/references.bib). If it supports a main conclusion, add a row to [citation-checks.md](research/citation-checks.md).
4. If it changes a headline number, update [00-executive-summary.md](research/00-executive-summary.md) and [key-facts.json](research/key-facts.json).

**Add a dead end or a myth**

Add a row to [16-dead-ends-and-gaps.md](research/16-dead-ends-and-gaps.md). Never delete old rows.

**Add an accent profile**

Copy the structure of [the Telugu profile](profiles/telugu-influenced-indian-english.md) or [the Spanish profile](profiles/spanish-influenced-english.md): cautions, can adults change it, what to check first (with grades), a track choice, exercises, an 8-week table, fair testing, sources. Say clearly when evidence is thin and which group the studies tested.

**Update an AI provider page**

Check the official docs and terms, write the date of the check, and update both [12](research/12-ai-backends-byok.md) and [05](research/05-ai-providers-and-landscape.md) if both mention it. Keep the hard rules in [AGENTS.md](../AGENTS.md) intact.

**Add a resource**

Add it to [15-resources.md](research/15-resources.md) with what it is, its licence, and the link. Mark anything not evaluated as "not checked".

**Rename or move a file**

Search the repo for links to the old path and heading anchor; update them all. Check that every relative link resolves.

**Before you commit**

- Relative Markdown links resolve (including `#anchors` where practical).
- `docs/research/key-facts.json` parses as JSON.
- No `.wav`, `.mp3`, `.pdf`, keys or `.env` files are staged.
- Evidence labels are unchanged or strengthened only with new sources.
- Commit message: short imperative subject, one topic.

## 10. Quick file map

| Path | One line |
|---|---|
| [AGENTS.md](../AGENTS.md) | Rules for AI agents |
| [CLAUDE.md](../CLAUDE.md) | Claude Code entry (imports AGENTS.md) |
| [llms.txt](../llms.txt) | Short LLM index |
| [README.md](../README.md) | Project overview |
| [ROADMAP.md](../ROADMAP.md) | Phases, open questions |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | How people can help |
| [decisions.md](decisions.md) | Decision log |
| [research/00](research/00-executive-summary.md) | One-page takeaway |
| [research/01–05](research/README.md) | Topic evidence tables |
| [research/06–13](research/13-synthesis-accentio-blueprint.md) | Focused guides and blueprint |
| [research/14](research/14-glossary.md) | Glossary |
| [research/15](research/15-resources.md) | Resources |
| [research/16](research/16-dead-ends-and-gaps.md) | Dead ends and gaps |
| [research/17](research/17-indian-english-and-diaspora.md) | Indian English, diaspora, training outcomes, "happiness with voice" |
| [research/key-facts.json](research/key-facts.json) | Machine-readable facts |
| [synthesis.md](synthesis.md) | Graded conclusions |
| [training-plan.md](training-plan.md) | 8-week plan |
| [voice-sample-plans.md](voice-sample-plans.md) | Voice-sample plans |
| [profiles/](profiles/spanish-influenced-english.md) | Accent profiles (Telugu-influenced Indian English; Spanish-influenced English) |
