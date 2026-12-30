import { advance, type Session } from '@accentio/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { stopSound } from './audio/player.ts';
import { returningFromOpenRouter } from './coach/connection.ts';
import { Coach } from './screens/Coach.tsx';
import { EarCheck } from './screens/EarCheck.tsx';
import { ListenerCheck } from './screens/ListenerCheck.tsx';
import { Practice } from './screens/Practice.tsx';
import { Progress } from './screens/Progress.tsx';
import { Start } from './screens/Start.tsx';
import { Store } from './store.ts';

const store = new Store();
type View = 'start' | 'practice' | 'check' | 'progress' | 'ear-check' | 'coach';

export function App() {
  const [view, setView] = useState<View>(returningFromOpenRouter() ? 'coach' : location.hash === '#ear-check' ? 'ear-check' : 'start');
  const [session, setSession] = useState<Session | null>(null);
  const [suggested, setSuggested] = useState<string>();
  const main = useRef<HTMLElement>(null);

  const go = useCallback((next: View) => {
    stopSound();
    setView(next);
    window.scrollTo(0, 0);
  }, []);
  // Screen readers should start at the new screen, not stay on a button that is gone.
  useEffect(() => { main.current?.focus({ preventScroll: true }); }, [view, session?.step, session?.done]);

  const update = async (s: Session) => {
    await store.saveSession(s);
    setSession(s);
  };
  const begin = async (s: Session) => {
    await update(s);
    go('practice');
  };

  return (
    <>
      <header className="bar">
        <button className="brand" onClick={() => go('start')} aria-label="Accentio, home">
          <span className="mark" aria-hidden="true"><i /><i /><i /></span>Accentio
        </button>
        {view !== 'practice' && (
          <nav>
            <button aria-current={view === 'coach' ? 'page' : undefined} onClick={() => go('coach')}>Coach</button>
            <button aria-current={view === 'check' ? 'page' : undefined} onClick={() => go('check')}>Listener check</button>
            <button aria-current={view === 'progress' ? 'page' : undefined} onClick={() => go('progress')}>Progress</button>
            <a href="./library/">Library</a>
          </nav>
        )}
      </header>
      <main ref={main} tabIndex={-1}>
        {view === 'start' && <Start store={store} suggested={suggested} onBegin={begin} />}
        {view === 'practice' && session && (
          <Practice
            store={store}
            session={session}
            onChange={update}
            onNext={() => {
              stopSound(); window.scrollTo(0, 0); return update(advance(session));
            }}
            onLeave={() => go('start')}
          />
        )}
        {view === 'coach' && (
          <Coach store={store} onCheck={() => go('check')} onSession={(id) => { setSuggested(id); go('start'); }} />
        )}
        {view === 'check' && <ListenerCheck store={store} />}
        {view === 'ear-check' && <EarCheck />}
        {view === 'progress' && <Progress store={store} />}
      </main>
    </>
  );
}
