import { askCoach, brief, catalogue, type CoachData, type CoachReply, type Exercise, needsDoctor } from '@accentio/core';
import { useEffect, useRef, useState } from 'react';
import { play } from '../audio/player.ts';
import { type Connection, ConnectionError, finishOpenRouter, savedConnection, saveConnection, send, SERVICES } from '../coach/connection.ts';
import { content, gather } from '../coach/data.ts';
import { type Helper, helper, shareResults } from '../coach/helper.ts';
import { contrastById, stressClip } from '../content.ts';
import type { ChatLine, Profile, Store } from '../store.ts';
import { Connect } from './Connect.tsx';
import { Line, playLine } from './Say.tsx';
import { RecordButton, useRecorder, WARNING_SIGNS } from './shared.tsx';

const STARTERS = ['What should I work on today?', 'Give me something to repeat.', 'Help me practise for a presentation.'];

export function Coach({ store, asked, onSession, onCheck }: { store: Store; asked?: string; onSession: (contrastId: string) => void; onCheck: () => void }) {
  const [connection, setConnection] = useState<Connection | null>(savedConnection);
  const [settings, setSettings] = useState(false);
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [data, setData] = useState<CoachData>();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [warning, setWarning] = useState<'emergency' | 'doctor' | null>(null);
  const [tools, setTools] = useState<Helper | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void store.chat().then(setLines);
    void gather(store).then(setData);
    void helper().then(setTools);
    finishOpenRouter().then((c) => {
      if (!c) return;
      saveConnection(c, false);
      setConnection(c);
    }).catch((error: Error) => setProblem(error instanceof ConnectionError ? error.message : 'OpenRouter could not connect. Try again.'));
  }, [store]);
  useEffect(() => { if (lines.length || busy) end.current?.scrollIntoView({ block: 'nearest' }); }, [lines, busy]);

  const ask = async (said: string) => {
    if (!said.trim() || busy || !connection) return;
    setProblem('');
    // A coach is the wrong help here, so nothing is sent.
    const signs = needsDoctor(said);
    setWarning(signs);
    if (signs) return;
    const before = lines;
    const now: ChatLine[] = [...before, { role: 'user', text: said.trim() }];
    setLines(now);
    setText('');
    setBusy(true);
    try {
      const fresh = await gather(store);
      setData(fresh);
      const reply = await askCoach({
        data: fresh, content, send: (system, turns) => send(connection, system, turns),
        turns: now.map(({ role, text: t, reply: r }) => ({
          role, text: r ? JSON.stringify({ message: r.message, repeat: r.repeat ?? null, exercises: r.exercises.map((e) => e.id) }) : t,
        })),
      });
      const all: ChatLine[] = [...now, { role: 'assistant', text: reply.message, reply }];
      setLines(all);
      await store.saveChat(all).catch(() => undefined); // Storage may be full. The chat still works.
    } catch (error) {
      setLines(before);
      setText(said);
      setProblem(error instanceof ConnectionError ? error.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const fromTools = catalogue(content).find((e) => e.id === asked);
  const top = (
    <>
      {fromTools && <><h2>From your coach</h2><Suggested key={fromTools.id} exercise={fromTools} onSession={onSession} onCheck={onCheck} /></>}
      {tools && <p className="small">The coding tools on this computer can read your results here, but not your recordings.</p>}
    </>
  );
  const about = data && (
    <About store={store} profile={data.profile} onSaved={() => { void gather(store).then(setData); void shareResults(store); }} />
  );

  if (!connection || settings) {
    return (
      <>
        <h1>Coach</h1>
        <p className="lead">Ask what to work on, get a line to repeat, or plan a talk.</p>
        {top}
        {tools && about}
        {problem && <p className="note" role="alert">{problem}</p>}
        <Connect current={connection} onDone={(c) => { setConnection(c); setSettings(false); setProblem(''); }} />
      </>
    );
  }
  return (
    <>
      <h1>Coach</h1>
      {top}
      <p className="small">
        {SERVICES[connection.service].pays}, with {connection.model}.{' '}
        <button className="link" onClick={() => setSettings(true)}>Change</button>
      </p>
      {about}
      <details className="why">
        <summary>What the coach is told</summary>
        {data && <pre className="facts-sent">{brief(data, content)}</pre>}
        <p>
          It also gets this chat. It never gets your recordings, and it has not heard you. The app checks each answer and
          refuses numbers that nobody measured. It can still give poor advice, so trust your ear and your listeners first.
        </p>
      </details>

      <div className="chat" aria-live="polite">
        {lines.map((line, i) => (line.role === 'user'
          ? <p key={i} className="mine">{line.text}</p>
          : <Reply key={i} text={line.text} reply={line.reply} onSession={onSession} onCheck={onCheck} />))}
        {busy && <p className="small">Thinking…</p>}
      </div>
      {warning && (
        <div className="note" role="alert">
          <p><strong>{warning === 'emergency' ? 'Stop here and get help now.' : 'This needs a doctor, not a coach.'}</strong></p>
          {warning === 'emergency' && <p>Trouble breathing or suddenly slurred speech is an emergency. Call your local emergency number.</p>}
          {WARNING_SIGNS}
          <p>Your message was not sent to the AI.</p>
        </div>
      )}
      {problem && <p className="note" role="alert">{problem}</p>}
      <div ref={end} />

      {!lines.length && (
        <div className="row">{STARTERS.map((s) => <button key={s} disabled={busy} onClick={() => void ask(s)}>{s}</button>)}</div>
      )}
      <form className="ask" onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
        <label className="field">Ask your coach
          <textarea rows={2} maxLength={1500} value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void ask(text); } }} />
        </label>
        <button className="main" type="submit" disabled={busy}>Send</button>
      </form>
      {lines.length > 0 && (
        <button className="plain" disabled={busy} onClick={() => { setLines([]); setWarning(null); void store.saveChat([]); }}>Clear this chat</button>
      )}
    </>
  );
}

