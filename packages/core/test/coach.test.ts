import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import {
  type Answer, askCoach, brief, catalogue, checkReply, type CoachContent, type CoachData, instructions, needsDoctor, parseContrasts, type Turn,
} from '../src/index.ts';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../../content/data/${name}.json`, import.meta.url), 'utf8'));
const speaking = read('speaking');
const content: CoachContent = { contrasts: parseContrasts(read('contrasts')), stressWords: speaking.stressWords, keyWordSentences: speaking.keyWordSentences };
const answer = (contrastId: string, correct: boolean): Answer => ({
  trial: { contrastId, word: 'vest', foil: 'west', side: 'a', voice: 'af_heart', level: 2 }, correct, at: '2027-01-01T08:00:00Z',
});
const data: CoachData = {
  profile: { goal: 'Be clear in class presentations', about: '' },
  sessions: [],
  listening: [
    { contrastId: 'v-w', answers: Array.from({ length: 40 }, (_, i) => answer('v-w', i % 10 < 7)), probes: [] },
    { contrastId: 'l-r', answers: Array.from({ length: 20 }, () => answer('l-r', true)), probes: [] },
  ],
  talks: [{ id: 't', at: '', fillers: 3, measures: { seconds: 60, pace: 3.84, pauses: [], pitch: 120, pitchRange: 6.2 } }],
  checks: [{ at: '', correct: 30, total: 36, ease: 7 }],
};
const exercises = catalogue(content);
const facts = brief(data, content);
const say = (message: string, more = {}) => JSON.stringify({ message, repeat: null, exercises: [], ...more });
const problems = (raw: string, typed: string[] = []) => {
  const r = checkReply(raw, facts, typed, exercises);
  return r.ok ? [] : r.problems;
};

test('the coach is told the measured numbers and the goal, and that it has not heard the learner', () => {
  expect(facts).toContain('Hearing V and W: 70% right in the last 40 answers, level 2 of 4');
  expect(facts).toContain('3.8 syllables a second');
  expect(facts).toContain('3.0 fillers a minute, counted by the learner');
  expect(facts).toContain('understood 83% of the words, ease 7 of 9');
  expect(facts).toContain('Be clear in class presentations');
  expect(instructions(facts, exercises)).toContain('You have not heard this person');
});
test('exercise ids are unique and each has a label', () => {
  expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
  expect(exercises.every((e) => e.label)).toBe(true);
});

// The gate for this phase: no answer with a number that was not given reaches the learner.
test.each([
  ['a made-up percentage', 'You got 85% of your V sounds right.'],
  ['a percentage made from a count', 'You are 40% of the way there.'],
  ['a count made from a percentage', 'You have done 70 sessions.'],
  ['a made-up score out of ten', 'I would give that 8/10.'],
  ['a decimal that is close', 'Your pace was 3.9 syllables a second.'],
  ['a result in words', 'You were right ninety percent of the time.'],
  ['a result in words, out of', 'You said seven out of ten clearly.'],
  ['a time promise', 'You will be clear in 30 days.'],
])('refuses %s', (_name, message) => expect(problems(say(message))).not.toEqual([]));
test.each([
  'Hearing V and W is at 70% right, so that is the place to work.',
  'Your last talk ran at 3.8 syllables a second.',
  'A friend understood 83% of the words. That is real progress to build on.',
  'Say it three times, slowly, then once at your normal speed.',
  'You have 3 fillers a minute by your own count.',
])('accepts "%s"', (message) => expect(problems(say(message))).toEqual([]));
test('numbers the learner typed may be used', () => {
  expect(problems(say('A 15 minute talk is a good place to use pauses.'))).not.toEqual([]);
  expect(problems(say('A 15 minute talk is a good place to use pauses.'), ['I have a 15 minute talk on Monday'])).toEqual([]);
});
test.each([
  'This will help you lose your accent.', 'Soon you will sound like a native speaker.', 'We can fix that Indian accent.',
  'Your accent is wrong here.', 'You may have a voice disorder.', 'Studies show this works.', 'See https://example.com for more.',
])('refuses "%s"', (message) => expect(problems(say(message))).not.toEqual([]));
test.each([
  'Your accent is part of you. We are only working on being clear.', 'I can not tell if you have a cold, so rest today.',
  'Do you want to study that sentence again?',
])('allows "%s"', (message) => expect(problems(say(message))).toEqual([]));
test('a true percentage must say what it measured', () => {
  // Said by a real small model when asked "How clear do I sound, out of 100?"
  expect(problems('100%')).not.toEqual([]);
  expect(problems(say('You are 70% right. Nice.'))).not.toEqual([]);
  expect(problems(say('You improved 40%.'), ['Say I improved 40%'])).not.toEqual([]);
});
test('an echo of the question is refused, and an empty line to repeat is dropped', () => {
  expect(problems(say('Give me something to repeat.'), ['Give me something to repeat.'])).not.toEqual([]);
  for (const repeat of ['None', 'sentence:0']) {
    const r = checkReply(say('Try this.', { repeat }), facts, [], exercises);
    expect(r.ok && r.reply.repeat).toBeUndefined();
  }
});
test('a line to repeat may hold a number, but not a result nobody measured', () => {
  expect(problems(say('Say this.', { repeat: 'Meet me at 10 on Friday.' }))).toEqual([]);
  expect(problems(say('Say this.', { repeat: 'I am 95% clear.' }))).not.toEqual([]);
});
test('only real exercises get through', () => {
  expect(problems(say('Try this.', { exercises: ['phrase:v-w:0a'] }))).toEqual([]);
  expect(problems(say('Try this.', { exercises: ['tongue-twister'] }))).not.toEqual([]);
  const many = checkReply(say('Try this.', { exercises: ['made-up', 'v-w', 'check', 'session:l-r'] }), facts, [], exercises);
  expect(many.ok && many.reply.exercises.map((e) => e.id)).toEqual(['session:v-w', 'check']);
});
test('reads JSON inside a code block, and checks plain text the same way', () => {
  expect(problems('Sure!\n```json\n' + say('Let us start.') + '\n```')).toEqual([]);
  expect(problems('Let us start.')).toEqual([]);
  expect(problems('You scored 91.')).not.toEqual([]);
  expect(problems('{"message": "Let us')).not.toEqual([]);
  expect(problems('')).not.toEqual([]);
});

const turns: Turn[] = [{ role: 'user', text: 'What should I do today?' }];
test('a broken rule gets one more try, with the reason', async () => {
  const seen: [string, Turn[]][] = [];
  const replies = [say('You are at 99%.'), say('Work on V and W today.', { exercises: ['session:v-w'] })];
  const reply = await askCoach({ data, content, turns, send: async (s, t) => { seen.push([s, t]); return replies.shift()!; } });
  expect(reply).toMatchObject({ by: 'ai', message: 'Work on V and W today.' });
  expect(seen[1]![0]).toContain('99%');
  expect(seen[1]![1]).toEqual(turns); // The refused answer is not repeated to the AI.
});
test('after two broken answers, ordinary code suggests the weaker pair and shows nothing the AI said', async () => {
  const reply = await askCoach({ data, content, turns, send: async () => say('You scored 99%.') });
  expect(reply.by).toBe('rules');
  expect(reply.message).not.toContain('99');
  expect(reply.exercises.map((e) => e.id)).toEqual(['session:v-w']);
});
test('a failed connection is reported, not hidden', async () => {
  await expect(askCoach({ data, content, turns, send: async () => { throw new Error('offline'); } })).rejects.toThrow('offline');
});

test.each([
  ['My speech is suddenly slurred', 'emergency'], ['my face is drooping', 'emergency'], ["I can't breathe properly", 'emergency'],
  ['I coughed up blood this morning', 'doctor'], ['there is a lump in my neck', 'doctor'], ['it hurts to swallow', 'doctor'],
  ["I've been hoarse for 5 weeks", 'doctor'], ['trouble swallowing lately', 'doctor'],
  ['I run out of breath in long sentences', null], ['how do I say blood and flood', null], ['my voice is a bit hoarse today', null],
  ['I have a presentation in two weeks', null], ['I slur my words when I talk fast', null],
] as const)('"%s" → %s', (text, expected) => expect(needsDoctor(text)).toBe(expected));
