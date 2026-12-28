# Bring-your-own-AI and the existing landscape

Checked 2026-12-28. Research only. Provider pages were read through a fetch tool, some from stored copies dated Oct to Dec 2026. No app or library was installed or tested. Not legal advice.

## Bottom line

1. **Yes, people can use their own AI, but not the same way everywhere.** Subscriptions work best when Accentio plugs *into* the person's tool. API keys and local endpoints work when the tool is *called by* Accentio.
2. **Build one core, then thin adapters:** a local speech-analysis engine, an MCP server, one Agent Skill, and a provider layer for keys.
3. **Do the audio analysis in Accentio itself.** Send the AI numbers and a transcript. Claude accepts no audio, and ChatGPT plan sign-in does not either.
4. **Never offer "log in with Claude" inside the app.** Anthropic forbids it.
5. **Licence: Apache-2.0**, unless blocking closed hosted forks matters more than reuse (then AGPL-3.0).

## 1. Subscriptions and keys, by provider

| Provider | Person's subscription | API key | Audio in this route | Source |
|---|---|---|---|---|
| Claude | **Only inside Anthropic's own apps, including unmodified Claude Code.** Third-party apps may not offer Claude.ai login, route requests through plan credentials, or collect tokens | Yes | No | [Legal](https://code.claude.com/docs/en/legal-and-compliance) |
| ChatGPT / Codex | **Yes, officially, for open-source and locally hosted apps** ("Sign in with ChatGPT" plan usage, preview). Paid or remotely hosted apps must apply | Yes, separate billing | No with plan usage. Yes with API key | [Open-source flow](https://developers.openai.com/siwc/token-sharing-open-source), [limits](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations) |
| Antigravity CLI (`agy`) | **Yes, by running the unmodified CLI**, including headless and as a subagent of another tool. Reusing its OAuth token or using it as a raw model proxy is banned | Gemini API key is a separate route | No documented way to attach audio | [Terms §6](https://antigravity.google/terms/), [headless](https://antigravity.google/docs/cli/headless/) |
| OpenCode | Whatever providers the person has set up in it | Zen (pay per use) and Go (subscription) keys | OpenCode sessions send only text and images | [Zen](https://opencode.ai/docs/en/zen), [Go](https://opencode.ai/docs/go) |
| OpenRouter | n/a (prepaid credits) | Yes, plus one-click [OAuth PKCE](https://openrouter.ai/docs/guides/overview/auth/oauth) that works with localhost | Yes, on audio-capable models | [Audio](https://openrouter.ai/docs/guides/overview/multimodal/audio) |

### Details that change the design

| Topic | Finding |
|---|---|
| Claude, running `claude -p` from our app | **Unclear. Ask Anthropic first.** The legal page lets an end user sign in to unmodified Claude Code with their own plan, but says running it inside a product needs the [Commercial Terms](https://www.anthropic.com/legal/commercial-terms), and developers may not route requests through plan credentials. A [help article](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan) (dated 2026-10-30) says third-party app usage currently draws from subscription limits. The two do not clearly agree |
| Claude API credits | Max ($100), Ultra ($200) and Team plans include [monthly API credits](https://support.claude.com/en/articles/17154008-monthly-api-credits-for-max-ultra-and-team-plans) usable with an API key. Free and Pro do not |
| Claude linked billing (beta) | An app can bill a person's Console organisation without seeing a key. [Not for subscription plans](https://support.claude.com/en/articles/18467148-use-your-claude-platform-account-in-a-third-party-app) |
| ChatGPT plan requests | Responses API only, `store:false`, `stream:true`, no `temperature` or `max_output_tokens`, no system-role items. Can also drive [`codex app-server`](https://developers.openai.com/siwc/token-sharing-open-source/codex-app-server) |
| OpenCode Go | Meant for "OpenCode and other coding agents". Traffic is monitored. **Do not use a Go key for direct calls from Accentio** |
| OpenCode Zen free models | Work only through OpenCode. Some may train on the data |

## 2. Audio or text only

| Route | Audio input? | Note |
|---|---|---|
| Claude API | **No** | No audio block in the [Messages API](https://platform.claude.com/docs/en/api/messages). The [OpenAI-compatible layer](https://platform.claude.com/docs/en/api/openai-sdk) returns 400 on audio and is not meant for production, so use the native API |
| OpenAI API | Yes, on audio models | e.g. `gpt-audio-1.5`, [`input_audio`](https://developers.openai.com/api/docs/guides/audio-chat-completions) |
| Gemini API | Yes | Also via its [OpenAI-compatible endpoint](https://ai.google.dev/gemini-api/docs/openai) (beta) |
| OpenRouter | Model-dependent | wav/mp3 on Responses. Also has a [transcription endpoint](https://openrouter.ai/docs/guides/overview/multimodal/stt) with word timestamps on some models |
| Ollama | **Not documented** | [Compatibility page](https://docs.ollama.com/api/openai-compatibility) lists speech output only |
| Claude Code, Codex, OpenCode, `agy` | Treat as **text only** | The skill or MCP server must do the audio work locally |

Audio-capable models are also weak pronunciation judges so far. See `04-speech-technology.md`, section 5.

## 3. Any OpenAI-compatible endpoint, and local models

One adapter with `base URL + key + model name` covers OpenAI, OpenRouter, Zen, Gemini's compatibility layer, Ollama, LM Studio and vLLM. Claude gets its own native adapter.

| Rule | Why |
|---|---|
| Target Chat Completions first, add Responses for ChatGPT plan | Chat Completions is the common denominator |
| Probe capabilities (`/v1/models`, a test call), let the user override | "Compatible" endpoints differ on audio, JSON mode and tools |
| Always have a text-only path | It works everywhere |
| Validate the model's JSON and retry | Small local models often break formats (general knowledge, not tested) |
| Browser apps: expect CORS failures on local servers | Ollama needs `OLLAMA_ORIGINS` for some origins ([issue](https://github.com/ollama/ollama/issues/4001)) |
| Fully offline mode: Whisper or similar plus a local LLM | Nothing leaves the device |

## 4. Storing keys safely

| Surface | Do | Avoid |
|---|---|---|
| Desktop (Electron) | [`safeStorage`](https://github.com/electron/electron/blob/main/docs/api/safe-storage.md). On Linux check the backend: `basic_text` means effectively unprotected | Plain config files |
| Desktop (Tauri) or CLI/MCP | OS keychain, or an environment variable | Keys in the repo, logs or command arguments |
| Web app | Prefer OpenRouter PKCE with a spending limit. Otherwise keep the key in memory, with "remember me" as an explicit opt-in and a strict Content Security Policy | Sending keys to any Accentio server; treating `localStorage` as secure |
| Subscriptions | Let the official tool hold its own login | Reading `auth.json` or any OAuth token |

Keychain advice for Tauri and CLI is general practice, not checked against a doc today.

## 5. Which architecture covers the most

| Approach | Claude Code | Codex | OpenCode | `agy` | API keys / local | Verdict |
|---|---|---|---|---|---|---|
| Provider layer only | API key only | Plan or key | key only | key only | Yes | Misses most subscriptions |
| Spawn each CLI from our app | Terms unclear | Yes | Yes | Yes | No | Fragile, four adapters |
| MCP server | Yes | Yes | Yes | Yes | No | **Best reach for tools** |
| Agent Skill (`SKILL.md`) | Yes | Yes | Yes | Yes | No | Cheap, carries the coaching method |
| Separate plugins per tool | Yes | Yes | Yes | Yes | No | Later, for polish |

**Recommended**

| Layer | What | When |
|---|---|---|
| Core | Local engine: record, transcribe, measure, score, store progress, exercise library | First |
| Adapter 1 | **Skill + MCP server** over the core. The person talks to their own Claude, Codex, OpenCode or `agy`, on their own plan | First |
| Adapter 2 | App UI with provider layer: OpenAI-compatible, Claude native, OpenRouter PKCE, local | Second |
| Adapter 3 | "Sign in with ChatGPT" in the app | Second or third |
| Adapter 4 | App launching `agy` headless | Optional. Claude only after written confirmation |

Skill folders: `.agents/skills/` is read by [Codex](https://learn.chatgpt.com/docs/build-skills), [OpenCode](https://opencode.ai/docs/skills/) and [Antigravity](https://antigravity.google/docs/skills/). Claude Code uses `.claude/skills/` (OpenCode reads it too). Keep one source and copy or link it to both. MCP support in all four is widely documented; it was not re-verified page by page today.

## 6. Existing apps

"Gaps" are inferences from listings and web pages. "None found" means a brief search found no study.

| Name | Does well | Gaps | Price (USD) | Evidence |
|---|---|---|---|---|
| [BoldVoice](https://apps.apple.com/app/id1567841142) | Video coaches, mouth diagrams, AI chat, short dailies | English only, early paywall | $149.99/yr | None found |
| [ELSA Speak](https://apps.apple.com/us/app/-/id1083804886) | Phoneme-level scoring | Closed, English only | $19.99/mo | [Vendor page](https://elsaspeak.com/en/efficacy), internal, design not stated |
| [Speechling](https://speechling.com/pricing) | Shadowing, record and compare, human feedback | Little automated sound diagnosis | Free tier; from $19.99/mo | None found |
| [Say It (Oxford)](https://apps.apple.com/us/app/-/id919978521) | Waveform, stress, model comparison | Word level | $105.99/yr | None found |
| [Blue Canoe](https://apps.apple.com/us/app/-/id1243030457) | Color Vowel system, daily plan | Narrow | $9.99/mo | Vendor claims |
| [English Accent Coach](https://www.englishaccentcoach.com/) | Researcher-built listening training | Perception only | Not listed | Author reports it works; studies not checked |
| [Yoodli](https://yoodli.ai/pricing) | AI roleplay, delivery feedback | Not accent training | Free trial; from $8/mo | None found |
| [Orai](https://apps.apple.com/app/id1203178170) | Fillers, pace, lessons | No phoneme work | $12.99/mo | None found |
| [Speeko](https://apps.apple.com/us/app/-/id1071468459) | Warm-ups, roleplay | No accent work | $24.99/mo | None found |
| [Poised](https://poised.com/) | Live meeting feedback | Banner announced shutdown on 10/8/2026 | n/a | None found |
| [PowerPoint Speaker Coach](https://support.microsoft.com/en-us/powerpoint/rehearse-your-slide-show-with-speaker-coach) | Pace, pitch, fillers | Rehearsal only, English | Free | None found |
| [Constant Therapy](https://apps.apple.com/app/id575764424) | Clinical exercise library | Stroke and brain injury, not accents | In-app | Vendor cites 19 studies |
| [Voice Tools](https://apps.apple.com/app/1447495900) | Live pitch and spectrogram, local | Little curriculum | Free; $17.99 upgrade | None found |

The new accent-app space looks crowded, so compete on openness, evidence and intelligibility.

A [meta-analysis of speech-recognition pronunciation training](https://www.cambridge.org/core/journals/recall/article/effectiveness-of-automatic-speech-recognition-in-eslefl-pronunciation-a-metaanalysis/A915444CF252B61D14961D2FE733822D) (15 studies) reported g=0.69 overall; explicit correction beat indirect (0.86 vs 0.50), single sounds beat prosody (0.82 vs 0.37), and 1 to 4 weeks showed little (0.07) against 5 to 8 weeks (1.01). Subgroups can be small.

### Gaps Accentio could fill

| Gap | What it means |
|---|---|
| Intelligibility first | Rank targets by effect on being understood, keep the accent |
| One plan from a voice sample | Sounds, stress, intonation, pace, voice. Automatic diagnosis still needs validation |
| Perception plus production | Listening discrimination with speaking drills |
| Transfer | Re-test on unpractised, spontaneous speech |
| Honest evidence | Label each exercise's source and strength; publish scoring accuracy |
| Specific feedback | What to change with mouth, breath or pitch |
| Local, private, own AI | No subscription to Accentio |
| Voice literacy and safety | Why a voice changes; when to see a speech-language pathologist or ENT |

## 7. Open-source projects and components

Licences are mostly GitHub or model-card labels, not full file reviews.

### Closest projects

| Project | Licence | Note |
|---|---|---|
| [mcp-server-pronunciation](https://pypi.org/project/mcp-server-pronunciation) | MIT | **Closest to our MCP idea.** Local transcription and drills; learner hints are Korean only |
| [voice-coach-mcp](https://github.com/FabianIMV/voice-coach-mcp) | MIT | Pitch, pronunciation, public speaking |
| [Pronunciada](https://github.com/moglearn/pronunciada) | Apache-2.0; model CC BY 4.0 | Very new, self-reported benchmarks |
| [OpenPronounce](https://github.com/OpenPronounce/OpenPronounce) | AGPL-3.0 (MIT up to 0.4) | Scoring engine |
| [ai-pronunciation-trainer](https://github.com/Thiagohgl/ai-pronunciation-trainer) | AGPL-3.0 | Web UI, Python backend |
| [Mimora](https://github.com/vikonix/Mimora) | MIT (uses GPL espeak) | Desktop repeat and score |

### Reusable parts

| Need | Safe to use | Watch out |
|---|---|---|
| Speech to text | [whisper.cpp](https://github.com/ggml-org/whisper.cpp), [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (MIT); [transformers.js](https://github.com/huggingface/transformers.js), [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) (Apache-2.0) | Model weights have their own licences. Whisper may "correct" accented speech |
| Voice activity | [Silero VAD](https://github.com/snakers4/silero-vad) (MIT) | |
| Alignment | [MFA](https://github.com/MontrealCorpusTools/Montreal-Forced-Aligner) (MIT), [WhisperX](https://github.com/m-bain/whisperX) (BSD) | torchaudio [`MMS_FA` weights are non-commercial](https://docs.pytorch.org/audio/2.8/generated/torchaudio.pipelines.MMS_FA.html) |
| Phoneme models | [ZIPA](https://huggingface.co/anyspeech/zipa-cr-s) (CC BY 4.0), [wav2vec2 espeak](https://huggingface.co/facebook/wav2vec2-lv-60-espeak-cv-ft) (Apache-2.0) | Fine-tunes trained on L2-ARCTIC or TIMIT carry data risk |
| Pitch | [pitchy](https://github.com/ianprime0509/pitchy) (0BSD), [librosa](https://github.com/librosa/librosa) (ISC), [CREPE](https://github.com/marl/crepe) (MIT) | [Parselmouth](https://github.com/YannickJadoul/Parselmouth), Praat, [pitchfinder](https://github.com/peterkhayes/pitchfinder) are GPL |
| Model audio (TTS) | [Kokoro](https://github.com/hexgrad/kokoro) (Apache-2.0) | [piper1-gpl](https://github.com/OHF-Voice/piper1-gpl) and [espeak-ng](https://github.com/espeak-ng/espeak-ng) are GPL; some [Piper voices](https://huggingface.co/rhasspy/piper-voices) are non-commercial |
| Word pronunciations | [CMUdict](https://github.com/cmusphinx/cmudict) (BSD-style) | ipa-dict `en_UK` comes from GPL data |
| Data | [speechocean762](https://huggingface.co/datasets/mispeech/speechocean762) (card says Apache-2.0, another source says CC BY 4.0) | L2-ARCTIC non-commercial; EpaDB non-commercial, no derivatives; Speech Accent Archive likely non-commercial (unverified) |

No established openly licensed minimal-pair list was found. Pairs can be generated from CMUdict.

## 8. Licence for Accentio

| Licence | For | Against |
|---|---|---|
| **Apache-2.0 (recommended)** | Patent grant, fits most parts, easy to plug into any tool | Cannot copy AGPL code; others may make closed forks |
| AGPL-3.0 | Hosted forks must share code; can reuse the AGPL engines | Deters some adopters; app-store friction |
| MPL-2.0 | File-level copyleft middle ground | Less common |
| MIT | Simplest | No explicit patent grant |

Keep GPL parts (espeak-ng, Parselmouth) out of the distributed core, list data and weight licences in a `NOTICE` or `DATA_LICENSES` file, and ship nothing non-commercial.

## 9. Open questions

| Question | How to settle it |
|---|---|
| May an open-source app launch the user's own `claude -p`? | Ask Anthropic ([contact](https://www.anthropic.com/contact-sales)) |
| Does ChatGPT plan sign-in work for a non-coding app in practice? | Try the flow with a small prototype |
| How well do local engines score a given user's accent? | Record samples and compare tools |
| Can `agy`, Codex or Claude Code read audio files directly? | Not found in docs; test. The design does not depend on it |
