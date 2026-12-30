import { fetchClip } from '../offline.ts';

let context: AudioContext | undefined;
let stopCurrent: (() => void) | undefined;
let latest = 0;

function audio(): AudioContext {
  context ??= new AudioContext();
  return context;
}

/** On iPhones, "playback" is heard even when the ring switch is off, but recording needs its own mode. */
export function setSoundMode(mode: 'playback' | 'play-and-record'): void {
  const session = (navigator as { audioSession?: { type: string } }).audioSession;
  if (session) session.type = mode;
}

/** Phones only allow sound after a tap, so call this from the first one. */
export function unlockSound(): void {
  setSoundMode('playback');
  void audio().resume();
}

/** Speech-shaped noise: quiet hiss with the high end rolled off. */
function noise(ctx: AudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let low = 0;
  for (let i = 0; i < data.length; i++) data[i] = low = low * 0.9 + (Math.random() * 2 - 1) * 0.1;
  const node = ctx.createBufferSource();
  node.buffer = buffer;
  return node;
}

export function stopSound(): void {
  latest++;
  stopCurrent?.();
}

async function playBytes(load: Promise<ArrayBuffer>, withNoise: boolean): Promise<boolean> {
  const request = ++latest;
  const ctx = audio();
  await ctx.resume();
  const buffer = await ctx.decodeAudioData(await load);
  if (request !== latest) return false; // A newer sound was asked for while this one loaded.
  stopCurrent?.();
  return new Promise<boolean>((resolve) => {
    const voice = ctx.createBufferSource();
    voice.buffer = buffer;
    voice.connect(ctx.destination);
    const nodes: AudioBufferSourceNode[] = [voice];
    if (withNoise) {
      const hiss = noise(ctx, buffer.duration);
      const gain = ctx.createGain();
      gain.gain.value = 0.5;
      hiss.connect(gain).connect(ctx.destination);
      nodes.push(hiss);
    }
    const end = (whole: boolean) => {
      if (stopCurrent === stop) stopCurrent = undefined;
      resolve(whole);
    };
    const stop = () => { for (const n of nodes) n.stop(); end(false); };
    stopCurrent = stop;
    voice.onended = () => end(true);
    for (const n of nodes) n.start();
  });
}

/** The sound as plain numbers, at the rate the measurements were tested at. */
export async function samplesOf(blob: Blob): Promise<{ samples: Float32Array; rate: number }> {
  const rate = 16_000;
  const buffer = await new OfflineAudioContext(1, 1, rate).decodeAudioData(await blob.arrayBuffer());
  return { samples: buffer.getChannelData(0), rate };
}

/** Resolves when the clip ends or another sound replaces it. */
export async function play(url: string, options: { noise?: boolean } = {}): Promise<void> {
  await playBytes(fetchClip(url), options.noise ?? false);
}
/** Resolves to true if it played to the end. */
export function playBlob(blob: Blob): Promise<boolean> {
  return playBytes(blob.arrayBuffer(), false);
}
