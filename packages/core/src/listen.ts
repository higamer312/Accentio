import type { Contrast } from './content.ts';

/** 1: one voice. 2: mixed voices. 3: phrases. 4: phrases with background noise. */
export type Level = 1 | 2 | 3 | 4;
export interface Trial {
  contrastId: string;
  word: string;
  foil: string;
  /** Which side of the contrast was spoken. */
  side: 'a' | 'b';
  voice: string;
  level: Level;
  /** Set at levels 3 and 4. */
  phrase?: number;
}
export interface Answer { trial: Trial; correct: boolean; at: string; probe?: boolean }
export interface Probe { correct: number; total: number }

const WINDOW = 20;
const UP = 0.85;
const DOWN = 0.7;
const LEARNED = 0.9;
export const PROBE_TRIALS = 24;
const VOICE_RUN = 10;

const pick = <T>(items: readonly T[], random: () => number): T => {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error('Nothing to pick from');
  return item;
};

/** Practice answers at this level since the learner last arrived at it, newest last. */
function currentRun(level: Level, answers: Answer[]): Answer[] {
  const practice = answers.filter((a) => !a.probe);
  const lastOther = practice.findLastIndex((a) => a.trial.level !== level);
  return practice.slice(lastOther + 1);
}

export function nextTrial(
  c: Contrast, level: Level, recent: Answer[], voices: string[], random: () => number,
): Trial {
  const run = currentRun(level, recent);
  const last = recent.slice(-WINDOW).map((a) => a.trial);
  let voicePool = voices;
  if (level === 1 && run.length > 0) {
    const current = run.at(-1)!.trial.voice;
    voicePool = run.length % VOICE_RUN === 0 ? voices.filter((v) => v !== current) : [current];
  }
  const items = level >= 3 ? c.phrases : c.pairs;
  const side = random() < 0.5 ? 'a' : 'b';
  const usable = voicePool.flatMap((voice) => items.map((item, index) => ({ voice, item, index })))
    .filter(({ voice, item, index }) => !last.some((t) =>
      t.voice === voice && t.word === item[side] && (level < 3 || t.phrase === index)));
  const { voice, item, index } = pick(usable, random);
  return {
    contrastId: c.id, word: item[side], foil: item[side === 'a' ? 'b' : 'a'], side, voice, level,
    ...(level >= 3 ? { phrase: index } : {}),
  };
}

export function nextLevel(level: Level, answers: Answer[]): Level {
  const recent = currentRun(level, answers).slice(-WINDOW);
  if (recent.length < WINDOW) return level;
  const share = recent.filter((a) => a.correct).length / WINDOW;
  if (share >= UP) return Math.min(4, level + 1) as Level;
  if (share < DOWN) return Math.max(1, level - 1) as Level;
  return level;
}

/** Two probes in a row at 90% or more, on voices never used in practice. */
export function isLearned(probes: Probe[]): boolean {
  const lastTwo = probes.slice(-2);
  return lastTwo.length === 2
    && lastTwo.every((p) => p.total >= PROBE_TRIALS && p.correct / p.total >= LEARNED);
}

/** The level to start at, worked out from every practice answer so far. */
export function levelFrom(answers: Answer[]): Level {
  const last = answers.findLast((a) => !a.probe);
  return last ? nextLevel(last.trial.level, answers) : 1;
}

/** Test with new voices once the learner reaches phrases, at most once a day. */
export function probeDue(level: Level, lastProbeAt: string | undefined, now: Date): boolean {
  return level >= 3 && (!lastProbeAt || now.getTime() - Date.parse(lastProbeAt) > 12 * 3_600_000);
}
