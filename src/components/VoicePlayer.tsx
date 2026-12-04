import { useEffect, useRef, useState } from 'react';
import type { VoiceClip } from '../circles/types';
import { loadVoice } from '../circles/voice';
import { PauseIcon, PlayIcon } from './Icons';

function clock(ms: number) {
  const seconds = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Plays a voice note (Reading Circles, Verse of the Day), filling its waveform as it goes. Audio loads on first play. */
export function VoicePlayer({ clip }: { clip: VoiceClip }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'missing'>('idle');
  const [progress, setProgress] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = useRef<string | null>(null);
  const raf = useRef(0);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      audio.current?.pause();
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );

  const follow = () => {
    const a = audio.current;
    if (!a) return;
    setProgress(Math.min(1, a.currentTime / (clip.durationMs / 1000)));
    raf.current = requestAnimationFrame(follow);
  };

  async function toggle() {
    if (status === 'playing') {
      audio.current?.pause();
      return;
    }
    if (!audio.current) {
      setStatus('loading');
      const blob = await loadVoice(clip.id).catch(() => undefined);
      if (!blob) {
        setStatus('missing');
        return;
      }
      url.current = URL.createObjectURL(blob);
      const a = new Audio(url.current);
      a.onplay = () => {
        setStatus('playing');
        raf.current = requestAnimationFrame(follow);
      };
      a.onpause = () => {
        cancelAnimationFrame(raf.current);
        setStatus('paused');
      };
      a.onended = () => {
        cancelAnimationFrame(raf.current);
        setProgress(0);
        setStatus('idle');
      };
      audio.current = a;
    }
    await audio.current.play().catch(() => setStatus('paused'));
  }

  if (status === 'missing')
    return <p className="voice-missing muted small">Voice note ({clock(clip.durationMs)}). The audio is saved on the device it was recorded on.</p>;

  const playing = status === 'playing';
  const shown = playing || status === 'paused' ? (clip.durationMs * progress) : clip.durationMs;
  return (
    <div className="voice-player">
      <button
        type="button"
        className="voice-play"
        onClick={() => void toggle()}
        aria-label={`${playing ? 'Pause' : 'Play'} voice note, ${clock(clip.durationMs)}`}
        disabled={status === 'loading'}
      >
        {playing ? <PauseIcon width={14} height={14} /> : <PlayIcon width={14} height={14} />}
      </button>
      <span className="voice-peaks" aria-hidden="true">
        {clip.peaks.map((p, i) => (
          <i key={i} className={i / clip.peaks.length < progress ? 'played' : ''} style={{ height: `${Math.max(12, p * 100)}%` }} />
        ))}
      </span>
      <span className="voice-time" aria-hidden="true">{clock(shown)}</span>
    </div>
  );
}
