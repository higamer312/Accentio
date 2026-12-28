import type { Contrast } from '@accentio/core';
import { useState } from 'react';
import { play } from '../audio/player.ts';
import { speaking, stressClip } from '../content.ts';
import type { StepProps } from './Practice.tsx';
import { RecordButton, TimeLeft, useRecorder, useTimer, Why } from './shared.tsx';

const SMALL = new Set(['the', 'a', 'to', 'in', 'on', 'at', 'for', 'was', 'of']);

export function Stress({ minutes, onNext }: StepProps & { contrast: Contrast }) {
  const [turn, setTurn] = useState(() => Math.floor(Math.random() * 1000));
  const [key, setKey] = useState(0);
  const { left, over } = useTimer(minutes);
  const rec = useRecorder(15);
  const isWord = turn % 2 === 0;
  const item = Math.floor(turn / 2);
  const word = speaking.stressWords[item % speaking.stressWords.length]!;
  const sentence = speaking.keyWordSentences[item % speaking.keyWordSentences.length]!.split(' ');
  const strongWords = sentence.map((w, i) => ({ w, i })).filter(({ w }) => !SMALL.has(w.toLowerCase()));
  const strong = strongWords[key % strongWords.length]!.i;
  const move = () => { rec.clear(); setKey(0); setTurn(turn + 1); };

  return (
    <>
      <h1>Stress it</h1>
      <TimeLeft left={left} />
      {isWord ? (
        <>
          <p>Make the tall part longer, louder and higher. Let the others shrink.</p>
          <p className="beats" aria-label={`${word.word}. The strong part is ${word.syllables[word.strong]}.`}>
            {word.syllables.map((s, i) => <span key={i} className={i === word.strong ? 'strong' : ''}>{s}</span>)}
          </p>
          <div className="row"><button onClick={() => void play(stressClip(word.word)).catch(() => undefined)}>Hear a model</button></div>
        </>
      ) : (
        <>
          <p>Make the marked word stand out. Keep the rest light. Then move it, and notice how the meaning changes.</p>
          <p className="say">{sentence.map((w, i) => <span key={i}>{i === strong ? <mark>{w}</mark> : w} </span>)}</p>
          <div className="row"><button onClick={() => { rec.clear(); setKey(key + 1); }}>Move the strong word</button></div>
        </>
      )}
      <RecordButton rec={rec} />
      <p>Tap along as you listen. Can you hear which part is strongest?</p>
      <button onClick={move}>Another one</button>
      <Why source={speaking.stressSource} grade="B">
        Stress in the wrong place makes English words harder to recognise. Computers score stress poorly, so your ear is
        the judge here.
      </Why>
      <button className={over ? 'main wide' : 'wide'} onClick={onNext}>Next step</button>
    </>
  );
}
