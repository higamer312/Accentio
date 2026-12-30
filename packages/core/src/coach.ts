import type { Contrast } from './content.ts';
import { type Answer, isLearned, levelFrom, type Probe } from './listen.ts';
import { compare, fillersPerMinute, type Talk, valueOf } from './measure.ts';
import type { Session } from './session.ts';

export interface CoachContent {
  contrasts: Contrast[];
  stressWords: { word: string; syllables: string[]; strong: number }[];
  keyWordSentences: string[];
}
export interface CoachData {
  profile: { goal: string; about: string };
  sessions: Session[];
  listening: { contrastId: string; answers: Answer[]; probes: Probe[] }[];
  talks: Talk[];
  checks: { at: string; correct: number; total: number; ease: number }[];
}
export type Exercise =
  | { type: 'session'; id: string; contrastId: string; label: string }
  | { type: 'phrase'; id: string; contrastId: string; index: number; side: 'a' | 'b'; label: string }
  | { type: 'stress'; id: string; word: string; label: string }
  | { type: 'sentence'; id: string; index: number; label: string }
  | { type: 'check'; id: string; label: string };
export interface CoachReply {
  message: string;
  /** Something short for the learner to say aloud. */
  repeat?: string;
  exercises: Exercise[];
  /** "rules" means the AI's answer was refused twice and ordinary code chose instead. */
  by: 'ai' | 'rules';
}
export interface Turn { role: 'user' | 'assistant'; text: string }

/** Everything the coach may suggest. It cannot make up an exercise. */
export function catalogue({ contrasts, stressWords, keyWordSentences }: CoachContent): Exercise[] {
  return [
    ...contrasts.map((c): Exercise => ({ type: 'session', id: `session:${c.id}`, contrastId: c.id, label: `Daily session on ${c.title}` })),
    ...contrasts.flatMap((c) => c.phrases.flatMap((p, index) => (['a', 'b'] as const).map((side): Exercise => ({
      type: 'phrase', id: `phrase:${c.id}:${index}${side}`, contrastId: c.id, index, side, label: p.frame.replace('___', p[side]),
    })))),
    ...stressWords.map((w): Exercise => ({
      type: 'stress', id: `stress:${w.word}`, word: w.word, label: w.syllables.map((s, i) => (i === w.strong ? s.toUpperCase() : s)).join('-'),
    })),
    ...keyWordSentences.map((s, index): Exercise => ({ type: 'sentence', id: `sentence:${index}`, index, label: s })),
    { type: 'check', id: 'check', label: 'Listener check with another person' },
  ];
}

const percent = (right: number, total: number) => `${Math.round((100 * right) / total)}%`;
const CHANGE = { same: 'about the usual', more: 'higher than usual', less: 'lower than usual' };

/** All that the AI is told about the learner. Shown word for word in the app. */
export function brief(data: CoachData, content: CoachContent): string {
  const lines: string[] = [];
  if (data.profile.goal) lines.push(`Goal, in their words: ${data.profile.goal}`);
  if (data.profile.about) lines.push(`About them, in their words: ${data.profile.about}`);
  lines.push(`Sessions finished: ${data.sessions.filter((s) => s.done).length}`);
  for (const c of content.contrasts) {
    const found = data.listening.find((l) => l.contrastId === c.id);
    const practice = (found?.answers ?? []).filter((a) => !a.probe).slice(-60);
    if (!found || !practice.length) { lines.push(`Hearing ${c.title}: not started`); continue; }
    const probe = found.probes.at(-1);
    lines.push(`Hearing ${c.title}: ${percent(practice.filter((a) => a.correct).length, practice.length)} right in the last ${practice.length} answers, level ${levelFrom(found.answers)} of 4`
      + (probe ? `, ${percent(probe.correct, probe.total)} with new voices` : '')
      + (isLearned(found.probes) ? ', learned' : ''));
  }
  const talk = data.talks.at(-1);
  if (talk) {
    const earlier = data.talks.slice(0, -1);
    const usual = (m: 'pace' | 'pauses' | 'pitchRange') => {
      const change = compare(m, talk.measures, earlier);
      return change ? ` (${CHANGE[change]})` : '';
    };
    const fillers = fillersPerMinute(talk);
    lines.push(`Last talk: ${valueOf('pace', talk.measures).toFixed(1)} syllables a second${usual('pace')}, `
      + `${Math.round(valueOf('pauses', talk.measures))} pauses a minute${usual('pauses')}, `
      + `pitch range ${Math.round(valueOf('pitchRange', talk.measures))} semitones${usual('pitchRange')}`
      + (fillers === undefined ? '' : `, ${fillers.toFixed(1)} fillers a minute, counted by the learner`));
  } else lines.push('Talks measured: none');
  const check = data.checks.at(-1);
  lines.push(check
    ? `Last listener check: another person understood ${percent(check.correct, check.total)} of the words, ease ${check.ease} of 9`
    : 'Listener checks: none');
  return lines.join('\n');
}

