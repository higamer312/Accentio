import type { Contrast } from '@accentio/core';
import type { StepProps } from './Practice.tsx';
import { Line, playLine } from './Say.tsx';
import { RecordButton, useRecorder } from './shared.tsx';

export function Redo({ session, contrast, onNext }: StepProps & { contrast: Contrast }) {
  const rec = useRecorder(10);
  const index = session.weak ?? 0;
  return (
    <>
      <h1>One more time</h1>
      <p>{session.weak === undefined ? 'Finish with one good sentence.' : 'This is the one you kept for later.'}</p>
      <Line contrast={contrast} index={index} />
      <p className="cue">{contrast.soundCue}</p>
      <div className="row"><button onClick={() => void playLine(contrast, index)}>Hear a model</button></div>
      <RecordButton rec={rec} />
      <button className="main wide" onClick={onNext}>Finish</button>
    </>
  );
}
