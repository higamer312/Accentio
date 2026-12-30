# AGENTS.md — entry point for AI agents

This file tells any AI assistant (Claude Code, Codex, OpenCode, Antigravity, or a chat model given this repository) what Accentio is, what to read, and the rules to follow.

## What this repo is

Accentio is an open-source, science-backed speech trainer. It helps adults become easier to understand and more confident in their own voice. **Status: first version of the practice website, 28 December 2026.** An optional AI coach was added on 30 December 2026 ([docs/coach.md](docs/coach.md)). There is no automatic speech score yet. Do not start a new phase unless the user asks for it.

## Read in this order

1. [Executive summary](docs/research/00-executive-summary.md) — the takeaway in one page.
2. [README](README.md) — project overview and map.
3. [AI guide](docs/AI_GUIDE.md) — reading paths by task, key numbers, maintenance playbook.
4. [Decisions log](docs/decisions.md) — what is decided and what is still open.
5. [ROADMAP](ROADMAP.md) — phases and open questions.
6. The file for the topic you are working on (map below).
7. [Dead ends and gaps](docs/research/16-dead-ends-and-gaps.md) — read this before you claim a gap or repeat a myth.

Machine-readable facts: [docs/research/key-facts.json](docs/research/key-facts.json).

## Non-negotiables

1. **Comprehensibility first.** The goal is to be easy to understand and confident, not to erase an accent. Say "accent addition". Never promise a native accent or "accent removal".
2. **An accent is not a defect.** Never write that an accent, dialect or variety is wrong, ugly or broken. The user chooses whether, and how far, to change.
3. **No medical claims.** Accentio is not a medical device and does not diagnose or treat disorders. Use "practice" and "coaching", not "therapy" or "therapist". For voice topics, include the red flags: hoarseness that does not clear within 3–4 weeks, trouble breathing or swallowing, coughing blood, a neck lump, or sudden slurred speech means see a clinician (emergency for stroke signs).
4. **Evidence, or it does not go in.** Every factual claim needs a source (DOI, URL or file). If there is no evidence, write "No evidence found" and add the question to file 16. Do not invent citations, numbers, sample sizes or DOIs.
5. **Keep the evidence labels.** Labels (`[full]`, `[abs]`, `[2nd]`, grades A–D, Strong/Moderate/Early/Weak, **Design choice**, **Not verified**) belong to their files. Never upgrade a grade. Never present a "Design choice" as a finding. Never present an abstract-only or secondary claim as confirmed.
6. **Scores come from audio, not from the LLM.** The LLM explains numbers and picks drills. It never invents a score. Never show speech-recognition word error rate as a pronunciation score.
7. **AI provider rules.** Never read, copy or store subscription tokens or credential files. No "Sign in with Claude/Google" buttons. Sign in with ChatGPT only through OpenAI's official flow. Label which plan or key pays for a call. The daily session works without any LLM. Launching a user's own `claude -p` from our app has unclear terms: ask Anthropic first and prefer the Skill/MCP route for subscriptions.
8. **Privacy.** Voice recordings are personal data. No recordings, keys or copyrighted PDFs in the repo or in issues. Local-first by default.
9. **Licences.** Code: MIT (current; open decision vs Apache-2.0). Never ship non-commercial data or weights (L2-ARCTIC, Speech Accent Archive, openSMILE, some Piper voices, MMS_FA). Keep GPL code (Praat/Parselmouth, espeak-ng) out of the distributed core.
10. **Do not delete dead ends.** Add failed searches, myths and gaps to [docs/research/16-dead-ends-and-gaps.md](docs/research/16-dead-ends-and-gaps.md).

## Repo map

| Path | Holds |
|---|---|
| `README.md` | Project overview for people |
| `AGENTS.md`, `CLAUDE.md`, `llms.txt` | AI entry points |
| `docs/README.md` | Knowledge-base home and reading paths |
| `docs/AI_GUIDE.md` | Detailed onboarding for AI assistants |
| `docs/decisions.md` | Decisions made and open |
| `docs/synthesis.md` | Graded conclusions (A–D) |
| `docs/training-plan.md` | 8-week, 12-minute daily plan |
| `docs/voice-sample-plans.md` | What a plan from voice samples can do |
| `docs/measurements.md` | How the app measures a talk, and how accurate it is |
| `docs/coach.md` | What the AI coach is told, and how the app checks its answers |
| `docs/coach-in-your-tools.md` | Setting up the coach in Claude Code, Codex, OpenCode or Antigravity |
| `docs/profiles/` | Accent profiles: Telugu-influenced Indian English; Spanish-influenced English |
| `docs/research/00`–`05` | Executive summary; topic evidence tables |
| `docs/research/06`–`13` | Focused guides and product blueprint |
| `docs/research/14`–`17` | Glossary; resources; dead ends and gaps; Indian English and diaspora review |
| `docs/research/citation-checks.md` | How far key sources were checked |
| `docs/research/key-facts.json` | Machine-readable facts |
| `docs/research/references.bib` | BibTeX |
| `apps/helper` | MCP server for coding tools. Its setup files are `.mcp.json`, `.codex/config.toml`, `opencode.json`, `.agents/mcp_config.json` |
| `.agents/skills`, `.claude/skills` | The coach skill. Keep both copies the same |
| `apps/web`, `packages/`, `tools/voices` | Practice website, its rules and content, clip maker |
| `tools/site` | Builds the document library (Markdown to HTML) published on GitHub Pages; tests are in `tools/site/test` |
| `ROADMAP.md` | Phases and open questions |
| `CONTRIBUTING.md` | How people can help |
| `.github/ISSUE_TEMPLATE/add-a-study.yml` | "Add a study" issue form |

