# How the app measures a talk

After a free talk of 20 seconds or more, the website shows pace, pauses and pitch range. The learner counts fillers. The sound is measured in the browser and is never sent anywhere. The code is [`packages/core/src/measure.ts`](../packages/core/src/measure.ts).

These numbers describe a talk. They are not a score, and they are never added together.

## What is measured

| Measure | How | Based on |
|---|---|---|
| **Pace** | Loudness peaks between 200 and 1,000 Hz, where vowels are strong, divided by the time from first to last sound | The idea in [de Jong & Wempe 2009](https://doi.org/10.3758/brm.41.2.385) (not read in full). The band and the 1 dB dip are ours |
| **Pauses** | Silence of 0.25 seconds or more, 25 dB below the loud parts | **Design choice** |
| **Pitch range** | Distance from the 10th to the 90th percentile of pitch, in semitones, after removing octave jumps | [pitchy](https://github.com/ianprime0509/pitchy) finds the pitch. The percentiles follow [file 09](research/09-voice-pitch-and-presence.md) |
| **Fillers** | The learner taps for each one while listening back | The method people were trained with in [Mancuso & Miltenberger 2016](https://doi.org/10.1002/jaba.267) (not read in full) |

The app says why it cannot measure a recording that is too short, too quiet or too noisy. It does not guess.

## How accurate it is

Tested on 30 December 2026 with 80 stretches of about 45 to 60 seconds from 40 readers in [LibriSpeech test-clean](https://www.openslr.org/12) (CC BY 4.0). No audio from it is in this repository. The settings were chosen on 20 readers. The table shows the other 20.

| Measure | Compared with | Typical difference | Nine in ten were within |
|---|---|---|---|
| Pace | Syllables counted from the transcript | 5% on average (r = .94) | 12% |
| Middle pitch | Praat | 0.3 semitones | 0.9 |
| Pitch range | Praat | 0.35 semitones | 1.6 |

- Two of the 80 recordings were refused as too noisy. Both were from the tuning half.
- After compression like the one browsers use (Opus, 20 recordings), pace and pitch range were about as accurate. Middle pitch was less steady (nine in ten within 2.8 semitones), and the app does not show it.
- Pauses were tested only on made-up sound with known gaps.

**Not tested:** free talk, Indian English or any other specific accent, and phone microphones in ordinary rooms. LibriSpeech is people reading aloud, mostly American.

## When the app says something changed

The same reader's two stretches differed by less than this, nine times out of ten:

| Measure | Difference seen | The app mentions a change above |
|---|---|---|
| Pace | 0.52 syllables a second | 0.5 |
| Pauses | 8.2 a minute | 8 |
| Pitch range | 3.4 semitones | 3.5 |

So the app compares a talk with the middle of the last ten, after at least three, and calls anything smaller "about your usual". Free talk probably varies more than reading, so these limits may be too tight. That is a guess.

## Why there is no automatic filler count

Speech recognition tends to tidy up speech. In a small test, eight computer-made sentences with 20 fillers went through Whisper base.en. It wrote down 10 of the 20. A wrong count would be worse than none, and noticing fillers yourself is the practice that was studied.

A written transcript is left for phase 3, where the AI coach needs it.
