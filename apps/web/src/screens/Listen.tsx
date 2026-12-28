import {
  type Answer, type Contrast, levelFrom, nextLevel, nextTrial, probeDue, PROBE_TRIALS, type Trial,
} from '@accentio/core';
import { useEffect, useRef, useState } from 'react';
import { play } from '../audio/player.ts';
import { trialClip, voices } from '../content.ts';
import type { StepProps } from './Practice.tsx';
import { TimeLeft, useTimer, Why } from './shared.tsx';

const LEVELS = { 1: 'One voice', 2: 'Mixed voices', 3: 'Whole sentences', 4: 'Sentences with noise' };
type Mode = 'loading' | 'ready' | 'practice' | 'offer' | 'probe';

export function Listen({ store, contrast, minutes, onNext }: StepProps & { contrast: Contrast }) {
  const [mode, setMode] = useState<Mode>('loading');
  const past = useRef<Answer[]>([]);
  const lastProbe = useRef<string>(undefined);

  useEffect(() => {
    void Promise.all([store.answers(contrast.id), store.probes(contrast.id)]).then(([answers, probes]) => {
      past.current = answers;
      lastProbe.current = probes.at(-1)?.at;
      setMode('ready');
    });
  }, [store, contrast.id]);

  if (mode === 'loading') return null;
  if (mode === 'ready') {
    return (
      <>
        <h1>Which word do you hear?</h1>
        <p>You will hear many different voices. Tap the word they say. If you miss one, you hear it again.</p>
        <p className="cue">{contrast.soundCue}</p>
        <button className="main" onClick={() => setMode('practice')}>Play the first word</button>
        <Why source="https://doi.org/10.1017/S0272263125100879" grade="A">
          Hearing a sound difference in many voices trains your ear, and the gain lasts for months. {contrast.why} The
          voices here are computer-made, which has not been tested for this kind of training.
        </Why>
      </>
    );
  }
  if (mode === 'offer') {
    return (
      <>
        <h1>Try three new voices</h1>
        <p>You have not practised with these voices. {PROBE_TRIALS} words, with no hints. It shows whether the skill has really stuck.</p>
        <button className="main" onClick={() => setMode('probe')}>Start the test</button>
        <button onClick={onNext}>Skip it today</button>
      </>
    );
  }
  if (mode === 'probe') {
    return (
      <Trials key="probe" probe contrast={contrast} minutes={0} past={[]} onAnswer={(a) => store.addAnswer(a)}
        onEnd={async (all) => {
          const at = new Date().toISOString();
          await store.addProbe({ contrastId: contrast.id, at, correct: all.filter((a) => a.correct).length, total: all.length });
          onNext();
        }} />
    );
  }
  return (
    <Trials key="practice" contrast={contrast} minutes={minutes} past={past.current} onAnswer={(a) => store.addAnswer(a)}
      onEnd={(all) => {
        if (probeDue(levelFrom([...past.current, ...all]), lastProbe.current, new Date())) setMode('offer');
        else onNext();
      }} />
  );
}

function Trials({ contrast, minutes, past, probe = false, onAnswer, onEnd }: {
  contrast: Contrast; minutes: number; past: Answer[]; probe?: boolean;
  onAnswer: (a: Answer) => Promise<void>; onEnd: (all: Answer[]) => void;
}) {
  const pool = probe ? voices.heldBack : voices.train;
  const done = useRef<Answer[]>([]);
  const level = useRef(probe ? 2 as const : levelFrom(past));
  const make = () => nextTrial(contrast, level.current, [...past, ...done.current], pool, Math.random);
  const [trial, setTrial] = useState<Trial>(make);
  const [missed, setMissed] = useState(false);
  const [verdict, setVerdict] = useState<'right' | 'wrong' | null>(null);
  const [message, setMessage] = useState('');
  const [problem, setProblem] = useState(false);
  const { left, over } = useTimer(minutes);

  const sound = () => {
    setProblem(false);
    return play(trialClip(trial), { noise: trial.level === 4 }).catch(() => setProblem(true));
  };
  useEffect(() => { void sound(); }, [trial]);

  const next = () => {
    if (probe ? done.current.length >= PROBE_TRIALS : over) return onEnd(done.current);
    if (!probe) {
      const to = nextLevel(level.current, [...past, ...done.current]);
      if (to !== level.current) {
        setMessage(to > level.current ? `Moving up: ${LEVELS[to].toLowerCase()}` : `Back a step: ${LEVELS[to].toLowerCase()}`);
        level.current = to;
      } else setMessage('');
    }
    setMissed(false);
    setVerdict(null);
    setTrial(make());
  };

  const choose = async (word: string) => {
    if (verdict === 'right' || problem) return;
    const correct = word === trial.word;
    if (!missed) {
      const answer: Answer = { trial, correct, at: new Date().toISOString(), ...(probe ? { probe: true } : {}) };
      done.current.push(answer);
      await onAnswer(answer);
    }
    if (probe) return next();
    if (correct) {
      setVerdict('right');
      setTimeout(next, 650);
    } else {
      setMissed(true);
      setVerdict('wrong');
      void sound();
    }
  };

  const options = trial.side === 'a' ? [trial.word, trial.foil] : [trial.foil, trial.word];
  const right = done.current.filter((a) => a.correct).length;
  return (
    <>
      <h1 className="quiet">{probe ? 'New voices' : LEVELS[trial.level]}</h1>
      {!probe && <TimeLeft left={left} />}
      <p className="frame">{trial.phrase === undefined ? 'The word is ___.' : contrast.phrases[trial.phrase]!.frame}</p>
      <div className="answers">
        {options.map((w) => (
          <button key={w} disabled={problem} onClick={() => void choose(w)}
            className={verdict === 'right' && w === trial.word ? 'right' : verdict === 'wrong' && w === trial.word ? 'again' : ''}>
            {w}
          </button>
        ))}
      </div>
      <p className="verdict" role="status">
        {verdict === 'right' && !problem && '✓ Yes'}
        {verdict === 'wrong' && !problem && `It was “${trial.word}”. Listen again, then tap it.`}
        {!verdict && !problem && message}
        {problem && 'That sound did not load. Check your connection and press Play again.'}
      </p>
      <div className="row">
        <button onClick={() => void sound()}>Play again</button>
        {!probe && over && <button className="main" onClick={() => onEnd(done.current)}>Next step</button>}
        {!probe && !over && <button className="plain" onClick={() => onEnd(done.current)}>Skip ahead</button>}
      </div>
      <p className="small">{probe ? `${done.current.length + 1} of ${PROBE_TRIALS}` : `${right} of ${done.current.length} right today`}</p>
    </>
  );
}
