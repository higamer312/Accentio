export type Grade = 'A' | 'B' | 'C' | 'D';
export interface Pair { a: string; b: string }
/** A sentence in which either word makes sense. `___` marks the gap. */
export interface Phrase extends Pair { frame: string }
export interface Contrast {
  id: string;
  title: string;
  labelA: string;
  labelB: string;
  source: string;
  grade: Grade;
  why: string;
  soundCue: string;
  mouthCue: string;
  pairs: Pair[];
  phrases: Phrase[];
}
export interface Sentence { id: string; text: string; set: number }

const MIN_PAIRS = 15;
const TEXT_FIELDS = ['title', 'labelA', 'labelB', 'why', 'soundCue', 'mouthCue'] as const;

export function parseContrasts(json: unknown): Contrast[] {
  if (!Array.isArray(json)) throw new Error('Contrasts must be a list');
  return json.map((c: Contrast) => {
    const fail = (problem: string): never => { throw new Error(`Contrast "${c.id}": ${problem}`); };
    for (const field of TEXT_FIELDS) if (!c[field]) fail(`${field} is missing`);
    if (!/^https:\/\//.test(c.source ?? '')) fail('source link is missing');
    if (!['A', 'B', 'C', 'D'].includes(c.grade)) fail('grade must be A, B, C or D');
    if ((c.pairs?.length ?? 0) < MIN_PAIRS) fail(`needs at least ${MIN_PAIRS} pairs`);
    if ((c.phrases?.length ?? 0) < MIN_PAIRS) fail(`needs at least ${MIN_PAIRS} phrases`);
    for (const p of [...c.pairs, ...c.phrases]) if (!p.a || !p.b || p.a === p.b) fail(`bad pair "${p.a}" and "${p.b}"`);
    for (const p of c.phrases) if (p.frame.split('___').length !== 2) fail(`phrase needs one gap: "${p.frame}"`);
    return c;
  });
}

export function parseSentences(json: unknown): Sentence[] {
  if (!Array.isArray(json)) throw new Error('Sentences must be a list');
  const seen = new Set<string>();
  for (const s of json as Sentence[]) {
    if (!s.id || !s.text || !Number.isInteger(s.set)) throw new Error(`Sentence "${s.id}" is incomplete`);
    if (seen.has(s.text)) throw new Error(`Sentence "${s.id}" is repeated`);
    seen.add(s.text);
  }
  return json as Sentence[];
}
