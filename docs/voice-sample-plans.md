# Can a plan be built from voice samples?

**Yes, if the recordings help choose and track exercises. No, if one clip is meant to diagnose an accent, score it reliably or judge how desirable it sounds.**

## What a recording can tell you

| From a recording | Trust it? | Use it to |
|---|---|---|
| Speaking rate and pauses | Yes, with about a minute of speech | Give feedback and track change |
| Average pitch and range | Yes, on a clean recording | Compare with your own past recordings |
| Which sounds are often wrong | Partly, over 20 to 50 attempts at each sound | Suggest targets, which the user then confirms |
| Overall pronunciation score | Partly | Show a rough trend |
| Word stress | Weakly. One standard model matched human raters at only r = .29 | Offer drills, not marks |
| Whether melody is "correct" | No. Many patterns are fine | Show the pitch line beside a model |
| Whether people understand you | Not directly | Use real listeners, with speech recognition as a hint |
| Personality, confidence or desirability | No | Leave it out |

If someone gets a sound wrong in 2 of 10 tries, the true error rate could be anywhere from 6% to 51%. After 100 tries it narrows to 13% to 29%. That is why one short clip is not enough.

## Do not let a chat model be the judge

- **It scores sounds badly.** GPT-4o's marks for individual sounds matched experts at about r = .21 to .25, compared with .61 to .69 for purpose-built models ([Wang et al. 2025, preprint](https://arxiv.org/abs/2503.11229)).
- **It can sound right and be wrong.** In a test of three AI models, 40% of judgements were coherent but incorrect. The models kept naming the same few sounds whatever the speaker's first language ([Wang & Sun 2026, preprint](https://arxiv.org/abs/2606.15325)).
- **Measurements help.** In the second study, giving the models measured pitch as text raised correct pitch judgements from about .18 to between .45 and .62.
- **Bad feedback is worthless.** Learners improved with feedback that was 66% accurate, but not at 33% ([Silpachai et al. 2024](https://hdl.handle.net/10125/73582)).

These tests used models that may since have been replaced, so retest before relying on them.

## The approach that looks realistic

1. **Record** six odd sentences, 30 to 50 short sentences rich in likely problem sounds, and 60 to 90 seconds of free talk. Do it on two days.
2. **Measure** on the user's device: pace, pauses, pitch, repeated sound errors and misheard words.
3. **Confirm.** Play each flagged sound beside a model. The user or a listener can overrule it.
4. **Plan.** Send the numbers and transcript to the user's AI, which picks exercises from a fixed, sourced library and explains them.
5. **Retest** every two to four weeks with new sentences, the same phone and the same room.

Sending text rather than audio also means that any AI can be used, including Claude, whose API does not accept audio.

## Prove this before building on it

- Do the automatic flags match what human listeners flag, for several accents?
- How much do scores move when the same person records twice in one day?
- Do people with a personal plan improve more than people with a standard one? No direct comparison was found.
