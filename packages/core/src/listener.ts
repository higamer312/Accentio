export interface Heard { correct: number; total: number; missed: string[] }

const words = (text: string) =>
  text.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);

/** How many words of the target the listener wrote down, in order. */
export function wordsHeard(target: string, typed: string): Heard {
  const want = words(target);
  const got = words(typed);
  // best[i][j]: longest match between want from i and got from j
  const best = Array.from({ length: want.length + 1 }, () => new Array<number>(got.length + 1).fill(0));
  for (let i = want.length - 1; i >= 0; i--) {
    for (let j = got.length - 1; j >= 0; j--) {
      best[i]![j] = want[i] === got[j]
        ? best[i + 1]![j + 1]! + 1
        : Math.max(best[i + 1]![j]!, best[i]![j + 1]!);
    }
  }
  const missed: string[] = [];
  let i = 0;
  let j = 0;
  while (i < want.length) {
    if (j < got.length && want[i] === got[j]) { i++; j++; }
    else if (j < got.length && best[i]![j + 1]! > best[i + 1]![j]!) j++;
    else missed.push(want[i++]!);
  }
  return { correct: want.length - missed.length, total: want.length, missed };
}
