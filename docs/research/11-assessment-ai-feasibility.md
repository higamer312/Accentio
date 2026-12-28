# 11 — Can software score a voice sample? Feasibility, tools and limits

**Bottom line.** Yes, well enough to **rank, flag and coach**. It is **not** good enough to diagnose. Dedicated pronunciation scorers correlate with human raters at about **r = 0.6–0.8 at sentence level** and **0.4–0.65 per sound**; humans agree with each other at about **0.79–0.86**. General audio LLMs are worse than dedicated scorers, so the rule is: **compute scores from audio, use the LLM only to explain them and pick drills.**

## 1. How pronunciation scoring works

- **Goodness of Pronunciation (GOP)** (Witt & Young, 2000): compare how well the audio matches the expected sound versus other sounds. A high GOP score = the sound was clear.
- **Modern versions:** GOP-NN (ratio of expected sound to best other sound), CTC-based GOP, MaxLogit-GOP, and self-supervised models (wav2vec2 / HuBERT / Whisper) fine-tuned to predict human scores.

## 2. Accuracy numbers you can trust

| System | Benchmark | Correlation with human scores |
|---|---|---|
| Classic GOP baseline | speechocean762 | phoneme PCC **0.25**; with regression **0.45** |
| GOPT (Gong et al., 2022) | speechocean762 | phoneme **0.612**, word **0.549**, sentence **0.742**; word stress **0.291**; completeness **0.155** |
| Fine-tuned wav2vec2 / HuBERT (Korzekwa et al., 2022) | KESL / speechocean762 | GOP baseline 0.63 holistic; wav2vec2 **0.79**; HuBERT **0.82** |
| Microsoft hierarchical transformer | speechocean762 | **0.656** vs "human parity" **0.679** |
| Human–human ceiling | speechocean762 | adult utterance **0.789**, word **0.693**; children much lower (0.49 / 0.47) |
| Independent head-to-head (Cai et al., 2025, Duolingo data) | Duolingo English Test | humans ρ = **.86**; GOP .66; Whisper scorer .72; Azure pronunciation .75; Azure prosody .77; best trained scorer **.82** |

**Translation:** a good free pipeline can reach "useful coach" quality. It cannot fairly tell someone "your English is wrong". Accent is what these systems measure least well.

## 3. Commercial APIs (if we ever add an optional upgrade)

| API | What it gives | Price (list, Dec 2026) | Notes |
|---|---|---|---|
| **Azure AI Speech Pronunciation Assessment** | Accuracy, Fluency, Completeness, Miscue, Prosody; word, syllable and phoneme scores; error types (omission, insertion, mispronunciation, unexpected break, monotone) | Billed as speech-to-text (~$1/audio hour); prosody add-on ~$0.30/hour; 5 free hours/month | 33 locales; Microsoft states >0.5 Pearson with humans; needs 16 kHz+, one speaker, no mixed language |
| **SpeechSuper** | Word/sentence/paragraph scoring; phoneme scores; unscripted English with IELTS-style breakdown | $0.004–$0.008 per request; unscripted English $0.030–$0.035 | English, Chinese, German, French, Spanish, Japanese, Korean, Russian |
| **Speechace** | Phoneme quality, "sound most like" (substitution hint), syllable stress score, intonation | From $40/month for 5,000 short requests | Vendor claims (0.9 Pearson, 0.68 IELTS points) are **not independently verified** |

**Recommendation:** make the free local pipeline the default. Offer cloud scoring only as an optional "second opinion", with a clear privacy note.

## 4. Open-source stack and licences

| Tool | Licence | Use |
|---|---|---|
| **Montreal Forced Aligner (MFA)** | Code MIT; published models CC BY 4.0 | Sound and word timing when you know the text |
| **WhisperX** | Code BSD-2; Whisper weights MIT; some alignment models are CC BY-NC 4.0 (check!) | Transcript + word timestamps for unscripted speech |
| **Gentle** | MIT | English forced alignment (Kaldi) |
| **Praat / Parselmouth** | Praat GPL-3.0+; Parselmouth reports GPL-3.0+ (verify) | Pitch, formants, intensity, jitter, shimmer, harmonics-to-noise ratio, speech rate |
| **GOPT** | BSD-3 | Reference neural pronunciation scorer with pretrained weights |
| **Kaldi GOP recipe** | Apache-2.0 | GOP-NN example |

Because Praat/Parselmouth are GPL, call them as a **separate local service** if Accentio's app is not GPL.

## 5. What speech LLMs can and cannot do

