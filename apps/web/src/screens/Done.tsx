import { type Answer, isLearned, type Session } from '@accentio/core';
import { useEffect, useState } from 'react';
import { contrastById } from '../content.ts';
import type { ProbeResult, Store } from '../store.ts';
import { percent } from './shared.tsx';

export function Done({ store, session, onHome }: { store: Store; session: Session; onHome: () => void }) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [probes, setProbes] = useState<ProbeResult[]>([]);
  useEffect(() => {
    void store.answers(session.contrastId).then((all) =>
      setAnswers(all.filter((a) => !a.probe && Date.parse(a.at) >= Date.parse(session.startedAt))));
    void store.probes(session.contrastId).then(setProbes);
  }, [store, session]);
  const right = answers.filter((a) => a.correct).length;
  const probe = probes.findLast((p) => Date.parse(p.at) >= Date.parse(session.startedAt));
  return (
    <>
      <h1>Done for today</h1>
      <dl className="facts">
        <div><dt>Heard correctly</dt><dd>{answers.length ? `${right} of ${answers.length}` : '–'}</dd></div>
        {probe && <div><dt>With new voices</dt><dd>{percent(probe.correct, probe.total)}</dd></div>}
      </dl>
      {isLearned(probes) && (
        <p className="note">
          Your ear has this one: 90% or more with new voices, twice in a row. Review {contrastById(session.contrastId).title} once
          a week, and choose other sounds next.
        </p>
      )}
      <p>
        Tie the next one to something you already do: “After I make coffee, I practise.” If you miss a day, just carry on.
        One missed day does not undo anything.
      </p>
      <button className="main" onClick={onHome}>Back to start</button>
    </>
  );
}
