import type { Contrast } from '@accentio/core';
import { useEffect, useState } from 'react';
import { speaking } from '../content.ts';
import type { StepProps } from './Practice.tsx';
import { TalkReport } from './TalkReport.tsx';
import { newId, RecordButton, TimeLeft, useRecorder, useTimer, Why } from './shared.tsx';

export function Use({ store, contrast, minutes, onNext }: StepProps & { contrast: Contrast }) {
  const [prompt, setPrompt] = useState(() => Math.floor(Math.random() * speaking.prompts.length));
  const [kept, setKept] = useState<'no' | 'yes' | 'full'>('no');
  const { left, over } = useTimer(minutes);
  const rec = useRecorder(60);
  useEffect(() => setKept('no'), [rec.blob]);
  const keep = () => store.saveRecording({
    id: newId(), kind: 'talk', label: speaking.prompts[prompt]!, blob: rec.blob!, at: new Date().toISOString(),
  }).then(() => setKept('yes'), () => setKept('full'));
  return (
    <>
      <h1>Use it</h1>
      <TimeLeft left={left} />
      <p className="say">{speaking.prompts[prompt]}</p>
      <p>Talk for up to a minute. Try to use a few words with {contrast.title}.</p>
      <RecordButton rec={rec} label="Start talking" />
      {rec.blob && (
        <>
          <TalkReport store={store} blob={rec.blob} />
          <p>Choose one thing to keep and one thing to change.</p>
          <div className="row">
            <button disabled={kept === 'yes'} onClick={() => void keep()}>{kept === 'yes' ? 'Saved on this device' : 'Save this recording'}</button>
          </div>
          {kept === 'full' && <p className="note" role="alert">There is no room left. Delete old recordings on the Progress page.</p>}
        </>
      )}
      <button className="plain" onClick={() => { rec.clear(); setPrompt((prompt + 1) % speaking.prompts.length); }}>Different topic</button>
      <Why source={speaking.useSource} grade="C">
        People improve most on what they drill. Free talk needs its own practice, or the gains stay in the exercises.
      </Why>
      <button className={over ? 'main wide' : 'wide'} onClick={onNext}>Next step</button>
    </>
  );
}
