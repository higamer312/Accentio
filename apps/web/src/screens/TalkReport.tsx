import { compare, measure, type Measure, type MeasureResult, MIN_SECONDS, type Talk, valueOf } from '@accentio/core';
import { useEffect, useRef, useState } from 'react';
import { playBlob, samplesOf, stopSound } from '../audio/player.ts';
import type { Store } from '../store.ts';
import { newId, Why } from './shared.tsx';

const ROWS: { measure: Measure; name: string; show: (v: number) => string; more: string; less: string }[] = [
  { measure: 'pace', name: 'Pace', show: (v) => `${v.toFixed(1)} syllables a second`, more: 'faster than your usual', less: 'slower than your usual' },
  { measure: 'pauses', name: 'Pauses', show: (v) => `${Math.round(v)} a minute`, more: 'more than your usual', less: 'fewer than your usual' },
  { measure: 'pitchRange', name: 'Pitch range', show: (v) => `${Math.round(v)} semitones`, more: 'wider than your usual', less: 'narrower than your usual' },
];
const PROBLEMS = {
  'too-short': `Talk for at least ${MIN_SECONDS} seconds to see your pace, pauses and pitch range.`,
  'too-quiet': 'That was too quiet to measure. Move closer to the microphone.',
  'too-noisy': 'There was too much background noise to measure. Try a quieter room.',
};

/** Numbers from the recording, worked out on this device. */
export function TalkReport({ store, blob }: { store: Store; blob: Blob }) {
  const [result, setResult] = useState<MeasureResult | 'failed'>();
  const [earlier, setEarlier] = useState<Talk[]>([]);
  const talk = useRef<Talk>(undefined);

  useEffect(() => {
    let current = true;
    void (async () => {
      const { samples, rate } = await samplesOf(blob);
      const found = measure(samples, rate);
      const past = await store.talks();
      if (!current) return;
      if (found.ok) {
        talk.current = { id: newId(), at: new Date().toISOString(), measures: found.measures };
        await store.saveTalk(talk.current).catch(() => undefined); // Storage may be full. The numbers still show.
      }
      setEarlier(past);
      setResult(found);
    })().catch(() => current && setResult('failed'));
    return () => { current = false; };
  }, [blob, store]);

  return (
    <>
      <CountFillers blob={blob} onCount={(fillers) => {
        if (talk.current) void store.saveTalk(talk.current = { ...talk.current, fillers }).catch(() => undefined);
      }} />
      {!result && <p role="status">Measuring…</p>}
      {result === 'failed' && <p role="status">This browser could not measure the recording.</p>}
      {result && result !== 'failed' && !result.ok && <p role="status">{PROBLEMS[result.reason]}</p>}
      {result && result !== 'failed' && result.ok && (
        <section className="card" aria-label="What this recording shows">
          <dl className="measures">
            {ROWS.map((row) => {
              const change = compare(row.measure, result.measures, earlier);
              return (
                <div key={row.measure}>
                  <dt>{row.name}</dt>
                  <dd>{row.show(valueOf(row.measure, result.measures))}
                    {change && <small>{change === 'same' ? 'about your usual' : row[change]}</small>}</dd>
                </div>
              );
            })}
          </dl>
          {earlier.length < 3 && <p className="small">After three talks, this compares each one with your usual.</p>}
          <Why source="https://doi.org/10.1017/S0272263101004016" grade="B">
            These describe the talk. They are not a score. Listeners found learners easiest to follow a little faster than
            learners usually speak, and harder when very fast or very slow. So there is no single right number.
          </Why>
        </section>
      )}
    </>
  );
}

function CountFillers({ blob, onCount }: { blob: Blob; onCount: (count: number) => void }) {
  const [count, setCount] = useState(0);
  const [stage, setStage] = useState<'before' | 'during' | 'after'>('before');
  const run = useRef(0);
  useEffect(() => { run.current++; setStage('before'); }, [blob]);
  const start = async () => {
    const mine = ++run.current;
    setCount(0);
    setStage('during');
    const whole = await playBlob(blob).catch(() => false);
    if (mine === run.current) setStage(whole ? 'after' : 'before');
  };
  // Saved once, when listening ends, so half a count is never kept.
  useEffect(() => { if (stage === 'after') onCount(count); }, [stage]);

  if (stage === 'during') {
    return (
      <section className="card">
        <p>Tap each time you hear “um”, “uh” or another filler.</p>
        <button className="tap" onClick={() => setCount(count + 1)}>Um <b>{count}</b></button>
        <button className="plain" onClick={() => { run.current++; stopSound(); setStage('before'); }}>Stop without counting</button>
      </section>
    );
  }
  return (
    <section className="card">
      {stage === 'after' && <p role="status"><strong>You heard {count} {count === 1 ? 'filler' : 'fillers'}.</strong>{' '}
        {count > 0 && 'Next time you feel one coming, close your mouth and let it be silent.'}</p>}
      <p>Listen back and count your “ums”.</p>
      <button onClick={() => void start()}>{stage === 'after' ? 'Listen again' : 'Listen and count'}</button>
      <Why source="https://doi.org/10.1002/jaba.267" grade="C">
        In a study of six people, noticing each filler and pausing instead cut fillers for all six. You count, not the
        app: speech recognition often leaves fillers out. Zero is not the goal. A few are normal.
      </Why>
    </section>
  );
}
