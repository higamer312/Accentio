# Research base: index and how to read it

This folder is the evidence base for Accentio. It has three kinds of file:

- **Topic evidence tables (01–05):** broad tables of studies with links, strength labels and notes on how much of each source was read. They include 97 distinct DOIs; all were resolved on 28 December 2026.
- **Focused guides (06–13):** short answers, effect sizes, protocols and design rules built from the evidence.
- **Reference and review (14–17):** glossary, resources, dead ends and gaps, and the Indian English and diaspora review.

Start with the [executive summary](00-executive-summary.md) or the graded [evidence synthesis](../synthesis.md). If you are an AI agent, read [AGENTS.md](../../AGENTS.md) first, then [docs/AI_GUIDE.md](../AI_GUIDE.md).

## Files

| # | File | What it answers |
|---|---|---|
| 00 | [Executive summary](00-executive-summary.md) | The takeaway in one page |
| 01 | [Accent, intelligibility and training](01-accent-intelligibility.md) | Evidence tables: what matters, methods, bias |
| 02 | [Voice and speech therapy](02-voice-and-speech-therapy.md) | Why voices change, clear speech, therapy exercises, safety, dose |
| 03 | [Presentation skills and habits](03-presentation-and-habits.md) | Speaker perception, fillers, rehearsal, anxiety, habits, dropout, myths |
| 04 | [Speech technology](04-speech-technology.md) | What a recording can measure; scoring methods; datasets; licences; privacy |
| 05 | [AI providers and landscape](05-ai-providers-and-landscape.md) | Subscription and key rules by provider, existing apps, open-source parts, licence options |
| 06 | [Effect-size evidence](06-evidence-pronunciation-training.md) | Does training work? Dose, spacing, sounds vs prosody, realistic targets |
| 07 | [HVPT and motor learning](07-hvpt-and-motor-learning.md) | How a single practice task should work |
| 08 | [Comprehensibility and L1 features](08-comprehensibility-and-l1-features.md) | What to practise first; error table for 14 first languages |
| 09 | [Voice, pitch, presence and accent bias](09-voice-pitch-and-presence.md) | Voice depth causes, pitch training, charisma, accent bias, ethics |
| 10 | [Practice science and habits](10-practice-science-and-habits.md) | Schedule, habits, drills table, transfer, self-assessment |
| 11 | [Assessment AI feasibility](11-assessment-ai-feasibility.md) | Scoring accuracy, APIs, free local pipeline, limits |
| 12 | [AI backends and bring-your-own-AI](12-ai-backends-byok.md) | Claude, Codex/ChatGPT, Antigravity, OpenCode, OpenRouter, keys, local models |
| 13 | [Synthesis: the Accentio blueprint](13-synthesis-accentio-blueprint.md) | Daily session, 6-week plan, conscious habits, voice-sample plan, system design |
| 14 | [Glossary](14-glossary.md) | Plain definitions of the technical terms used here |
| 15 | [Resources](15-resources.md) | Datasets, tools, APIs, apps, papers, docs and licences |
| 16 | [Dead ends and gaps](16-dead-ends-and-gaps.md) | Searches that found nothing, myths, contradictions, unverified items |
| 17 | [Indian-influenced English and the diaspora](17-indian-english-and-diaspora.md) | Features, diaspora studies, training outcomes, "happiness with voice", multi-part menu |
| — | [Citation checks](citation-checks.md) | How far each key source was checked; DOI verification |
| — | [key-facts.json](key-facts.json) | Headline numbers and rules in machine-readable JSON |
| — | [references.bib](references.bib) | BibTeX for the main papers |

Related plans and summaries outside this folder:

- [Evidence synthesis (graded conclusions)](../synthesis.md)
- [Draft daily training plan (12 minutes a day, 8 weeks)](../training-plan.md)
- [Can a plan be built from voice samples?](../voice-sample-plans.md)
- [Profile: Telugu-influenced Indian English](../profiles/telugu-influenced-indian-english.md)
- [Profile: Spanish-influenced English](../profiles/spanish-influenced-english.md)
- [Review: Indian-influenced English and the Indian diaspora](17-indian-english-and-diaspora.md)

## Three outcomes to keep apart

| Outcome | Question it answers | How it is measured |
|---|---|---|
| Intelligibility | Did the listener get the words? | Listener writes down what they heard |
| Comprehensibility | How hard was it to understand? | Listener effort rating |
| Accentedness | How different does it sound from the listener's own variety? | Listener rating |

They are related but not the same. Always record which one a study measured.

## Evidence grades

The repository uses three label systems. Do not mix them silently. Keep the label that the source file uses when you quote it.

**A–D grades** (used in the [synthesis](../synthesis.md), the [training plan](../training-plan.md) and the summary tables in files 01–05):

| Grade | Meaning |
|---|---|
| **A** | Meta-analysis or systematic review of relevant trials, or several consistent controlled trials |
| **B** | At least one controlled trial, or several consistent observational or lab studies |
| **C** | A small, uncontrolled or indirect study, for example from another population |
| **D** | Expert opinion, common practice or a plausible mechanism only |

Lower a grade by one step when the studies are inconsistent, have a high risk of bias, or measured a different outcome from the one claimed.

**Word labels** (used in summary tables in files 01–05): *Strong* = meta-analysis or repeated finding; *Moderate* = controlled study or several consistent small ones; *Weak* = single small study, no control group, thesis, or expert opinion.

**Labels in focused guides 06–13:** **Strong** = several meta-analyses or large studies agree; **Moderate** = a meta-analysis or several primary studies, with limits; **Early** = one or a few small studies; **Design choice** = not proven, but consistent with the evidence; **Not verified** = unconfirmed.

**Read labels** (used in files 01–05, and `[abs]`/`[2nd]` in review 17): `[full]` = page text opened (sometimes truncated); `[abs]` = abstract or summary only; `[2nd]` = seen only as summarised by another source. Verify before quoting in the app.

## Citation checks

[citation-checks.md](citation-checks.md) records how far each key source was checked:

- **Full text:** the claim was found in the paper itself (often through an automatic summary; check exact numbers before reuse).
- **Abstract:** the claim was found in the abstract.
- **Record only:** the paper exists as cited, but the claim was not confirmed.

All 97 distinct DOIs linked from the topic files resolved to the intended paper and none was marked retracted on 28 December 2026. That confirms the records exist; it does not confirm every claim.

## Rules for editing research files

1. Cite author, year, title, journal and DOI or URL.
2. Give numbers (sample size, effect size, p value) when the paper reports them.
3. Mark unverified or unread items: **Not verified**, `[abs]`, `[2nd]`.
4. Do not upgrade a grade without new evidence.
5. Add "What this means for Accentio" where it helps.
6. Never delete a dead end; add it to [16-dead-ends-and-gaps.md](16-dead-ends-and-gaps.md).
7. New papers go in [references.bib](references.bib) too.
