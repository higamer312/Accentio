import { type Sentence, wordsHeard } from '@accentio/core';
import { useEffect, useState } from 'react';
import { fileEnding } from '../audio/recorder.ts';
import { sentences } from '../content.ts';
import type { ListenerCheck as Check, Store } from '../store.ts';
import { newId, percent, RecordButton, useRecorder } from './shared.tsx';

const SETS = [...new Set(sentences.map((s) => s.set))];
type Stage = 'intro' | 'record' | 'send' | 'result';

export function ListenerCheck({ store }: { store: Store }) {
  const [stage, setStage] = useState<Stage>('intro');
  const [set, setSet] = useState<number>();
  const [reused, setReused] = useState(false);
  const [clips, setClips] = useState<Record<string, Blob>>({});
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [ease, setEase] = useState<number>();
  const [result, setResult] = useState<Check>();

  useEffect(() => {
    void Promise.all([store.checks(), store.recordings()]).then(([checks, recordings]) => {
      const used = checks.map((c) => c.set);
      const fresh = SETS.find((s) => !used.includes(s));
      setReused(fresh === undefined);
      const next = fresh ?? used[used.length - SETS.length] ?? SETS[0]!;
      setSet(next);
      // Listeners take days to answer, so the recordings wait here.
      const waiting = recordings.filter((r) => r.kind === 'check');
      if (waiting.length === 6) {
        setClips(Object.fromEntries(waiting.map((r) => [r.label, r.blob])));
        setSet(sentences.find((s) => s.id === waiting[0]!.label)!.set);
        setStage('send');
      }
    });
  }, [store]);

  if (set === undefined) return null;
  const six = sentences.filter((s) => s.set === set);

  if (stage === 'intro') {
    return (
      <>
        <h1>Listener check</h1>
        <p>This is the result that counts. Do it when you start, then every four weeks.</p>
        <ol className="plainlist">
          <li>Record six odd sentences. They are strange so nobody can guess the words.</li>
          <li>Send them to one person who has not seen them.</li>
          <li>They write down what they hear. You type it in here.</li>
        </ol>
        <p>The best listener is patient and does not share your accent. Record in a quiet room, on the same phone each time.</p>
        {reused && <p className="note">You have used all five sets. These sentences are repeats, so choose a new listener.</p>}
        <button className="main" onClick={() => setStage('record')}>Start recording</button>
      </>
    );
  }
  if (stage === 'record') {
    const current = six.find((s) => !clips[s.id]);
    if (!current) return <p role="status">Saving your clips…</p>;
    return (
      <RecordOne key={current.id} sentence={current} number={six.indexOf(current) + 1} onKeep={async (blob) => {
        const all = { ...clips, [current.id]: blob };
        setClips(all);
        if (six.every((s) => all[s.id])) {
          const at = new Date().toISOString();
          for (const s of six) await store.saveRecording({ id: `check-${s.id}`, kind: 'check', label: s.id, blob: all[s.id]!, at }).catch(() => undefined);
          setStage('send');
        }
      }} />
    );
  }
  if (stage === 'send') {
    const files = six.map((s, i) => new File([clips[s.id]!], `clip-${i + 1}.${fileEnding(clips[s.id]!.type)}`, { type: clips[s.id]!.type.split(';')[0]! }));
    const canShare = navigator.canShare?.({ files }) ?? false;
    const clear = async () => { for (const s of six) await store.deleteRecording(`check-${s.id}`); };
    return (
      <>
        <h1>Send, then type what they heard</h1>
        <p>Ask them to play each clip once or twice and write down every word. Do not show them the sentences.</p>
        {canShare && <button className="main" onClick={() => void navigator.share({ files }).catch(() => undefined)}>Send the six clips</button>}
        <details className="why" open={!canShare}>
          <summary>Download the clips instead</summary>
          <ul className="plainlist">{files.map((f) => <li key={f.name}><Download file={f} /></li>)}</ul>
        </details>
        <p className="small">You can close this page. The clips wait on this device.</p>
        <form onSubmit={async (e) => {
          e.preventDefault();
          const scores = six.map((s) => wordsHeard(s.text, typed[s.id] ?? ''));
          const check: Check = {
            id: newId(), at: new Date().toISOString(), set, ease: ease!,
            correct: scores.reduce((n, s) => n + s.correct, 0), total: scores.reduce((n, s) => n + s.total, 0),
          };
          await store.addCheck(check);
          await clear();
          setResult(check);
          setStage('result');
        }}>
          {six.map((s, i) => (
            <label key={s.id} className="field">What they heard in clip {i + 1}
              <input autoComplete="off" autoCapitalize="off" spellCheck={false} value={typed[s.id] ?? ''}
                onChange={(e) => setTyped({ ...typed, [s.id]: e.target.value })} />
            </label>
          ))}
          <fieldset>
            <legend>How easy were you to understand? Ask them. 1 is very hard, 9 is no effort.</legend>
            <div className="scale">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <label key={n}><input type="radio" name="ease" required checked={ease === n} onChange={() => setEase(n)} /><span>{n}</span></label>
              ))}
            </div>
          </fieldset>
          <button className="main" type="submit">See the result</button>
        </form>
        <button className="plain" onClick={async () => { await clear(); setClips({}); setTyped({}); setStage('record'); }}>Record again instead</button>
      </>
    );
  }
  return (
    <>
      <h1>Your listener check</h1>
      <dl className="facts">
        <div><dt>Words understood</dt><dd>{percent(result!.correct, result!.total)}</dd></div>
        <div><dt>Ease of listening</dt><dd>{result!.ease} of 9</dd></div>
      </dl>
      <h2>Words they missed</h2>
      <ul className="plainlist">
        {six.map((s) => {
          const { missed } = wordsHeard(s.text, typed[s.id] ?? '');
          return <li key={s.id}>{s.text} <strong>{missed.length ? missed.join(', ') : 'all heard'}</strong></li>;
        })}
      </ul>
      <p>One listener and six sentences is a rough measure. Compare it with your next check, not with other people.</p>
    </>
  );
}

function RecordOne({ sentence, number, onKeep }: { sentence: Sentence; number: number; onKeep: (blob: Blob) => void }) {
  const rec = useRecorder(12);
  return (
    <>
      <h1 className="quiet">Sentence {number} of 6</h1>
      <p className="say">{sentence.text}</p>
      <p>Say it the way you normally talk.</p>
      <RecordButton rec={rec} />
      {rec.blob && <button className="main wide" onClick={() => onKeep(rec.blob!)}>Keep it</button>}
    </>
  );
}

function Download({ file }: { file: File }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const made = URL.createObjectURL(file);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [file.name]);
  return <a href={url} download={file.name}>{file.name}</a>;
}
