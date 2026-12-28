import { useState } from 'react';
import { play, unlockSound } from '../audio/player.ts';
import { contrasts, voices, wordClip } from '../content.ts';

const PER_VOICE = 4;
interface Item { contrastId: string; voice: string; word: string; options: [string, string]; answer?: string }

function shuffled<T>(list: T[]): T[] {
  return list.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
}
/** Four words from every voice in every contrast: 60 clips per contrast with 15 voices. */
function makeItems(): Item[] {
  return shuffled([...voices.train, ...voices.heldBack].flatMap((voice) => contrasts.flatMap((c) =>
    shuffled(c.pairs).slice(0, PER_VOICE).map((p, i) => (
      { contrastId: c.id, voice, word: i % 2 ? p.a : p.b, options: [p.a, p.b] as [string, string] }
    )))));
}

/** For people checking the computer voices, not for learners. Open the site with #ear-check at the end. */
export function EarCheck() {
  const [items, setItems] = useState<Item[]>([]);
  const [at, setAt] = useState(0);
  const [problem, setProblem] = useState(false);
  const hear = (item: Item) => {
    setProblem(false);
    void play(wordClip(item.voice, item.contrastId, item.word)).catch(() => setProblem(true));
  };

  if (!items.length) {
    return (
      <>
        <h1>Check the voices</h1>
        <p>
          The practice voices are made by a computer. Before learners rely on them, two people who hear these sounds easily
          need to check them. It takes about 10 minutes. Use headphones in a quiet room.
        </p>
        <p>Tap the word you hear. Do not think about it for long.</p>
        <button className="main" onClick={() => { unlockSound(); const all = makeItems(); setItems(all); hear(all[0]!); }}>Start</button>
      </>
    );
  }
  const item = items[at];
  if (item) {
    return (
      <>
        <h1 className="quiet">{at + 1} of {items.length}</h1>
        <p className="frame">The word is ___.</p>
        <div className="answers">
          {item.options.map((w) => (
            <button key={w} disabled={problem} onClick={() => {
              setItems(items.map((x, i) => (i === at ? { ...x, answer: w } : x)));
              setAt(at + 1);
              if (items[at + 1]) hear(items[at + 1]!);
            }}>{w}</button>
          ))}
        </div>
        <p role="status">{problem && 'That sound did not load. Press Play again.'}</p>
        <button onClick={() => hear(item)}>Play again</button>
      </>
    );
  }
  const rows = [...voices.train, ...voices.heldBack].map((voice) => {
    const own = items.filter((x) => x.voice === voice);
    const missed = own.filter((x) => x.answer !== x.word);
    return { voice, total: own.length, right: own.length - missed.length, missed: missed.map((x) => `${x.word} heard as ${x.answer}`).join('; ') };
  });
  const csv = ['voice,right,total,missed', ...rows.map((r) => `${r.voice},${r.right},${r.total},${r.missed}`)].join('\n');
  return (
    <>
      <h1>Thank you</h1>
      <table>
        <thead><tr><th>Voice</th><th>Right</th><th>Missed</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.voice}><td>{r.voice}</td><td>{r.right} of {r.total}</td><td>{r.missed}</td></tr>)}</tbody>
      </table>
      <p><a className="button" download="ear-check.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}>Save the result</a></p>
      <p className="small">The file holds no name.</p>
    </>
  );
}
