import type { Minutes, Session } from '@accentio/core';
import { useEffect, useState } from 'react';
import { unlockSound } from '../audio/player.ts';
import { type Helper, helper } from '../coach/helper.ts';
import { contrastById, contrasts } from '../content.ts';
import type { Store } from '../store.ts';
import { newId, WARNING_SIGNS } from './shared.tsx';

export function Start({ store, suggested, onBegin }: { store: Store; suggested?: string; onBegin: (s: Session) => void }) {
  const [open, setOpen] = useState<Session | null>(null);
  const [contrastId, setContrastId] = useState(suggested ?? contrasts[0]!.id);
  const [minutes, setMinutes] = useState<Minutes>(12);
  const [sore, setSore] = useState(false);
  const [tools, setTools] = useState<Helper | null>(null);

  useEffect(() => {
    void store.openSession().then(setOpen);
    void store.sessions().then((all) => {
      const last = all.at(-1);
      if (last) { if (!suggested) setContrastId(last.contrastId); setMinutes(last.minutes); }
    });
    void helper().then(setTools);
  }, [store, suggested]);

  const begin = (s: Session) => { unlockSound(); onBegin(s); };

  return (
    <>
      <h1>Be understood the first time.</h1>
      <p className="lead">Train your ear, say it, then use it. Your accent stays yours.</p>

      {open && (
        <section className="card">
          <h2>You stopped part way</h2>
          <p>{contrastById(open.contrastId).title}, at the “{open.step}” step.</p>
          <button className="main" onClick={() => begin(open)}>Carry on</button>
        </section>
      )}

      {tools?.plan && (
        <section className="card">
          <h2>Your plan</h2>
          <p className="plan">{tools.plan.text}</p>
        </section>
      )}

      <form onSubmit={(e) => {
        e.preventDefault();
        begin({ id: newId(), contrastId, startedAt: new Date().toISOString(), minutes, step: 'listen', done: false, resting: sore });
      }}>
        <fieldset>
          <legend>Today's sounds</legend>
          <div className="choices">
            {contrasts.map((c) => (
              <label key={c.id}>
                <input type="radio" name="contrast" checked={contrastId === c.id} onChange={() => setContrastId(c.id)} />
                <span><b>{c.title}</b><small>{c.pairs[0]!.a} / {c.pairs[0]!.b}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Time</legend>
          <div className="choices">
            <label>
              <input type="radio" name="minutes" checked={minutes === 12} onChange={() => setMinutes(12)} />
              <span><b>12 minutes</b><small>4 of listening</small></span>
            </label>
            <label>
              <input type="radio" name="minutes" checked={minutes === 16} onChange={() => setMinutes(16)} />
              <span><b>16 minutes</b><small>8 of listening</small></span>
            </label>
          </div>
        </fieldset>
        <label className="check">
          <input type="checkbox" checked={sore} onChange={(e) => setSore(e.target.checked)} />
          My voice is hoarse or sore today
        </label>
        {sore && (
          <div className="note" role="status">
            <p>Rest your voice. Today is listening only.</p>
            {WARNING_SIGNS}
          </div>
        )}
        <button className={open ? '' : 'main'} type="submit">{open ? 'Start a new session' : 'Start'}</button>
      </form>
      <p className="small">
        No account. {tools ? 'Everything stays on this computer. Your coding tools can read your results, and send them to their AI.' : 'Everything stays in this browser.'} This is speaking practice, not medical treatment.
      </p>
    </>
  );
}
