# 15 — Resources: datasets, tools, papers, apps and docs

Links gathered on 28 December 2026. Prices, licences and features change. Re-check before you build on them or quote them. Licences are quoted from project pages and model cards, not from a full file review unless stated. For what was not verified, see [16 — Dead ends and gaps](16-dead-ends-and-gaps.md).

## 1. Where to search next

| Source | Best for | Link |
|---|---|---|
| Google Scholar | Finding papers and citation counts | https://scholar.google.com |
| PubMed | Voice, speech therapy, clinical papers and abstracts | https://pubmed.ncbi.nlm.nih.gov |
| ERIC | Education and language-teaching research | https://eric.ed.gov |
| ISCA Archive | Free papers from Interspeech, Speech Prosody and related conferences | https://www.isca-archive.org |
| OSF | Preprints, data and preregistrations | https://osf.io |
| FORRT Replication Atlas | Whether a famous finding has replicated | https://forrt.org/flora-replication-atlas/ |
| Crossref | Verify a DOI and its title | https://search.crossref.org |
| OpenAlex | Open bibliographic data and citation graph | https://openalex.org |

## 2. Papers to read first

| Paper | Why read it | Link |
|---|---|---|
| Lee, Jang & Plonsky (2015) | The effect-size benchmark for pronunciation teaching | https://doi.org/10.1093/applin/amu040 |
| Saito & Plonsky (2019) | Why measurement changes the conclusion | https://doi.org/10.1111/lang.12345 |
| Saito (2021) | Comprehensibility vs accentedness | https://doi.org/10.1002/tesq.3027 |
| Derwing, Munro & Wiebe (1998) | Sounds vs prosody, and transfer to unscripted speech | https://doi.org/10.1111/0023-8333.00047 |
| Uchihara, Karas & Thomson (2025) | HVPT meta-analysis and dose | https://doi.org/10.1017/S0272263125100879 |
| Saito & Chen (2026; online 2025) | Spaced vs massed practice | https://doi.org/10.1017/S0272263125101447 |
| Suzukida & Saito (2021) | Functional load and comprehensibility | https://doi.org/10.1177/1362168819858246 |
| Levis (2018) | Intelligibility as the goal (book) | https://doi.org/10.1017/9781108241564 |
| Ngo, Chen & Lai (2024) | ASR feedback meta-analysis | https://doi.org/10.1017/S0958344023000113 |
| Lally et al. (2010) | Habit formation time | https://doi.org/10.1002/ejsp.674 |

More key sources, by topic:

- **Perception and production:** Uchihara, Karas & Thomson (2024) https://doi.org/10.1017/S0142716424000195 · Maas et al. (2008) https://doi.org/10.1044/1058-0360(2008/025)
- **Outcomes and features:** Chau & Huensch (2025) https://doi.org/10.1017/S0272263125000014 · Zielinski (2008) https://doi.org/10.1016/j.system.2007.11.004 · Hahn (2004) https://doi.org/10.2307/3588378 · Munro & Derwing (2006) https://doi.org/10.1016/j.system.2006.09.004
- **Bias:** Spence et al. (2022) https://doi.org/10.1177/01461672221130595 · Dragojevic & Giles (2016) https://doi.org/10.1111/hcre.12079 · Lev-Ari & Keysar (2010) https://doi.org/10.1016/j.jesp.2010.05.025
- **Presence:** Niebuhr (2018) https://www.isca-archive.org/speechprosody_2018/niebuhr18_speechprosody.pdf · Niebuhr (2019) https://www.isca-archive.org/interspeech_2019/niebuhr19c_interspeech.pdf
- **Scoring:** speechocean762 (Zhang et al. 2021) https://arxiv.org/abs/2104.01378 · GOPT (Gong et al. 2022) https://arxiv.org/abs/2205.03432

Full citations for the focused guides are in [references.bib](references.bib). How far each key source was checked is in [citation-checks.md](citation-checks.md).

## 3. Datasets and corpora

