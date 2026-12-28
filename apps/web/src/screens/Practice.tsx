import { type Session, STEPS, stepMinutes } from '@accentio/core';
import { contrastById } from '../content.ts';
import type { Store } from '../store.ts';
import { Done } from './Done.tsx';
import { Listen } from './Listen.tsx';
import { Redo } from './Redo.tsx';
import { Say } from './Say.tsx';
import { Stress } from './Stress.tsx';
import { Use } from './Use.tsx';

const NAMES = { listen: 'Listen', say: 'Say it', stress: 'Stress it', use: 'Use it', redo: 'Redo' };
export interface StepProps { store: Store; session: Session; minutes: number; onNext: () => void }

export function Practice({ store, session, onChange, onNext, onLeave }: {
  store: Store; session: Session; onChange: (s: Session) => void; onNext: () => void; onLeave: () => void;
}) {
  const contrast = contrastById(session.contrastId);
  if (session.done) return <Done store={store} session={session} onHome={onLeave} />;
  const steps = session.resting ? (['listen'] as const) : STEPS;
  const props = { store, session, contrast, minutes: stepMinutes(session.minutes)[session.step], onNext };
  return (
    <>
      <ol className="steps" aria-label="Session steps">
        {steps.map((s) => (
          <li key={s} aria-current={s === session.step ? 'step' : undefined}
            className={steps.indexOf(s as never) < steps.indexOf(session.step as never) ? 'past' : ''}>{NAMES[s]}</li>
        ))}
      </ol>
      {session.step === 'listen' && <Listen {...props} />}
      {session.step === 'say' && <Say {...props} onWeak={(weak) => onChange({ ...session, weak })} />}
      {session.step === 'stress' && <Stress {...props} />}
      {session.step === 'use' && <Use {...props} />}
      {session.step === 'redo' && <Redo {...props} />}
      <p className="leave"><button className="plain" onClick={onLeave}>Leave. I can carry on later.</button></p>
    </>
  );
}