- **Cannot score reliably.** GPT-4o zero-shot scoring is worse than dedicated methods. Zero-shot speech LLMs match human scores exactly only **23–26%** of the time, and they **inflate** scores (by about 1.6 points).
- **Can coach.** When the model is given the computed scores and forced-alignment details, helpfulness ratings rose from **3.04 to 3.83** (Zhong et al., 2024).
- **Learning studies are mixed.** Some chatbot studies show gains (for example 19.07 vs 13.43 on a post-test); a 2024 study of "Pronounce" vs Gemini chatbots found **no significant group-level comprehensibility gains**. Feedback quality and grounding decide the result.
- **Design rule:** the score always comes from audio analysis. The LLM only explains, prioritises and generates drills. Never let it invent numbers.

## 6. Can a voice sample identify your first language and your error pattern?

**Partly, and honestly:**

- **L2-ARCTIC corpus:** 24 non-native speakers from 6 first languages (Arabic, Hindi, Korean, Mandarin, Spanish, Vietnamese), ~27 hours, 150 utterances per speaker annotated with substitutions, deletions and additions. This is a realistic training and validation base (~10 minutes of labelled errors per speaker).
- **First-language guess:** 6-way classification reaches **81.4%** accuracy — but on only 24 speakers and with a closed set. Treat it as a **prior, not a fact** ("based on your accent, these sounds are often hard for speakers of Hindi — let's check yours").
- **Error patterns are real and measurable.** For example, a Praat-annotated analysis of Arabic learners found consistent errors with published frequencies; speaker-level error tendencies can be diagnosed from forced-alignment output.
- **ASR bias is the main trap.** Word error rates are 10–15% higher for non-native speech; accented English can reach 30–50% WER vs 2–8% for native speech. Language-ID models misclassify second-language speech as the speaker's first language. **Never show raw "recognition error" as a pronunciation score.**

### Free MVP analysis pipeline

1. **Ingest:** 16 kHz mono, voice-activity detection, duration check, "quiet room, one speaker" hint.
2. **Align:** MFA (scripted text) or WhisperX (unscripted).
3. **Score sounds:** a wav2vec2/HuBERT phoneme model -> GOP-NN / MaxLogit-GOP per phoneme; best-matching other phoneme = probable substitution ("you said /t/ for /θ/").
4. **Calibrate:** train a small regressor on **speechocean762** (GOPT-style). Expect ≈0.6–0.75 sentence correlation, ≈0.4–0.6 phoneme correlation. Say so.
5. **Prosody and fluency:** Praat/Parselmouth — pitch range, pitch floor, syllable rate, pause ratio, loudness variation, jitter/shimmer/HNR for voice quality only.
6. **Aggregate:** count errors per sound class and per L1-typical pattern -> "your /θ/ and /ð/ are consistent; your word stress is the bigger cost".
7. **First-language guess (optional):** closed-set classifier, shown with low confidence.
8. **Coach layer:** LLM turns these numbers into 2–3 plain-language priorities and today's drills.

## 7. What this means for Accentio

- **"Plan from a voice sample" is realistic** if it is a *prioritisation*, not a diagnosis: reading passage + a short unscripted answer -> sound errors, stress errors, rate, pauses, pitch range -> top 2 targets.
- **Phoneme-level scoring is the hardest part.** Start with **prosody and fluency metrics**, which are reliable and cheap (pitch range, rate, pauses, volume), then add phoneme scoring.
- **Never show a single "accent score".** Show target-specific accuracy and progress.
- **Record the limits in the UI.** "This is an estimate from audio analysis, not a medical or official test."

## Key papers and docs

- Witt, S. M., & Young, S. J. (2000). *Speech Communication, 32*(3), 171–189. https://www.sciencedirect.com/science/article/pii/S0167639399000448
- Zhang, J., et al. (2021). speechocean762. https://arxiv.org/html/2104.01378
- Gong, Y., et al. (2022). GOPT. https://arxiv.org/html/2205.03432
- Korzekwa, D., et al. (2022). https://arxiv.org/html/2204.03863v1
- Cai, et al. (2025). *Language Learning*. https://onlinelibrary.wiley.com/doi/full/10.1111/lang.70000
- Zhong, et al. (2024). Interspeech 2024. https://www.isca-archive.org/interspeech_2024/zhong24b_interspeech.pdf
- L2-ARCTIC corpus. https://psi.engr.tamu.edu/l2-arctic-corpus
- Azure Pronunciation Assessment docs. https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment
- Montreal Forced Aligner. https://github.com/MontrealCorpusTools/Montreal-Forced-Aligner
- WhisperX. https://github.com/m-bain/whisperX