/** Shared by the website's coach and by the helper for coding tools. */
export const COACH_RULES = `TIPS TO USE
- "Um" and "uh": let the pause be silent. Close the mouth, breathe, go on. A few fillers are normal.
- An important line: over-pronounce every word once, then say it normally.
- Key words: one word per sentence, longer and a little louder.
- Pace: a steady speed with pauses between phrases. Slower is not always clearer.

HOW TO ANSWER
- Plain words, warm and direct, under 80 words. One priority at a time.
- Give one clear thing to do or say next.
- Use a number only if it appears above or the person typed it, and only for the thing it describes. If something was not measured, say so.
- Do not judge how they sound. You can ask what they noticed on playback.
- Their accent is part of them. Never call an accent wrong, and never promise a native accent. Respect the goal they chose.
- This is practice, not medical care. Do not name or guess at conditions. If a voice problem comes up, suggest rest and a doctor.
- Do not cite studies or give links. The app shows its sources itself.
- If they ask about something else, answer briefly if it helps their speaking, or bring them back kindly.`;

export function instructions(facts: string, exercises: Exercise[]): string {
  return `You are the speaking coach in Accentio, a free app that helps adults be understood and feel confident in their own voice.

WHAT THE APP MEASURED
${facts}

You have not heard this person. You only know what is written above and what they type. "Hearing" is a listening test, so it says nothing about how clearly they speak. If they ask for a score of their speech, say that nobody has measured one, and offer the listener check.

${COACH_RULES}

EXERCISES YOU MAY SUGGEST (id = what it is)
${exercises.map((e) => `${e.id} = ${e.label}`).join('\n')}

Answer with JSON only, in this shape:
{"message": "what you say to them", "repeat": "a short line for them to say aloud, or null", "exercises": ["up to 2 ids from the list"]}`;
}

/** Numbers in a text. "85%" and "85" are different, so a percentage cannot be made from a count. */
function numbers(text: string): string[] {
  return [...text.matchAll(/(\d+(?:[.,]\d+)*)(\s*(?:%|per ?cent\b))?/gi)]
    .map(([, digits, share]) => `${Number(digits!.replace(/,(?=\d{3}\b)/g, '').replace(',', '.'))}${share ? '%' : ''}`);
}
const sentences = (text: string) => text.split(/(?<=[.!?])\s+/);
const COUNT = '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)';
const NOT_ALLOWED: [RegExp, string][] = [
  [new RegExp(`\\b${COUNT}(?:[- ]${COUNT})?\\s+(?:per ?cent|out of)\\b`, 'i'), 'states a result in words'],
  [/\b(?:lose|remove|erase|eliminate|get rid of|fix|correct)\s+(?:your|the|that|an?)\s+(?:\w+\s+)?accent\b/i, 'treats an accent as something to remove'],
  [/\b(?:sound|speak|be)\s+(?:just\s+|exactly\s+)?like\s+a\s+native\b|\bnative[- ](?:like\s+)?accent\b/i, 'talks about a native accent'],
  [/\baccent\s+is\s+(?:\w+\s+)?(?:wrong|bad|incorrect|a problem)\b|\b(?:bad|wrong)\s+accent\b/i, 'calls an accent wrong'],
  [/\byou\s+(?:may |might |probably |could )?have\s+(?:an?\s+)?(?:\w+\s+){0,2}(?:disorder|impediment|disease|dysphonia|apraxia|dysarthria|nodules?|polyps?)\b/i, 'guesses at a medical condition'],
  [/https?:\/\/|\bdoi\b|\bet al\b|\b(?:stud(?:y|ies)|research)\s+(?:\w+\s+)?(?:shows?|says?|found|finds|suggests?|proves?)\b/i, 'cites a source'],
];

/** A true percentage about listening must not read as a score for how someone speaks. */
const unexplained = (text: string) =>
  sentences(text).some((s) => /%|per ?cent/i.test(s) && !/\b(hear|listen|understood|new voices)/i.test(s))
    ? ['Say what each percentage measured: hearing a sound pair, or words a listener understood.'] : [];
const forbidden = (text: string) => NOT_ALLOWED.filter(([pattern]) => pattern.test(text)).map(([, what]) => `The answer ${what}. Leave that out.`);

/** Checks a practice plan. A plan may hold its own numbers, such as days and minutes, but no made-up results. */
export function checkPlan(plan: string, facts: string): string[] {
  const known = new Set(numbers(facts));
  const invented = numbers(plan).filter((n) => n.endsWith('%') && !known.has(n));
  return [
    ...(invented.length ? [`These results were not measured: ${[...new Set(invented)].join(', ')}. Leave them out.`] : []),
    ...unexplained(plan), ...forbidden(plan),
  ];
}

