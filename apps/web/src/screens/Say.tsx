import type { Contrast } from '@accentio/core';
import { useState } from 'react';
import { play } from '../audio/player.ts';
import { MODEL_VOICE, phraseClip } from '../content.ts';
import type { StepProps } from './Practice.tsx';
import { RecordButton, TimeLeft, useRecorder, useTimer, Why } from './shared.tsx';

/** Shows the sentence with the practised word marked. */
export function Line({ contrast, index }: { contrast: Contrast; index: number }) {
  const [before, after] = contrast.phrases[index >> 1]!.frame.split('___');
  return <p className="say">{before}<mark>{contrast.phrases[index >> 1]![index % 2 ? 'b' : 'a']}</mark>{after}</p>;
}
export const playLine = (c: Contrast, index: number) =>
  play(phraseClip(MODEL_VOICE, c.id, index >> 1, index % 2 ? 'b' : 'a')).catch(() => undefined);

export function Say({ contrast, minutes, onNext, onWeak }: StepProps & { contrast: Contrast; onWeak: (index: number) => void }) {
  const total = contrast.phrases.length * 2;
  const [index, setIndex] = useState(() => 2 * Math.floor(Math.random() * contrast.phrases.length));
  const { left, over } = useTimer(minutes);
  const rec = useRecorder(10);
  const move = () => { rec.clear(); setIndex((i) => (i + 1) % total); };
  return (
    <>
      <h1>Say it</h1>
      <TimeLeft left={left} />
      <Line contrast={contrast} index={index} />
      <p className="cue">{contrast.soundCue}</p>
      <div className="row"><button onClick={() => void playLine(contrast, index)}>Hear a model</button></div>
      <RecordButton rec={rec} />
      <p>Play both. Does the marked word sound like the one you meant?</p>
      <div className="row">
        <button onClick={move}>Yes, next one</button>
        <button onClick={() => { onWeak(index); move(); }}>Not yet, keep it for later</button>
      </div>
      <details className="why"><summary>I can't make this sound</summary><p>{contrast.mouthCue}</p></details>
      <Why source="https://doi.org/10.1111/lang.12345" grade="B">
        Working on specific sounds makes drilled speech clearer. How much carries over to free conversation is less
        certain. Judging your own recording is our design choice; it has not been tested against a teacher.
      </Why>
      <button className={over ? 'main wide' : 'wide'} onClick={onNext}>Next step</button>
    </>
  );
}
