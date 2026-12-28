# Speech technology: what can be measured from a voice sample

Checked 28 December 2026. Research only, no code.

**Evidence labels**
- **Strong:** meta-analysis, or several independent studies.
- **Moderate:** one peer-reviewed study or a well-used public benchmark.
- **Weak:** preprint, vendor or project self-report, forum answer, or third-party summary.
- **Docs:** official documentation or licence page. It shows what is offered, not that it works well.

Numbers come from page reads and search results through an automated fetch tool. Several pages were cut off or blocked. Re-check any number before it goes into product copy.

## 1. Can we build a plan from voice samples?

**Yes, a useful one, if it stays narrow.** It is realistic to measure a few things, compare the learner with their own baseline, and choose drills. It is not realistic to diagnose an accent, give a trustworthy single score, or judge every sound from one short clip.

| What | How reliable | How much audio | Use it for |
|---|---|---|---|
| Speaking rate, articulation rate | Good | Estimate settles around 9 s ([study](https://revistas.gel.org.br/rg/article/view/1810), abstract only, Moderate). Use 60 s or more in practice | Feedback and tracking |
| Pauses (count, length, mid-clause) | Good for detection. Mid-clause pauses relate more to perceived fluency ([Suzuki 2021](https://yuichisuzuki.net/wp-content/uploads/2023/04/Suzuki-2021-LL.pdf), citing others) | 60 s or more (my estimate) | Feedback and tracking |
| Average pitch and pitch range | Good on a clean recording | Long-term values settle within about 30 s of reading ([Arantes 2014](https://www.isca-archive.org/speechprosody_2014/arantes14_speechprosody.pdf), Moderate) | Tracking. Not a target on its own |
| Which sounds are often wrong | Fair when pooled over many attempts. Poor for one attempt | 20 to 50 or more attempts per sound (see below) | Picking drills |
| Overall pronunciation score | Fair | Several sentences | Rough trend only |
| Word stress | Poor to fair. A standard model correlates only 0.29 with raters ([GOPT](https://sls.csail.mit.edu/archives/root/publications/2022/YGong2_ICASSP-2022.pdf), Moderate) | Targeted words | Listen-and-compare drills, soft feedback |
| Intonation "correctness" | Poor. Many contours are acceptable | n/a | Imitation with a pitch overlay, no score |
| Voice quality (jitter, shimmer, HNR, CPP) | Good on sustained vowels in controlled conditions. Sensitive to mic and noise | Sustained vowel, fixed mic distance | Self-comparison only, never diagnosis |
| Intelligibility to real people | Cannot be measured directly. Speech recognition is a rough stand-in | n/a | A "was I understood?" check, plus human listeners now and then |
| "Attractiveness" of an accent | Not measurable in a way I would trust | n/a | Leave to the accent research file |

**Why one clip is not enough for sounds.** These are 95% intervals (Wilson, standard statistics, computed here) for a sound's error rate:

| Attempts | If 2 in 10 observed wrong | If 5 in 10 observed wrong |
|---|---|---|
| 10 | 6% to 51% | 24% to 76% |
| 20 | 8% to 42% | 30% to 70% |
| 50 | 11% to 33% | 37% to 63% |
| 100 | 13% to 29% | 40% to 60% |

This only covers sampling noise. Scoring-model errors add more.

### A realistic first version (my proposal, not tested)

1. **Baseline, about 5 to 8 minutes:** one reading passage, 30 to 50 short sentences that repeat the hard sounds, 60 to 90 s of free talk, and one held "ah". Repeat on a second day.
2. **Measure in ordinary code, on the device:** rate, pauses, pitch range, per-sound flags, and words the recogniser missed.
3. **Ask the learner to confirm:** play back each flagged sound next to a model. They or a human can overrule it.
4. **Give the language model numbers and text, not audio.** It writes the plan and chooses drills. This also works with any text-only model (Claude, ChatGPT, OpenCode, OpenRouter).
5. **Show a sound as a problem only after it recurs** across many attempts and both days.
6. **Re-test every 2 to 4 weeks** with the same mic, room and passage, plus some unseen sentences so memorising doesn't look like progress.

## 2. Pronunciation scoring

### Methods and papers

| Item | What it shows | Evidence |
|---|---|---|
| [GOPT](https://sls.csail.mit.edu/archives/root/publications/2022/YGong2_ICASSP-2022.pdf) (2022) | Correlation with 5 expert raters on speechocean762: sound 0.61, word total 0.55, stress 0.29, sentence total 0.74 | Moderate |
| [Segmentation-free GOP](https://arxiv.org/abs/2507.16838) | Newer scoring that does not need hard sound boundaries | Weak (preprint, not read in full) |
| [Local scoring on a gaming PC](https://arxiv.org/html/2610.26406v2) (2026) | Rank correlation 0.87 to 0.89 on 305 recordings, above Azure (0.63 to 0.76). Needed about 22 GiB RAM and ran slower than real time | Weak (preprint, leaders picked after the fact) |
| [OpenPronounce](https://github.com/OpenPronounce/OpenPronounce) | Self-hosted, runs on CPU. Claims 0.85 for adults reading known text. Only English was checked against raters. AGPL-3.0 from 0.5, MIT up to 0.4 | Weak (self-report). Try it first, verify the claim |

Most benchmark data is read speech from limited first languages. speechocean762 is all Mandarin speakers, half children. Do not assume these numbers hold for another learner.

### Alignment and phoneme models

| Tool | Licence | Note |
|---|---|---|
| [Montreal Forced Aligner](https://github.com/MontrealCorpusTools/Montreal-Forced-Aligner) | MIT | Python and Kaldi, server or desktop. Check model licences separately |
| [WhisperX](https://github.com/m-bain/whisperX) | BSD-2-Clause | Word timestamps |
| [ctc-forced-aligner](https://github.com/MahmoudAshraf97/ctc-forced-aligner) | Not checked | Light alignment from CTC models |
| [wav2vec2 espeak phoneme model](https://huggingface.co/facebook/wav2vec2-lv-60-espeak-cv-ft) | Apache-2.0 | Outputs IPA-like sounds. [ONNX copy](https://huggingface.co/KXRM/wav2vec2-lv-60-espeak-cv-ft-onnx) exists |
| [Aligner comparison](https://arxiv.org/pdf/2406.19363) (2024) | paper | Read before choosing an aligner (not read in full) |

From general knowledge, not checked today: espeak-ng, often used to turn text into sounds, is GPL. CMUdict is a permissive alternative for English.

### Commercial APIs

| Service | Price found | Notes | Evidence |
|---|---|---|---|
| [Azure Pronunciation Assessment](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment) | About $1.32 per audio hour real-time, $0.66 short-audio ([forum answer](https://learn.microsoft.com/en-us/answers/questions/5608069/pricing-and-usage-of-pronunciation-assessment-feat)). Free tier 5 hours a month ([pricing](https://azure.microsoft.com/en-us/pricing/details/speech/), amounts did not render) | Sound, word and sentence scores, reading or free talk. Prosody and IPA names are en-US only | Price Weak, features Docs |
| [Speechace](https://api-docs.speechace.com/other-resources/faqs) | $0.008 per 15 s (Premium $0.0125). [Plans](https://api.toneperfect.app/blog/best-pronunciation-assessment-apis-2026/) reported from $40 a month | No accuracy figures published | Docs, plans Weak |
| SpeechSuper | $20 a month minimum, $0.004 to $0.008 per request | [Competitor's list](https://api.toneperfect.app/blog/best-pronunciation-assessment-apis-2026/) | Weak |
| ELSA API | $0.008 per 15 s | Same list | Weak |

Azure [says](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/speech-service/pronunciation-assessment/characteristics-and-limitations-pronunciation-assessment) its correlation with human judges is above 0.5. A [third-party comparison](https://arxiv.org/pdf/2503.11229) reports 0.62 (word) and 0.78 (sentence) on speechocean762. Ten minutes a day is about 5 hours a month, so one learner could fit in Azure's free tier.

## 3. Stress, intonation, pitch, pace, pauses, voice quality

| Tool or finding | Note | Evidence |
|---|---|---|
| [Parselmouth](https://github.com/YannickJadoul/Parselmouth) (Praat in Python) | GPL-3.0 or later, which affects the app's licence | Docs |
| [openSMILE](https://github.com/audeering/opensmile) | Free for research and private use, **not** for commercial products. Avoid in an open-source app | Docs |
| [SwiftF0](https://arxiv.org/pdf/2508.18440) pitch tracker | Very small (about 96k parameters), holds up in noise. Check its repo licence | Weak (authors' own benchmark) |
| [Pitch tracker benchmark](https://github.com/lars76/pitch-benchmark) | Compare trackers yourself | Weak |
| [Automatic speech-rate script](https://pure.uva.nl/ws/files/4414196/53194_dejong_automaticfluency_toweb.pdf) (de Jong and Wempe) | Matches human syllable counts, r = 0.71 to 0.88. Tested on Dutch | Moderate |
| [Smartphone voice measures](https://pmc.ncbi.nlm.nih.gov/articles/PMC12379677/) | iPhone 13 Pro and Pixel 6 matched a lab mic on sustained vowels at 2.5 cm (r above 0.9). Noise hurt. A cheap headset keeps distance constant | Moderate. Vowels only |
| [Lexical stress detection](https://assets.amazon.science/6b/0a/9769868946e0827b0bf5c3c7cd01/detection-of-lexical-stress-errors-in-non-native-l2-english-with-data-augmentation-and-attention.pdf) | Research-grade, not a solved product feature | Moderate (not read in full) |

**What matters for being understood**

| Finding | Evidence |
|---|---|
| [Saito 2021 meta-analysis](https://discovery.ucl.ac.uk/id/eprint/10125305/1/tesq.3027.pdf): comprehensibility relates similarly to sounds (r = .64), prosody (.59) and fluency (.55). Accentedness relates most to sounds (.79) | Strong |
| Same paper: training improved comprehensibility (d about 0.57 to 0.69). Sound or prosody training did not reliably reduce accentedness | Strong |
| [ASR practice meta-analysis](https://www.cambridge.org/core/journals/recall/article/effectiveness-of-automatic-speech-recognition-in-eslefl-pronunciation-a-metaanalysis/A915444CF252B61D14961D2FE733822D): g = 0.69 over 15 studies. Explicit correction 0.86 vs indirect 0.50. Sounds 0.82 vs prosody 0.37. Programs of 1 to 4 weeks showed almost nothing (0.07, from only 3 results), 5 to 8 weeks 1.01 | Strong overall, subgroups thin |

So: train understandability as the main goal, give explicit corrections, and plan for at least 5 weeks.

## 4. Speech recognition as an intelligibility check, and accent bias

| Finding | Evidence |
|---|---|
| [JASA 2026](https://pubs.aip.org/asa/jasa/article/160/4/3477/3407283/Whisper-automatic-speech-recognition-and-humans): Whisper, like people, did worse on Spanish-accented English. Unlike people, it leaned on context even in nonsense sentences and struggled oddly with single words | Moderate |
| [Whisper on non-native Arabic](https://www.sciencedirect.com/science/article/pii/S1877050926000803): error rate tracked human intelligibility only weakly (about 3% of variance). Arabic, so only indicative | Moderate |
| [WER as a pronunciation proxy](https://doi.org/10.1075/jslp.25012.won) in young learners | Not read |
| [Whisper across accents](https://pubs.aip.org/asa/jel/article/4/2/025206/3267247/Evaluating-OpenAI-s-Whisper-ASR-Performance): accuracy differs by accent and speaker traits | Moderate (not read in full) |

**Design rule:** a correct transcript does not prove the pronunciation was good, because the model guesses from context. A wrong transcript does not prove it was bad, because of accent bias and noise. Use isolated words and low-predictability sentences, and treat the result as a hint. Test this on your own recordings.

## 5. Audio-capable language models as judges

| Finding | Evidence |
|---|---|
| [GPT-4o on speechocean762](https://arxiv.org/pdf/2503.11229): sound-level correlation 0.21 to 0.24, sentence 0.44 to 0.50, far below trained models. About 41 to 48% of outputs went unscored | Weak (preprint, older model) |
| [Qwen2-Audio zero-shot](https://arxiv.org/html/2601.16230): correlation 0.05 to 0.21, and it over-rated poor speech | Weak |
| [LLM L2 feedback study](https://arxiv.org/html/2606.15325v1) (June 2026, Gemini 3.0 Flash, GPT-4o, Qwen 3.5 Omni): explanations often sounded coherent but were wrong (39.6% of cases). Sound advice defaulted to stereotypes whatever the first language. Giving measured pitch as text improved pitch judgements a lot | Weak (preprint, but directly relevant) |

**Conclusion:** do not let a model listen and score on its own. Measure first, then let it explain the measurements. Newer models may do better, and I found no independent test of the latest ones.

| Audio input | Price or status |
|---|---|
| [OpenAI](https://developers.openai.com/api/docs/pricing?latest-pricing-expanded=true) | gpt-6.3-astra audio $8 per 1M tokens (about 1,200 a minute, so about 1 cent). gpt-audio-1.5 $32. Live transcription $0.017 a minute |
| [Gemini](https://ai.google.dev/gemini-api/docs/pricing) | 2.5 Flash audio $1 per 1M tokens, 3.1 Flash-Lite $0.50. Free tier exists, **but free-tier content is used to improve Google's products** |
| [OpenRouter](https://openrouter.ai/docs/guides/overview/multimodal/audio) | Accepts base64 audio for models that support it |
| [Claude API](https://platform.claude.com/docs/en/api/messages/create) | I saw no audio input type on the page, which was only partly expanded. The providers research should confirm |

## 6. Datasets and reading passages

| Dataset | Size and content | Licence |
|---|---|---|
| [speechocean762](https://www.openslr.org/101) | 5,000 sentences, 250 Mandarin speakers, expert scores per sound, word and sentence | CC BY 4.0 |
| [L2-ARCTIC](https://psi.engr.tamu.edu/l2-arctic-corpus/) | 24 speakers, 6 first languages (Hindi, Korean, Mandarin, Spanish, Arabic, Vietnamese) | CC BY-NC 4.0, non-commercial |
| [Edinburgh Accents of English](https://datashare.ed.ac.uk/items/355c07b4-500d-4e80-8f12-225e646293c9) | About 40 hours of conversation | CC BY-SA |
| [Speech Accent Archive](https://accent.gmu.edu/howto/) | Many accents reading "Please call Stella" | CC BY-NC-SA 4.0 |
| [Common Voice](https://mozilladatacollective.com/datasets?q=common+voice) | Large crowd-sourced speech, some accent tags | CC0. Now distributed through Mozilla Data Collective, check terms at download |
| [AccentDB](https://accentdb.org/) | Accented English | Not checked |

| Passage | Can we ship it? |
|---|---|
| [Comma Gets a Cure](https://www.dialectsarchive.com/comma-gets-a-cure-2) | Yes, free for any purpose if the copyright notice (Honorof, McCullough and Somerville, 2000) stays with it. Best choice |
| Please call Stella | The archive is non-commercial and share-alike. Ask before bundling |
| [Rainbow Passage](https://www.york.ac.uk/media/languageandlinguistics/documents/currentstudents/linguisticsresources/Standardised-reading.pdf) | Widely used clinically. I did not confirm its copyright status |
| North Wind and the Sun | Common phonetics passage. Licence of each wording not checked |
| Our own sentences | Safest, and can target each sound |

## 7. What runs locally or in a browser

| Task | Option |
|---|---|
| Speech to text | [Whisper in the browser](https://github.com/tanpreetjolly/browser-whisper) (WebGPU, with a slower fallback). [Parakeet](https://build.nvidia.com/nvidia/parakeet-tdt-0_6b-v2/modelcard) for local servers (check the licence on the card) |
| Sounds | wav2vec2 phoneme model as ONNX. Browser speed and download size need a test |
| Voice activity and pauses | [Silero VAD](https://github.com/snakers4/silero-vad) (check licence) |
| Pitch | A small tracker such as SwiftF0, or a classic autocorrelation method |
| Browser built-in recognition | [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) often **sends audio to a server**. On-device mode has limited support |

## 8. Privacy

| Point | Source |
|---|---|
| Azure says real-time audio, including pronunciation assessment, is processed in memory and not retained | [Microsoft](https://learn.microsoft.com/legal/cognitive-services/speech-service/speech-to-text/data-privacy-security) |
| OpenAI does not train on API data by default. Transcription endpoints keep no abuse-monitoring data. Retention differs on other endpoints | [OpenAI](https://developers.openai.com/api/docs/guides/your-data) |
| Gemini free tier is used for product improvement, paid is not | [Google](https://ai.google.dev/gemini-api/docs/pricing) |
| Voice can be personal or biometric data. EU guidance on voice assistants is the starting point, and Illinois BIPA covers voiceprints. Get legal advice before hosting other people's recordings | [EDPB guidelines](https://www.edpb.europa.eu:443/system/files/2021-07/edpb_guidelines_202102_on_vva_v2.0_adopted_en.pdf) (not read in full) |

**Suggested default:** keep recordings on the device, make any cloud scoring opt-in and name the provider, offer delete and export, and never compute a voiceprint.

## 9. Open questions to test with your own voice

1. Do OpenPronounce or the phoneme model flag the same sounds that a human listener flags?
2. Do scores stay stable when the same passage is recorded twice on one day? That is the noise floor. I found no source that gives it for this setup.
3. Does Azure agree with the free options closely enough to skip it?
4. Which sounds matter for your first language and accent goal? (Accent research file.)
