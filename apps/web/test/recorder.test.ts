import { expect, test, vi } from 'vitest';
import { fileEnding, pickMimeType, Recorder } from '../src/audio/recorder.ts';

const only = (...types: string[]) => (t: string) => types.includes(t);
test('prefers a format that every phone can play', () => {
  expect(pickMimeType(() => true)).toBe('audio/mp4;codecs=mp4a.40.2');
  expect(pickMimeType(only('audio/webm;codecs=opus'))).toBe('audio/webm;codecs=opus');
  expect(pickMimeType(only('audio/mp4'))).toBe('audio/mp4');
  expect(pickMimeType(() => false)).toBeNull();
  expect(fileEnding('audio/mp4;codecs=mp4a.40.2')).toBe('m4a');
  expect(fileEnding('audio/webm;codecs=opus')).toBe('webm');
});

const stopTrack = vi.fn();
const stream = { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream;
class FakeMedia {
  static isTypeSupported = () => true;
  ondataavailable?: (e: { data: Blob }) => void;
  onstop?: () => void;
  mimeType: string;
  stream: MediaStream;
  constructor(s: MediaStream, o: { mimeType: string }) { this.stream = s; this.mimeType = o.mimeType; }
  start() {}
  stop() { this.ondataavailable?.({ data: new Blob(['abc']) }); this.onstop?.(); }
}
const Media = FakeMedia as unknown as typeof MediaRecorder;

test('records, returns the sound and turns the microphone off', async () => {
  const r = new Recorder({ getMicrophone: async () => stream, Recorder: Media });
  await r.start();
  expect(r.state).toBe('recording');
  const blob = await r.stop();
  expect(blob.size).toBe(3);
  expect(stopTrack).toHaveBeenCalledOnce();
  expect(r.state).toBe('idle');
});
test('a refused microphone is a state, not a crash', async () => {
  const r = new Recorder({ getMicrophone: async () => { throw new Error('NotAllowedError'); }, Recorder: Media });
  await r.start();
  expect(r.state).toBe('refused');
});
test('an old browser is unsupported', () => {
  expect(new Recorder(null).state).toBe('unsupported');
});
