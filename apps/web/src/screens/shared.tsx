import type { Grade } from '@accentio/core';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { playBlob, setSoundMode, stopSound } from '../audio/player.ts';
import { Recorder, type RecorderState } from '../audio/recorder.ts';

const GRADES: Record<Grade, string> = {
  A: 'strong evidence', B: 'good evidence with limits', C: 'early evidence', D: 'expert opinion',
};
export function Why({ children, source, grade }: { children: ReactNode; source: string; grade: Grade }) {
  return (
    <details className="why">
      <summary>Why this?</summary>
      <p>{children}</p>
      <p>Grade {grade}: {GRADES[grade]}. <a href={source} target="_blank" rel="noreferrer">Read the study</a></p>
    </details>
  );
}

/** Counts down, then stays at zero. It never cuts anyone off. */
export function useTimer(minutes: number): { left: number; over: boolean } {
  const [end] = useState(() => Date.now() + minutes * 60_000);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, end - now);
  return { left, over: left === 0 };
}
export function TimeLeft({ left }: { left: number }) {
  const s = Math.ceil(left / 1000);
  return <p className="time">{s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left` : 'Time is up. Finish when you are ready.'}</p>;
}

export function useRecorder(maxSeconds = 60) {
  const recorder = useRef<Recorder>(null);
  recorder.current ??= new Recorder();
  const [state, setState] = useState<RecorderState>(recorder.current.state);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [seconds, setSeconds] = useState(0);

  const stop = async () => {
    if (recorder.current!.state !== 'recording') return;
    const result = await recorder.current!.stop();
    setSoundMode('playback');
    setState(recorder.current!.state);
    setBlob(result);
  };
  const start = async () => {
    stopSound();
    setSoundMode('play-and-record');
    setBlob(null);
    setSeconds(0);
    await recorder.current!.start();
    setState(recorder.current!.state);
  };
  useEffect(() => {
    if (state !== 'recording') return;
    const began = Date.now();
    const id = setInterval(() => {
      const passed = Math.floor((Date.now() - began) / 1000);
      setSeconds(passed);
      if (passed >= maxSeconds) void stop();
    }, 250);
    return () => clearInterval(id);
  }, [state, maxSeconds]);
  useEffect(() => () => { if (recorder.current?.state === 'recording') void recorder.current.stop(); }, []);
  return { state, blob, seconds, start, stop, clear: () => setBlob(null) };
}

export function RecordButton({ rec, label = 'Record' }: { rec: ReturnType<typeof useRecorder>; label?: string }) {
  if (rec.state === 'refused') {
    return (
      <p className="note" role="alert">
        The microphone is off for this site. Turn it on in your browser's site settings, then reload the page.
        You can still say each one aloud and compare by ear.
      </p>
    );
  }
  if (rec.state === 'unsupported') {
    return <p className="note" role="alert">This browser cannot record. You can still say each one aloud and compare by ear.</p>;
  }
  const recording = rec.state === 'recording';
  return (
    <div className="row">
      <button className={recording ? 'main live' : 'main'} onClick={recording ? rec.stop : rec.start}>
        {recording ? `Stop (${rec.seconds}s)` : rec.blob ? 'Record again' : label}
      </button>
      {rec.blob && <button onClick={() => void playBlob(rec.blob!)}>Play mine</button>}
    </div>
  );
}

export const WARNING_SIGNS = (
  <>
    <p>
      See a doctor if you have been hoarse for more than three weeks. Go straight away if you cough up blood, have
      trouble breathing or swallowing, feel a lump in your neck, or lose your voice for more than a few days.
    </p>
    <p><strong>Sudden slurred speech is an emergency. Call your local emergency number.</strong></p>
  </>
);
export const percent = (correct: number, total: number) => (total ? `${Math.round((100 * correct) / total)}%` : '–');
export const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
export const newId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