## Writing style

- Plain English, short sentences, active voice, one idea per sentence.
- Give every number with its source and year. Say what the number means.
- Use "learner" or "user", not "patient". Say "first language (L1)".
- No hype. No "revolutionary", "guaranteed", "cure". No promises about careers, attractiveness or bias.
- In app-facing text, avoid unexplained jargon; link to the [glossary](docs/research/14-glossary.md) terms when needed.

## Where to look for common tasks

| Task | Read first |
|---|---|
| Explain the project to someone | `docs/research/00-executive-summary.md`, `README.md` |
| Design the daily session or drills | `docs/research/13-synthesis-accentio-blueprint.md`, `07-hvpt-and-motor-learning.md`, `docs/training-plan.md` |
| Choose practice targets | `docs/research/08-comprehensibility-and-l1-features.md`, `docs/synthesis.md` |
| Plan an accent profile | `docs/profiles/telugu-influenced-indian-english.md`, `docs/profiles/spanish-influenced-english.md`, `08`, `17`, `16` |
| Plan for Indian English or diaspora speakers | `docs/research/17-indian-english-and-diaspora.md`, `docs/profiles/telugu-influenced-indian-english.md`, `08` |
| Build scoring from audio | `docs/research/11-assessment-ai-feasibility.md`, `04-speech-technology.md` |
| Add an AI provider or route | `docs/research/12-ai-backends-byok.md`, `05-ai-providers-and-landscape.md` |
| Design habits, reminders, progress UI | `docs/research/10-practice-science-and-habits.md`, `03-presentation-and-habits.md` |
| Check a fact, myth or number | `docs/research/key-facts.json`, `citation-checks.md`, `16-dead-ends-and-gaps.md` |
| Pick a dataset, tool or licence | `docs/research/15-resources.md` |
| See what is decided | `docs/decisions.md`, `ROADMAP.md` |

## How to change the knowledge base

1. Read the editing rules in [docs/research/README.md](docs/research/README.md).
2. Edit the smallest relevant file. Keep existing numbering and labels.
3. Add new papers to `docs/research/references.bib`. If the paper supports a main conclusion, add it to `docs/research/citation-checks.md`.
4. If a headline number changes, update `docs/research/00-executive-summary.md` and `docs/research/key-facts.json` too.
5. If you renumber or move a file, update every relative link and heading anchor that points to it.
6. Record product decisions in `docs/decisions.md`. Record dead ends and myths in `docs/research/16-dead-ends-and-gaps.md`.
7. Before you commit: every relative Markdown link resolves, `key-facts.json` parses, and no audio, keys or PDFs are staged.
8. Commit style: short imperative subject line, one topic per commit.

## Current state (28 December 2026)

- First research pass is complete. 97 DOIs in the topic files were resolved, and 33 more were checked for the Indian English review ([file 17](docs/research/17-indian-english-and-diaspora.md)). Key sources were checked; plans, two accent profiles and the Indian English and diaspora review were drafted.
- The practice website (phase 1) is in `apps/web`, with its rules in `packages/core` and its words and clips in `packages/content`. Run `npm test`, `npm run typecheck` and `npm run e2e` before you commit code.
- The site is online: <https://higamer312.github.io/Accentio/> (practice app) and <https://higamer312.github.io/Accentio/library/> (document library: every Markdown file as a web page). `npm run build` builds both.
- The AI coach's rules are in `packages/core/src/coach.ts`. Change them only with a test in `packages/core/test/coach.test.ts`.
- The computer voices have not had their [ear check](tools/voices/README.md#ear-check) yet.
- Open decisions: v1 first languages; HVPT voice bank; app stack; licence (MIT vs Apache-2.0); AI architecture order; how much Presence/Voice is in v1; content licence. See [docs/decisions.md](docs/decisions.md).
- Likely next steps: confirm v1 languages, write the content spec, try the training plan by hand, then build the MVP.