/** Reads the AI's answer, or lists what is wrong with it. */
export function checkReply(raw: string, facts: string, typed: string[], exercises: Exercise[]):
  { ok: true; reply: CoachReply } | { ok: false; problems: string[] } {
  let data: { message?: unknown; repeat?: unknown; exercises?: unknown };
  // Small models often answer in plain words. That is fine if the words pass the checks.
  if (raw.trim() && !raw.includes('{')) data = { message: raw };
  else try {
    data = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
  } catch {
    return { ok: false, problems: ['The answer was not JSON in the shape asked for.'] };
  }
  const problems: string[] = [];
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  let repeat = typeof data.repeat === 'string' ? data.repeat.trim() : '';
  if (/^(none|null|n\/a)\.?$/i.test(repeat) || exercises.some((e) => e.id === repeat)) repeat = '';
  if (!message) problems.push('"message" is missing.');
  if (typed.some((t) => t.trim().toLowerCase() === message.toLowerCase())) problems.push('"message" only repeats what they said.');
  problems.push(...unexplained(message));
  if (message.length > 1000) problems.push('"message" is too long. Keep it under 80 words.');
  if (repeat.split(/\s+/).length > 25) problems.push('"repeat" is too long. Keep it under 25 words.');

  const ids = Array.isArray(data.exercises) ? data.exercises : [];
  // Small models also write "v-w" for "session:v-w".
  const real = ids.flatMap((id) => exercises.find((e) => e.id === id || e.id === `session:${id}`) ?? []);
  if (ids.length && !real.length) problems.push(`"${String(ids[0]).slice(0, 60)}" is not an exercise id from the list.`);

  const known = new Set(numbers([facts, ...typed].join('\n')));
  const invented = numbers(message).filter((n) => !known.has(n));
  const share = numbers(repeat).filter((n) => n.endsWith('%') && !known.has(n));
  if (share.length) problems.push('"repeat" states a result nobody measured.');
  if (invented.length) problems.push(`These numbers were not given to you: ${[...new Set(invented)].join(', ')}. Leave them out.`);
  problems.push(...forbidden(`${message}\n${repeat}`));

  if (problems.length) return { ok: false, problems };
  return { ok: true, reply: { message, ...(repeat ? { repeat } : {}), exercises: [...new Set(real)].slice(0, 2), by: 'ai' } };
}

/** Signs that need a doctor, not a coach. Checked before anything is sent to an AI. */
export function needsDoctor(text: string): 'emergency' | 'doctor' | null {
  const t = text.toLowerCase().replace(/’/g, "'");
  if (/\bsudden\w*\b.{0,40}\b(slur|can't (speak|talk)|cannot (speak|talk)|face|numb)|slurr\w*.{0,40}\bsudden|\bface (is )?droop/.test(t)) return 'emergency';
  if (/(can't|cannot|can not|hard to|trouble|difficulty|struggling to|struggle to)\s+(breath|breathe)/.test(t)) return 'emergency';
  if (/\bcough\w*( up)?( some)? blood|\bblood\b.{0,20}\b(cough|spit|phlegm|throat)|\bslurr(ed|ing)\b/.test(t)) return 'doctor';
  if (/(can't|cannot|hard to|trouble|difficulty|painful to|hurts to)\s+swallow|\b(lump|swelling)\b.{0,25}\b(neck|throat)|\b(neck|throat)\b.{0,15}\blump/.test(t)) return 'doctor';
  if (/\b(hoarse|raspy|lost my voice|no voice|voice (is |has been )?gone)\b.{0,60}\b(weeks|months?|years?)\b|\b(weeks|months?)\b.{0,60}\bhoarse/.test(t)) return 'doctor';
  return null;
}

/** A suggestion made without any AI: the pair with the most to gain. */
export function suggest(data: CoachData, exercises: Exercise[]): Exercise[] {
  const score = (id: string) => {
    const found = data.listening.find((l) => l.contrastId === id);
    const practice = (found?.answers ?? []).filter((a) => !a.probe).slice(-60);
    if (found && isLearned(found.probes)) return 2;
    return practice.length ? practice.filter((a) => a.correct).length / practice.length : 0.5;
  };
  return exercises.filter((e) => e.type === 'session').sort((a, b) => score(a.contrastId) - score(b.contrastId)).slice(0, 1);
}

const HISTORY = 12;

/**
 * Asks the AI, checks the answer, asks once more if it broke a rule, then falls back to ordinary code.
 * Connection errors are passed on, so the app can say what went wrong.
 */
export async function askCoach({ data, content, turns, send }: {
  data: CoachData; content: CoachContent; turns: Turn[];
  send: (system: string, turns: Turn[]) => Promise<string>;
}): Promise<CoachReply> {
  const exercises = catalogue(content);
  const facts = brief(data, content);
  const system = instructions(facts, exercises);
  const recent = turns.slice(-HISTORY);
  while (recent[0]?.role === 'assistant') recent.shift();
  const typed = recent.filter((t) => t.role === 'user').map((t) => t.text);

  const first = await send(system, recent);
  const checked = checkReply(first, facts, typed, exercises);
  if (checked.ok) return checked.reply;
  // The reasons go in the instructions. In the chat, small models answer them instead of the learner.
  const second = await send(`${system}\n\nYour last try was refused. Avoid this:\n- ${checked.problems.join('\n- ')}`, recent);
  const again = checkReply(second, facts, typed, exercises);
  if (again.ok) return again.reply;
  return {
    by: 'rules',
    message: "The AI answered twice and neither answer passed the app's checks, so they are not shown. From your results, this is a good next step.",
    exercises: suggest(data, exercises),
  };
}
