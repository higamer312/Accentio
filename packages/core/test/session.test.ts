import { expect, test } from 'vitest';
import { advance, canResume, type Session, stepMinutes } from '../src/index.ts';

const start: Session = {
  id: 's', contrastId: 'v-w', startedAt: '2027-01-01T08:00:00.000Z', minutes: 12, step: 'listen', done: false, resting: false,
};
test('the steps add up to the promised minutes', () => {
  expect(stepMinutes(12)).toEqual({ listen: 4, say: 3, stress: 2, use: 2, redo: 1 });
  expect(stepMinutes(16)).toEqual({ listen: 8, say: 3, stress: 2, use: 2, redo: 1 });
});
test('walks through every step, then finishes', () => {
  let s = start;
  const seen = [s.step];
  while (!(s = advance(s)).done) seen.push(s.step);
  expect(seen).toEqual(['listen', 'say', 'stress', 'use', 'redo']);
});
test('a resting voice only listens', () => {
  expect(advance({ ...start, resting: true }).done).toBe(true);
});
test('can be resumed for twelve hours', () => {
  expect(canResume(start, new Date('2027-01-01T19:59:00Z'))).toBe(true);
  expect(canResume(start, new Date('2027-01-01T20:00:00Z'))).toBe(false);
  expect(canResume({ ...start, done: true }, new Date('2027-01-01T09:00:00Z'))).toBe(false);
});