| Name | Contents | Licence | Link |
|---|---|---|---|
| speechocean762 | 5,000 sentences, 250 Mandarin speakers (half children), expert scores per sound, word and sentence | CC BY 4.0 on OpenSLR; the Hugging Face card says Apache-2.0. Check before shipping | https://www.openslr.org/101 |
| L2-ARCTIC | 24 non-native speakers, 6 first languages, about 27 hours, 150 utterances annotated per speaker | CC BY-NC 4.0 (non-commercial) | https://psi.engr.tamu.edu/l2-arctic-corpus/ |
| Edinburgh Accents of English | About 40 hours of conversation | CC BY-SA | https://datashare.ed.ac.uk/items/355c07b4-500d-4e80-8f12-225e646293c9 |
| Speech Accent Archive | Many accents reading "Please call Stella" | CC BY-NC-SA 4.0 | https://accent.gmu.edu/ |
| Common Voice | Large crowd-sourced speech, some accent tags | CC0; now distributed through Mozilla Data Collective. Check terms at download | https://mozilladatacollective.com/datasets?q=common+voice |
| AccentDB | Accented English | Not checked | https://accentdb.org/ |
| CMU ARCTIC | Prompt set used by L2-ARCTIC | Check before use | http://festvox.org/cmu_arctic/ |

## 4. Open-source tools and components

### 4.1 Alignment, speech-to-text and voice activity

| Tool | Licence | Use |
|---|---|---|
| Montreal Forced Aligner (MFA) | Code MIT; models CC BY 4.0 | Sound and word timing when text is known — https://github.com/MontrealCorpusTools/Montreal-Forced-Aligner |
| WhisperX | Code BSD-2; Whisper weights MIT; some alignment models CC BY-NC 4.0 (check) | Transcript and word timestamps for free speech — https://github.com/m-bain/whisperX |
| whisper.cpp | MIT | Local speech-to-text — https://github.com/ggml-org/whisper.cpp |
| faster-whisper | MIT | Faster local Whisper — https://github.com/SYSTRAN/faster-whisper |
| transformers.js | Apache-2.0 | In-browser models — https://github.com/huggingface/transformers.js |
| sherpa-onnx | Apache-2.0 | On-device speech models — https://github.com/k2-fsa/sherpa-onnx |
| ctc-forced-aligner | Not checked | Light alignment from CTC models — https://github.com/MahmoudAshraf97/ctc-forced-aligner |
| Silero VAD | MIT | Voice activity and pause detection — https://github.com/snakers4/silero-vad |

### 4.2 Pronunciation scoring and phoneme models

| Tool | Licence | Use |
|---|---|---|
| GOPT | BSD-3 | Reference neural pronunciation scorer with pretrained weights — https://github.com/YuanGongND/gopt |
| OpenPronounce | AGPL-3.0 from 0.5; MIT up to 0.4 | Self-hosted scoring; self-reported benchmark, test it — https://github.com/OpenPronounce/OpenPronounce |
| Kaldi GOP recipe | Apache-2.0 | GOP example — https://github.com/kaldi-asr/kaldi/tree/master/egs/gop_speechocean762 |
| wav2vec2 espeak phoneme model | Apache-2.0 | IPA-like sound output — https://huggingface.co/facebook/wav2vec2-lv-60-espeak-cv-ft |
| ZIPA | CC BY 4.0 | Phoneme model — https://huggingface.co/anyspeech/zipa-cr-s |

### 4.3 Pitch, prosody, voice quality and speed

| Tool | Licence | Use |
|---|---|---|
| Praat | GPL-3.0+ | Pitch, formants, intensity, jitter, shimmer, HNR — https://www.fon.hum.uva.nl/praat/ |
| Parselmouth (Praat for Python) | GPL-3.0+ (verify) | Script Praat measures in Python — https://github.com/YannickJadoul/Parselmouth |
| librosa | ISC | Audio and pitch basics — https://github.com/librosa/librosa |
| CREPE | MIT | Pitch tracking — https://github.com/marl/crepe |
| pitchy | 0BSD | Pitch tracking — https://github.com/ianprime0509/pitchy |
| SwiftF0 | Check repo licence | Small pitch tracker — https://arxiv.org/pdf/2508.18440 |
| openSMILE | Free for research and private use, not commercial | Avoid in an open-source product — https://github.com/audeering/opensmile |
| de Jong & Wempe script | Check terms | Automatic speech-rate script — https://pure.uva.nl/ws/files/4414196/53194_dejong_automaticfluency_totweb.pdf |

Because Praat and Parselmouth are GPL, call them as a separate local service if Accentio's app is not GPL. Keep GPL parts out of the distributed core.

### 4.4 Model voices for listening training (TTS) and dictionaries

