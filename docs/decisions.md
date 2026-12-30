# Decisions log

Short records of decisions that shape Accentio. **Decided** means we act on it. **Open** means the question is still live. Newest context: 28 December 2026.

| # | Decision | Status | Why / notes |
|---|---|---|---|
| D1 | Research-first repository: no app code until scope is set | Decided | The user's request: find references and build knowledge first |
| D2 | Frame the goal as comprehensibility and confidence; **accent addition, not accent removal** | Decided | Training moves comprehensibility about twice as much as accentedness (Saito 2021). "Accent reduction" is not supported (Levis 2018; ASHA) |
| D3 | Three layers: **Clarity** (core), **Presence**, **Voice** | Decided | Matches the evidence: clarity first; presence and voice are measurable and trainable but separate |
| D4 | Repo licence: **MIT** | Decided for now; revisit before code | `LICENSE` is MIT. The draft in `docs/research/05` section 8 recommends Apache-2.0 for its patent grant. Open: switch or keep? |
| D5 | Keep the evidence labels each file already uses; do not silently unify them | Decided | Three systems exist (A–D, Strong/Moderate/Weak, Strong/Moderate/Early/Design choice). See `docs/research/README.md#evidence-grades` |
| D6 | One repository, one linear numbering: topic evidence tables 01–05, focused guides 06–13, reference and review 14–17 | Decided | Merges the two research passes (Claude's topic tables and Freebuff's guides) without losing either; 17 is the Indian English and diaspora review |
| D7 | AI architecture: local-first core + two adapter families: Skill/MCP server for the user's own tools, and a provider adapter (API keys, OpenRouter, CLI bridge, OpenAI-compatible) | Both are kept. The provider adapter is built first (30 December 2026), without a CLI bridge; the Skill + MCP helper follows it | `docs/research/12` describes the provider adapter. `docs/research/05` recommends Skill + MCP first for subscriptions. They are complementary |
| D8 | Launching the user's own `claude -p` from Accentio's UI | **Open** | Terms unclear. Ask Anthropic before building it. Prefer Skill/MCP for subscription use until confirmed. Never read or copy credentials |
| D9 | "Sign in with ChatGPT" in the app | Open: later, only via OpenAI's official flow | `docs/research/05` and `12` agree on the rule; whether it works for a non-coding app needs a prototype |
| D10 | The daily session must work fully without any LLM | Decided | Privacy, cost and reliability; the LLM is an enhancement |
| D11 | Scores come from audio analysis; the LLM explains and selects drills | Decided | Speech LLMs score poorly (r ≈ 0.21–0.25) and are confidently wrong about 40% of the time |
| D12 | Never show speech-recognition word error rate as a pronunciation score | Decided | WER is 10–15% worse for non-native speech and the recogniser guesses from context |
| D13 | v1 first languages | **Open** | Suggested: Spanish, Hindi/Urdu, Mandarin, Arabic, Portuguese. Two profiles exist: Telugu-influenced Indian English and Spanish-influenced English |
| D14 | Voice bank for listening training (HVPT) | **Open** | Needs 20–30 voices. Synthetic TTS or licensed real recordings? Check licences |
| D15 | App stack | **Open** | Suggested: local-first web app (PWA) plus a small Python analysis service (MFA, Praat) |
| D16 | Content licence for word lists, passages and audio | **Open** | Code is MIT; text and audio need their own statement. "Comma Gets a Cure" is free to use with its notice |
| D17 | Mastery rule "≥90% on two sessions, step down below 70%" | Design choice; open to test | Published anchors are 80% and about 79% |
| D18 | Daily dose: 10–15 minutes, 5–6 days a week, 4–6 week blocks | Design choice; open to test | No trial randomises minutes per day |
| D19 | Default branch on GitHub: `main` | Decided | Set on 28 December 2026. Earlier default was `claude/project-thread-ua5ml7` |
| D20 | Do not delete dead ends; keep `docs/research/16-dead-ends-and-gaps.md` | Decided | Stops repeated searches and stops myths returning |
| D21 | AI agent entry points: `AGENTS.md`, `CLAUDE.md` (imports it), `llms.txt`, `docs/AI_GUIDE.md` | Decided | The user asked for maximum AI understandability |
| D22 | Build order: practice website, measurements, AI coach (Skill + MCP, then keys), sound flags, open release | **Practice website first: decided** on 28 December 2026. Measurements: started on 30 December 2026. AI coach: started on 30 December 2026, keys before Skill + MCP. Later phases: proposed | See the [app design](superpowers/specs/2026-12-28-accentio-app-design.md). Would settle D7 and D15, and choose defaults for D13, D14 and D16 |
| D23 | "Happiness with voice" means satisfaction with a chosen voice or accent change (moving toward the voice the speaker wants), not accepting stigma or pleasing listeners. Measure it separately from listener scores | Decided (28 December 2026) | The user's definition. No direct study was found for Indian or diaspora speakers; nearby voice-training evidence is in [17](research/17-indian-english-and-diaspora.md) |
| D24 | The learner counts fillers by ear. The app does not count them, and phase 2 has no transcript | Decided by the builder on 30 December 2026; easy to change | Whisper base.en missed 10 of 20 fillers in a small test, and noticing them yourself is the method that was studied. See [measurements](measurements.md) |
| D25 | Code checks every coach answer, and refuses numbers that were not measured or typed. The AI never gets a recording | Decided by the builder on 30 December 2026 | Rule 6 in AGENTS.md. See [the AI coach](coach.md) |
| D26 | An AI key is kept only until the tab closes, unless the user chooses to remember it. It is never in a backup | Decided by the builder on 30 December 2026; easy to change | A static site has no safer place for it. See [the AI coach](coach.md#your-key) |
| D27 | The helper runs the website on the user's computer and keeps results in `~/.accentio`. It never starts an AI tool or touches its login | Decided by the builder on 30 December 2026 | Rule 7 in AGENTS.md. The public website cannot safely talk to a local program in every browser. See [setup](coach-in-your-tools.md) |

## How to add a decision

Add a row with the next number, the date if needed, the status (**Decided** or **Open**) and a one-line reason. If a decision reverses an earlier one, keep the old row and mark it "Reversed by D…".
