// Makes the listening clips. Run once by a maintainer; learners never run this.
// Usage: npm install && node make-clips.mjs [voice ...]
import { KokoroTTS } from 'kokoro-js';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const content = join(dirname(fileURLToPath(import.meta.url)), '../../packages/content');
const read = (name) => JSON.parse(readFileSync(join(content, name), 'utf8'));
const contrasts = read('data/contrasts.json');
const speaking = read('data/speaking.json');
const voices = read('voices.json');

const wanted = process.argv.slice(2);
const all = wanted.length ? wanted : [...voices.train, ...voices.heldBack];

/** Kokoro is weak on very short text, so every word sits in a sentence. */
const jobs = all.flatMap((voice) => [
  ...contrasts.flatMap((c) => [
    ...c.pairs.flatMap((p) => [p.a, p.b]).map((w) => ({
      text: `The word is ${w}.`, file: `${voice}/${c.id}/${w}.mp3`,
    })),
    ...c.phrases.flatMap((p, i) => ['a', 'b'].map((side) => ({
      text: p.frame.replace('___', p[side]), file: `${voice}/${c.id}/phrase-${i}-${side}.mp3`,
    }))),
  ]),
  ...(voice === 'af_heart' || voice === 'bm_george'
    ? speaking.stressWords.map((w) => ({ text: `The word is ${w.word}.`, file: `${voice}/stress/${w.word}.mp3` }))
    : []),
].map((job) => ({ ...job, voice })));

const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
for (const { voice, text, file } of jobs) {
  const out = join(content, 'clips', file);
  if (existsSync(out)) continue;
  mkdirSync(dirname(out), { recursive: true });
  const wav = `${out}.wav`;
  await (await tts.generate(text, { voice, speed: 0.95 })).save(wav);
  const trim = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05';
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af',
    `${trim},areverse,${trim},areverse,loudnorm=I=-18:TP=-2`, '-ar', '24000', '-ac', '1', '-b:a', '40k', out]);
  rmSync(wav);
}
console.log(`${jobs.length} clips ready`);