| Tool | Licence | Note |
|---|---|---|
| Kokoro | Apache-2.0 | TTS voices — https://github.com/hexgrad/kokoro |
| Piper | piper1-gpl is GPL; some Piper voices are non-commercial | Check every voice — https://huggingface.co/rhasspy/piper-voices |
| espeak-ng | GPL-3.0 | Text-to-sounds — https://github.com/espeak-ng/espeak-ng |
| CMUdict | BSD-style | English word pronunciations — https://github.com/cmusphinx/cmudict |

No established, openly licensed minimal-pair list was found. Pairs can be generated from CMUdict, then checked.

## 5. Commercial scoring APIs

Prices are the list prices found in December 2026. Treat them as indicative.

| API | What it gives | Price found | Notes |
|---|---|---|---|
| Azure AI Speech Pronunciation Assessment | Accuracy, fluency, completeness, prosody; word, syllable and phoneme scores; error types | Billed as speech-to-text (about $1 per audio hour; another source about $1.32 real-time and $0.66 short-audio); prosody add-on about $0.30/hour; 5 free hours/month | 33 locales; Microsoft says correlation with human judges above 0.5; real-time audio not retained. Docs: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment |
| Speechace | Sound quality, "sound most like", stress, intonation | $0.008 per 15 s (Premium $0.0125); plans reported from $40/month | Vendor accuracy claims not independently verified — https://api-docs.speechace.com/ |
| SpeechSuper | Word, sentence and paragraph scoring; unscripted English | $0.004–$0.008 per request; $20/month minimum; unscripted English $0.030–$0.035 | Pricing from a competitor's list; verify — https://www.speechsuper.com/ |
| ELSA API | Pronunciation scoring | $0.008 per 15 s | From the same third-party list |

## 6. Listening, practice and existing apps

The "Gaps" column is an inference from listings and web pages. "None found" means a brief search found no study.

| Name | What it does | Price found (USD) | Evidence | Link |
|---|---|---|---|---|
| English Accent Coach | Researcher-built HVPT listening game (30 voices) | Not listed | Author reports it works; studies not checked | https://www.englishaccentcoach.com/ |
| BoldVoice | Video coaches, mouth diagrams, AI chat, short dailies | $149.99/yr | None found | https://apps.apple.com/app/id1567841142 |
| ELSA Speak | Phoneme-level scoring | $19.99/mo | Vendor page, internal | https://apps.apple.com/us/app/-/id1083804886 |
| Speechling | Shadowing, record and compare, human feedback | Free tier; from $19.99/mo | None found | https://speechling.com/pricing |
| Say It (Oxford) | Waveform, stress, model comparison (word level) | $105.99/yr | None found | https://apps.apple.com/us/app/-/id919978521 |
| Blue Canoe | Color Vowel system, daily plan | $9.99/mo | Vendor claims | https://apps.apple.com/us/app/-/id1243030457 |
| Yoodli | AI roleplay, delivery feedback (not accent training) | Free trial; from $8/mo | None found | https://yoodli.ai/pricing |
| Orai | Fillers, pace, lessons (no phoneme work) | $12.99/mo | None found | https://apps.apple.com/app/id1203178170 |
| Speeko | Warm-ups, roleplay (no accent work) | $24.99/mo | None found | https://apps.apple.com/us/app/-/id1071468459 |
| Poised | Live meeting feedback | Shutdown announced for 8 Oct 2026 | n/a | https://poised.com/ |
| PowerPoint Speaker Coach | Pace, pitch, fillers; rehearsal only | Free | None found | https://support.microsoft.com/en-us/powerpoint/rehearse-your-slide-show-with-speaker-coach |
| Constant Therapy | Clinical exercise library (stroke, brain injury) | In-app | Vendor cites 19 studies | https://apps.apple.com/app/id575764424 |
| Voice Tools | Live pitch and spectrogram, local | Free; $17.99 upgrade | None found | https://apps.apple.com/app/1447495900 |

Other practice tools (not analysed in this research):

- **YouGlish** — hear a word or phrase in many real voices: https://youglish.com
- **Forvo** — hear words said by native speakers: https://forvo.com

See [05-ai-providers-and-landscape.md](05-ai-providers-and-landscape.md) section 6 for the gap analysis and the crowded-market warning.

## 7. Open-source projects closest to Accentio

