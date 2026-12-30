/** Makes speech-like sound with known answers: vowel-like bursts, with a pause after every 12. */
export function fakeSpeech({ seconds = 30, perSecond = 4, pause = 0.6, hz = 150, swing = 0, rate = 16_000, noise = 0, level = 0.3 } = {}) {
  const samples = new Float32Array(seconds * rate);
  const group = 12 / perSecond;
  let phase = 0;
  let syllables = 0;
  let last = -1;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const inGroup = t % (group + pause);
    const number = Math.floor(t / (group + pause)) * 12 + Math.floor(inGroup * perSecond);
    phase += (2 * Math.PI * hz * 2 ** ((swing / 2 / 12) * Math.sin(t * 2.1))) / rate;
    let value = 0;
    if (inGroup < group) {
      if (number !== last) { last = number; syllables++; }
      const shape = Math.sin(Math.PI * ((inGroup * perSecond) % 1)) ** 2 * 0.95 + 0.05;
      for (let h = 1; h <= 8; h++) value += Math.sin(h * phase) / h;
      value *= shape * level * 0.5;
    }
    samples[i] = value + (Math.random() * 2 - 1) * noise;
  }
  return { samples, rate, syllables };
}
