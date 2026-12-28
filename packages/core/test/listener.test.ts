import { expect, test } from 'vitest';
import { wordsHeard } from '../src/index.ts';

const target = 'Seven vets carried the wrong light.';
test.each([
  ['SEVEN VETS CARRIED THE WRONG LIGHT', 6, []],
  ['seven wets carried the long light', 4, ['vets', 'wrong']],
  ['seven vets carried wrong light', 5, ['the']],
  ['um, seven big vets carried the wrong light!', 6, []],
  ['', 0, ['seven', 'vets', 'carried', 'the', 'wrong', 'light']],
])('scores "%s"', (typed, correct, missed) => {
  expect(wordsHeard(target, typed)).toEqual({ correct, total: 6, missed });
});
test('ignores apostrophes', () => {
  expect(wordsHeard("Don't stop.", 'dont stop').correct).toBe(2);
});