| Project | Licence | Note |
|---|---|---|
| mcp-server-pronunciation | MIT | Closest to the MCP idea: local transcription and drills; learner hints Korean only — https://pypi.org/project/mcp-server-pronunciation |
| voice-coach-mcp | MIT | Pitch, pronunciation, public speaking — https://github.com/FabianIMV/voice-coach-mcp |
| Pronunciada | Apache-2.0; model CC BY 4.0 | Very new, self-reported benchmarks — https://github.com/moglearn/pronunciada |
| OpenPronounce | AGPL-3.0 from 0.5; MIT up to 0.4 | Scoring engine — https://github.com/OpenPronounce/OpenPronounce |
| ai-pronunciation-trainer | AGPL-3.0 | Web UI, Python backend — https://github.com/Thiagohgl/ai-pronunciation-trainer |
| Mimora | MIT (uses GPL espeak) | Desktop repeat-and-score — https://github.com/vikonix/Mimora |

## 8. Reading passages

| Passage | Can we ship it? | Link |
|---|---|---|
| Comma Gets a Cure | Yes, free for any purpose if the copyright notice (Honorof, McCullough and Somerville, 2000) stays with it. Best choice | https://www.dialectsarchive.com/comma-gets-a-cure-2 |
| Please call Stella | The archive is non-commercial and share-alike. Ask before bundling | https://accent.gmu.edu/howto/ |
| Rainbow Passage | Widely used clinically; copyright status not confirmed | https://www.york.ac.uk/media/languageandlinguistics/documents/currentstudents/linguisticsresources/Standardised-reading.pdf |
| North Wind and the Sun | Common phonetics passage; licence of each wording not checked | — |
| Our own sentences | Safest, and can target each sound | See [training-plan.md](../training-plan.md) |

## 9. AI backend documentation

| Need | Official page |
|---|---|
| Claude Code headless | https://code.claude.com/docs/en/headless |
| Claude Code legal and compliance | https://code.claude.com/docs/en/legal-and-compliance |
| Codex non-interactive mode | https://developers.openai.com/codex/non-interactive-mode |
| Sign in with ChatGPT terms | https://openai.com/policies/sign-in-with-chatgpt-terms |
| OpenCode CLI | https://opencode.ai/docs/cli/ |
| OpenCode providers | https://opencode.ai/docs/providers |
| Antigravity CLI headless | https://antigravity.google/docs/cli/headless |
| OpenRouter API compatibility | https://openrouter.ai/docs/guides/features/compatibility |
| OpenRouter OAuth | https://openrouter.ai/docs/guides/overview/auth/oauth |
| Ollama | https://ollama.com |
| LM Studio | https://lmstudio.ai |
| vLLM | https://docs.vllm.ai |
| llama.cpp | https://github.com/ggml-org/llama.cpp |

## 10. Journals and authors to follow

**Journals:** Studies in Second Language Acquisition · Language Learning · TESOL Quarterly · Applied Linguistics · Language Teaching Research · System · ReCALL · Journal of the Acoustical Society of America (JASA) · Journal of Speech, Language, and Hearing Research (JSLHR) · American Journal of Speech-Language Pathology (AJSLP) · Journal of Voice · Speech Communication.

**Authors who appear most in this repo:** Kazuya Saito · Ron Thomson · Tracey Derwing · Murray Munro · John Levis · Takumi Uchihara · Yukari Suzukida · Pavel Trofimovich · Talia Isaacs · Oliver Niebuhr · James Flege. Search their names for newer work. Use the [replication atlas](https://forrt.org/flora-replication-atlas/) before quoting a famous effect.

## 11. Licences at a glance

- **Accentio's current repo licence is MIT** (see [LICENSE](../../LICENSE)). The draft in [05, section 8](05-ai-providers-and-landscape.md) recommended Apache-2.0 for its patent grant. That is an open decision; see [docs/decisions.md](../decisions.md).
- **Do not ship non-commercial data or weights:** L2-ARCTIC, Speech Accent Archive, openSMILE, some Piper voices, some alignment weights (MMS_FA), EpaDB.
- **Keep GPL code out of the distributed core** (Praat/Parselmouth, espeak-ng, piper1-gpl) or call it as a separate local service.
- **Check every model weight and dataset separately.** A permissive code licence does not cover the weights or data.
- **Record licences** in a `NOTICE` or `DATA_LICENSES` file when code starts.
