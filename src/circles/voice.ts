// Voice notes for Reading Circles: recording from the microphone, and storing
// the audio. Audio lives in IndexedDB, keyed by the note's id, because a few
// voice notes would fill the localStorage quota the rest of the app shares.
// The message itself only carries the id, the length and a small waveform.

import { useMotionValue } from 'motion/react';
import { useCallback, useEffect, useRef } from 'react';

/** Longest note, in seconds. The recorder sends on its own when it gets there. */
export const MAX_VOICE_SECONDS = 120;
/** Bars drawn for a sent note's waveform. */
const PEAKS = 36;

const DB = 'selah-voice';
const STORE = 'notes';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = run(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export const saveVoice = (id: string, blob: Blob) => tx('readwrite', (s) => s.put(blob, id));
export const loadVoice = (id: string) => tx<Blob | undefined>('readonly', (s) => s.get(id) as IDBRequest<Blob | undefined>);

export const voiceId = () => `vn_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Whether this browser can record at all. */
export const canRecord = () =>
  typeof window !== 'undefined' && typeof MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);

/** Squeezes the level samples taken while recording into `PEAKS` bars from 0 to 1. */
export function toPeaks(samples: number[], count = PEAKS): number[] {
  if (samples.length === 0) return Array.from({ length: count }, () => 0.15);
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const from = Math.floor((i / count) * samples.length);
    const to = Math.max(from + 1, Math.floor(((i + 1) / count) * samples.length));
    const slice = samples.slice(from, to);
    out.push(Math.max(...slice));
  }
  const top = Math.max(...out, 0.05);
  return out.map((v) => Math.round(Math.max(0.1, v / top) * 100) / 100);
}

type Session = {
  stream: MediaStream;
  recorder: MediaRecorder;
  audio: AudioContext;
  chunks: Blob[];
  samples: number[];
  raf: number;
};

export type Recording = { blob: Blob; peaks: number[] };

/**
 * Records from the microphone and reports the input level (0 to 1) as a
 * MotionValue, for VoiceNote's live waveform. `start` asks for the mic and
 * rejects if the person says no; `finish` resolves with the audio; `cancel`
 * throws it away. Either can be called while `start` is still waiting on the
 * permission prompt, and wins once it resolves.
 */
export function useVoiceRecorder() {
  const level = useMotionValue(0);
  const session = useRef<Session | null>(null);
  const starting = useRef<Promise<void> | null>(null);
  // Set when a stop arrives before the mic opened, so the session is closed on arrival.
  const abandoned = useRef(false);

  const teardown = useCallback(
    (s: Session) => {
      cancelAnimationFrame(s.raf);
      s.stream.getTracks().forEach((t) => t.stop());
      void s.audio.close().catch(() => undefined);
      level.set(0);
    },
    [level],
  );

  const start = useCallback(() => {
    abandoned.current = false;
    const run = (async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const audio = new AudioContext();
      const analyser = audio.createAnalyser();
      analyser.fftSize = 1024;
      audio.createMediaStreamSource(stream).connect(analyser);
      const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((m) => MediaRecorder.isTypeSupported(m));
      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32_000 } : undefined);
      const s: Session = { stream, recorder, audio, chunks: [], samples: [], raf: 0 };
      recorder.ondataavailable = (e) => e.data.size && s.chunks.push(e.data);
      recorder.start(250);

      const buf = new Float32Array(analyser.fftSize);
      let lastSample = 0;
      const tick = (now: number) => {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += v * v;
        // Speech RMS sits around 0.02–0.2; this maps it onto most of 0–1.
        const value = Math.min(1, Math.sqrt(sum / buf.length) * 5);
        level.set(value);
        if (now - lastSample >= 100) {
          s.samples.push(value);
          lastSample = now;
        }
        s.raf = requestAnimationFrame(tick);
      };
      s.raf = requestAnimationFrame(tick);

      if (abandoned.current) {
        recorder.stop();
        teardown(s);
        return;
      }
      session.current = s;
    })();
    starting.current = run;
    return run;
  }, [level, teardown]);

  const finish = useCallback(async (): Promise<Recording | null> => {
    try {
      await starting.current;
    } catch {
      return null;
    }
    const s = session.current;
    session.current = null;
    if (!s) return null;
    const stopped = new Promise<void>((resolve) => {
      s.recorder.onstop = () => resolve();
    });
    s.recorder.stop();
    await stopped;
    teardown(s);
    return { blob: new Blob(s.chunks, { type: s.recorder.mimeType || 'audio/webm' }), peaks: toPeaks(s.samples) };
  }, [teardown]);

  const cancel = useCallback(() => {
    abandoned.current = true;
    const s = session.current;
    session.current = null;
    if (!s) return;
    if (s.recorder.state !== 'inactive') s.recorder.stop();
    teardown(s);
  }, [teardown]);

  // Leaving the page mid-recording releases the mic.
  useEffect(() => cancel, [cancel]);

  return { level, start, finish, cancel };
}
