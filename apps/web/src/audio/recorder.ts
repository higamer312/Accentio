export type RecorderState = 'idle' | 'recording' | 'refused' | 'unsupported';

// MP4 first: recordings get sent to listeners, and iPhones cannot play WebM reliably.
const TYPES = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'];

export function pickMimeType(supported: (type: string) => boolean): string | null {
  return TYPES.find(supported) ?? null;
}
export const fileEnding = (type: string) => (type.includes('mp4') ? 'm4a' : 'webm');

interface Tools {
  getMicrophone(): Promise<MediaStream>;
  Recorder: typeof MediaRecorder;
}
const browserTools = (): Tools | null =>
  typeof MediaRecorder === 'undefined' || !navigator.mediaDevices ? null : {
    getMicrophone: () => navigator.mediaDevices.getUserMedia({ audio: true }),
    Recorder: MediaRecorder,
  };

export class Recorder {
  state: RecorderState = 'idle';
  private media: MediaRecorder | undefined;
  private parts: Blob[] = [];
  private tools: Tools | null;

  constructor(tools: Tools | null = browserTools()) {
    this.tools = tools;
    if (!tools || !pickMimeType((t) => tools.Recorder.isTypeSupported(t))) this.state = 'unsupported';
  }

  async start(): Promise<void> {
    if (!this.tools || this.state === 'unsupported' || this.state === 'recording') return;
    const { Recorder: Media, getMicrophone } = this.tools;
    let stream: MediaStream;
    try {
      stream = await getMicrophone();
    } catch {
      this.state = 'refused';
      return;
    }
    this.parts = [];
    this.media = new Media(stream, { mimeType: pickMimeType((t) => Media.isTypeSupported(t))! });
    this.media.ondataavailable = (e) => { if (e.data.size) this.parts.push(e.data); };
    this.media.start();
    this.state = 'recording';
  }

  stop(): Promise<Blob> {
    const media = this.media;
    if (!media || this.state !== 'recording') return Promise.reject(new Error('Not recording'));
    return new Promise((resolve) => {
      media.onstop = () => {
        for (const track of media.stream.getTracks()) track.stop();
        this.state = 'idle';
        resolve(new Blob(this.parts, { type: media.mimeType }));
      };
      media.stop();
    });
  }
}