function About({ store, profile, onSaved }: { store: Store; profile: Profile; onSaved: () => void }) {
  const [goal, setGoal] = useState(profile.goal);
  const [about, setAbout] = useState(profile.about);
  const [saved, setSaved] = useState(false);
  const [open] = useState(!profile.goal && !profile.about); // Stays open after saving, so "Saved" can be seen.
  return (
    <details className="why" open={open}>
      <summary>Your goal</summary>
      <form onSubmit={(e) => { e.preventDefault(); void store.saveProfile({ goal: goal.trim(), about: about.trim() }).then(() => { setSaved(true); onSaved(); }); }}>
        <label className="field">What do you want to get better at?
          <input value={goal} maxLength={200} placeholder="Be clear in class presentations" onChange={(e) => { setGoal(e.target.value); setSaved(false); }} />
        </label>
        <label className="field">Anything else that helps (optional)
          <input value={about} maxLength={300} placeholder="Languages around you, sounds people miss" onChange={(e) => { setAbout(e.target.value); setSaved(false); }} />
        </label>
        <button type="submit">{saved ? 'Saved' : 'Save'}</button>
      </form>
    </details>
  );
}

function Reply({ text, reply, onSession, onCheck }: {
  text: string; reply?: CoachReply; onSession: (contrastId: string) => void; onCheck: () => void;
}) {
  return (
    <div className="theirs">
      <p>{text}</p>
      {reply?.repeat && <Repeat><p className="say">{reply.repeat}</p></Repeat>}
      {reply?.exercises.map((e) => <Suggested key={e.id} exercise={e} onSession={onSession} onCheck={onCheck} />)}
    </div>
  );
}

function Repeat({ children, onModel }: { children: React.ReactNode; onModel?: () => void }) {
  const rec = useRecorder(20);
  return (
    <section className="card">
      {children}
      {onModel && <div className="row"><button onClick={onModel}>Hear a model</button></div>}
      <RecordButton rec={rec} />
    </section>
  );
}

function Suggested({ exercise: e, onSession, onCheck }: { exercise: Exercise; onSession: (contrastId: string) => void; onCheck: () => void }) {
  switch (e.type) {
    case 'session': return <button onClick={() => onSession(e.contrastId)}>Start: {e.label}</button>;
    case 'check': return <button onClick={onCheck}>Open: {e.label}</button>;
    case 'phrase': {
      const contrast = contrastById(e.contrastId);
      const index = e.index * 2 + (e.side === 'b' ? 1 : 0);
      return (
        <Repeat onModel={() => void playLine(contrast, index)}>
          <Line contrast={contrast} index={index} />
          <p className="cue">{contrast.soundCue}</p>
        </Repeat>
      );
    }
    case 'stress': return <Repeat onModel={() => void play(stressClip(e.word)).catch(() => undefined)}><p className="say">{e.label}</p></Repeat>;
    case 'sentence': return <Repeat><p className="say">{e.label}</p></Repeat>;
  }
}
