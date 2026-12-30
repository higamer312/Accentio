import { type Answer, fillersPerMinute, isLearned, levelFrom, type Session, type Talk, valueOf } from '@accentio/core';
import { useCallback, useEffect, useState } from 'react';
import { playBlob } from '../audio/player.ts';
import { contrastById, contrastClips, contrasts } from '../content.ts';
import { keepClips } from '../offline.ts';
import type { ListenerCheck, ProbeResult, Recording, Store } from '../store.ts';
import { day, percent } from './shared.tsx';

interface Data {
  sessions: Session[]; checks: ListenerCheck[]; recordings: Recording[]; talks: Talk[];
  listening: { id: string; answers: Answer[]; probes: ProbeResult[] }[];
}

export function Progress({ store }: { store: Store }) {
  const [data, setData] = useState<Data>();
  const [message, setMessage] = useState('');
  const [offline, setOffline] = useState<number>();
  const load = useCallback(async () => {
    setData({
      sessions: await store.sessions(), checks: await store.checks(), recordings: await store.recordings(),
      talks: await store.talks(),
      listening: await Promise.all(contrasts.map(async (c) =>
        ({ id: c.id, answers: await store.answers(c.id), probes: await store.probes(c.id) }))),
    });
  }, [store]);
  useEffect(() => { void load(); }, [load]);
  if (!data) return null;
  const finished = data.sessions.filter((s) => s.done);

  return (
    <>
      <h1>Progress</h1>
      <h2>Listener checks</h2>
      {data.checks.length ? (
        <table>
          <thead><tr><th>Date</th><th>Words understood</th><th>Ease (1 to 9)</th></tr></thead>
          <tbody>{data.checks.map((c) => <tr key={c.id}><td>{day(c.at)}</td><td>{percent(c.correct, c.total)}</td><td>{c.ease}</td></tr>)}</tbody>
        </table>
      ) : <p>None yet. Do one now, before you practise much, so you have something to compare with.</p>}

      <h2>Listening</h2>
      {data.listening.map(({ id, answers, probes }) => {
        const practice = answers.filter((a) => !a.probe);
        const recent = practice.slice(-60);
        return (
          <section className="card" key={id}>
            <h3>{contrastById(id).title}</h3>
            {practice.length ? (
              <dl className="facts">
                <div><dt>Recent answers</dt><dd>{percent(recent.filter((a) => a.correct).length, recent.length)}</dd></div>
                <div><dt>Level</dt><dd>{levelFrom(answers)} of 4</dd></div>
                {probes.length > 0 && <div><dt>New voices</dt><dd>{percent(probes.at(-1)!.correct, probes.at(-1)!.total)}</dd></div>}
              </dl>
            ) : <p>Not started.</p>}
            {isLearned(probes) && <p>Learned. Review it once a week.</p>}
          </section>
        );
      })}

      <h2>Talks</h2>
      {data.talks.length ? (
        <>
          <table>
            <thead><tr><th>Date</th><th>Syllables a second</th><th>Pauses a minute</th><th>Pitch range</th><th>Fillers a minute</th></tr></thead>
            <tbody>
              {data.talks.slice(-10).reverse().map((t) => (
                <tr key={t.id}>
                  <td>{day(t.at)}</td>
                  <td>{valueOf('pace', t.measures).toFixed(1)}</td>
                  <td>{Math.round(valueOf('pauses', t.measures))}</td>
                  <td>{Math.round(valueOf('pitchRange', t.measures))}</td>
                  <td>{fillersPerMinute(t)?.toFixed(1) ?? '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small">Pitch range is in semitones. These describe a talk. They are not scores, and more is not always better.</p>
        </>
      ) : <p>Talk for 20 seconds or more in “Use it” to see your pace, pauses and pitch range here.</p>}

      <h2>Sessions</h2>
      {finished.length ? (
        <ul className="plainlist">
          {finished.slice(-14).reverse().map((s) => <li key={s.id}>{day(s.startedAt)}: {contrastById(s.contrastId).title}, {s.minutes} minutes</li>)}
        </ul>
      ) : <p>Finished sessions appear here.</p>}

      {data.recordings.some((r) => r.kind === 'talk') && (
        <>
          <h2>Recordings</h2>
          <ul className="plainlist">
            {data.recordings.filter((r) => r.kind === 'talk').reverse().map((r) => (
              <li key={r.id}>{day(r.at)}: {r.label}
                <div className="row">
                  <button onClick={() => void playBlob(r.blob)}>Play</button>
                  <button className="plain" onClick={() => void store.deleteRecording(r.id).then(load)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Your data</h2>
      <p>It lives only in this browser. Clearing the browser deletes it, so save a copy now and then.</p>
      <div className="row">
        <button onClick={async () => {
          const url = URL.createObjectURL(await store.exportAll());
          Object.assign(document.createElement('a'), { href: url, download: 'accentio-backup.json' }).click();
          setTimeout(() => URL.revokeObjectURL(url), 10_000);
        }}>Save a copy</button>
        <label className="button">Restore a copy
          <input type="file" accept="application/json,.json" onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            const some = finished.length || data.checks.length;
            if (some && !window.confirm('This replaces everything saved here now. Go on?')) return;
            await store.importAll(file).then(() => setMessage('Restored.'), (error: Error) => setMessage(error.message));
            await load();
          }} />
        </label>
      </div>
      <p role="status">{message}</p>

      <h2>Practise offline</h2>
      <p>Clips are kept after you hear them. To have all of them ready, download the full set.</p>
      <button disabled={offline !== undefined && offline < 1} onClick={() => {
        setOffline(0);
        keepClips(contrasts.flatMap(contrastClips), setOffline).catch(() => {
          setOffline(undefined);
          setMessage('The download stopped. Check your connection and try again.');
        });
      }}>{offline === undefined ? 'Download all clips' : offline < 1 ? `Downloading ${Math.round(offline * 100)}%` : 'Ready offline'}</button>
    </>
  );
}
