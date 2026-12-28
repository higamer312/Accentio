# Listening clips

`make-clips.mjs` makes every clip in `packages/content/clips`. Learners never run it. Run it after you change a word, a phrase or a voice.

```
cd tools/voices
npm install
node make-clips.mjs            # all voices; skips clips that exist
node make-clips.mjs af_heart   # one voice
```

It needs `ffmpeg` and downloads the Kokoro model (about 330 MB) the first time. To remake a clip, delete it first.

The voices are the 15 English Kokoro voices that its authors rate C or better. Twelve are for practice. Three (`heldBack` in `packages/content/voices.json`) are only for tests, so a test shows whether the skill carries over to a new voice.

## Ear check

**Status: not done yet.** A computer voice can say a word unclearly, and a learner would then learn the wrong thing.

1. Two people who hear these sounds easily open the site with `#ear-check` at the end of the address.
2. Each hears 60 clips per contrast and saves the result file.
3. Add the two results together. Remove every voice under 95% from `voices.json`. Listen to each missed word again and remake or remove it.
4. If fewer than 8 practice voices are left, stop and choose another source of voices.
5. Save the combined numbers here, without anyone's name.
