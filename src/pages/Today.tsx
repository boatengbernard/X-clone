import { useEffect, useState, type FormEvent } from 'react';
import { gatewayLink, bibleById } from '../bible';
import { localDate } from '../circles/dates';
import { loadPassage } from '../circles/passage';
import { CRISIS_HELP, mentionsCrisis } from '../circles/safety';
import { canRecord, MAX_VOICE_SECONDS, saveVoice, useVoiceRecorder, voiceId } from '../circles/voice';
import { Avatar, TraditionTag, UserName } from '../components/Avatar';
import { ConfirmDialog } from '../components/Dialogs';
import { AvatarGroup } from '../components/motion/AvatarGroup';
import { VoiceNote } from '../components/motion/VoiceNote';
import { PageHeader } from '../components/PageHeader';
import { VoicePlayer } from '../components/VoicePlayer';
import { momentsOn, verseForDate } from '../moments';
import { useStore } from '../store';
import type { Moment } from '../types';
import { timeAgo } from '../utils';

/** Today's passage in the member's chosen Bible, or undefined while it loads or when it can't be fetched. */
function usePassageText(ref: string, translation: string) {
  const [state, setState] = useState<{ key: string; text?: string; failed?: boolean }>({ key: '' });
  const key = `${translation}:${ref}`;
  useEffect(() => {
    let live = true;
    loadPassage(ref, translation)
      .then((v) => live && setState({ key, text: v.map((x) => x.text).join(' ') }))
      .catch(() => live && setState({ key, failed: true }));
    return () => {
      live = false;
    };
  }, [key, ref, translation]);
  return state.key === key ? state : { key };
}

/**
 * Verse of the Day. Everyone reads the same passage and answers the same
 * question. Other people's moments open once you share your own, and they
 * belong to today only.
 */
export function Today() {
  const { state, me, dispatch } = useStore();
  const today = localDate();
  const verse = verseForDate(today);
  const bible = bibleById(me.bible);
  const passage = usePassageText(verse.ref, bible.id);
  const all = momentsOn(state.moments, today);
  const mine = all.find((m) => m.authorId === me.id);
  const others = all.filter((m) => m.authorId !== me.id && state.users[m.authorId]);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const showComposer = !mine || editing;

  return (
    <div className="rc today">
      <PageHeader title="Verse of the Day" subtitle={new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} />

      <section className="today-verse" aria-label="Today's passage">
        <span className="eyebrow">
          {verse.ref} · {bible.abbr}
        </span>
        {passage.text ? (
          <blockquote>{passage.text}</blockquote>
        ) : passage.failed ? (
          <p className="muted">
            The passage couldn't load.{' '}
            <a className="link" href={gatewayLink(verse.ref, bible.id)} target="_blank" rel="noreferrer noopener">
              Read {verse.ref} on BibleGateway
            </a>
          </p>
        ) : (
          <p className="muted">Loading the passage…</p>
        )}
        <p className="today-prompt">{verse.prompt}</p>
      </section>

      {showComposer ? (
        <MomentComposer date={today} initial={mine} othersCount={others.length} onDone={() => setEditing(false)} />
      ) : (
        <section className="today-mine" aria-label="Your moment">
          <MomentItem moment={mine!} />
          <div className="row">
            <button className="link" onClick={() => setEditing(true)}>
              Change it
            </button>
            <button className="link danger-link" onClick={() => setConfirmDelete(true)}>
              Remove
            </button>
          </div>
        </section>
      )}

      {mine ? (
        <section aria-label="Everyone's moments">
          <h2 className="today-heading">
            {others.length === 0 ? 'You are the first today' : `${others.length} ${others.length === 1 ? 'other person' : 'others'} shared today`}
          </h2>
          {others.length === 0 && <p className="muted pad">When others answer, they will show up here. Come back this evening.</p>}
          <ol className="moments">
            {others.map((m) => (
              <li key={m.id}>
                <MomentItem moment={m} />
              </li>
            ))}
          </ol>
        </section>
      ) : (
        others.length > 0 && (
          <section className="today-locked" aria-label="Moments from others">
            <AvatarGroup
              members={others.map((m) => {
                const u = state.users[m.authorId];
                return { id: u.id, name: u.name, color: u.avatarColor, href: `#/${u.handle}` };
              })}
              max={5}
              size="sm"
              label="Shared today"
            />
            <p>
              <b>
                {others.length} {others.length === 1 ? 'person has' : 'people have'} answered today.
              </b>{' '}
              Share yours to read theirs.
            </p>
          </section>
        )
      )}
      <p className="muted small pad">Moments are for today only. They clear at midnight, and nobody sees counts of who read what.</p>

      {confirmDelete && mine && (
        <ConfirmDialog
          title="Remove your moment?"
          body="It will disappear for everyone. You can share a new one today."
          confirmLabel="Remove"
          danger
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => dispatch({ type: 'deleteMoment', momentId: mine.id })}
        />
      )}
    </div>
  );
}

function MomentComposer({ date, initial, othersCount, onDone }: { date: string; initial?: Moment; othersCount: number; onDone: () => void }) {
  const { dispatch } = useStore();
  const [draft, setDraft] = useState(initial?.text ?? '');
  const recorder = useVoiceRecorder();
  const [voiceKey, setVoiceKey] = useState(0);
  const [voiceError, setVoiceError] = useState('');
  const [recordable] = useState(canRecord);

  function startVoice() {
    setVoiceError('');
    recorder.start().catch(() => {
      setVoiceError("Selah couldn't use your microphone. Allow it for this site in your browser's settings, then try again.");
      setVoiceKey((k) => k + 1);
    });
  }

  async function sendVoice(durationMs: number) {
    const recording = await recorder.finish();
    if (!recording || recording.blob.size === 0) return;
    if (durationMs < 800) {
      setVoiceError('That was too short to share. Tap the mic and speak for a moment.');
      return;
    }
    const id = voiceId();
    try {
      await saveVoice(id, recording.blob);
    } catch {
      setVoiceError("Your voice note couldn't be saved in this browser. Try typing it instead.");
      return;
    }
    dispatch({ type: 'moment', date, text: draft, voice: { id, durationMs, peaks: recording.peaks } });
    onDone();
  }

  function share(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim() && !initial?.voice) return;
    dispatch({ type: 'moment', date, text: draft, voice: initial?.voice });
    onDone();
  }

  return (
    <form className="today-compose" onSubmit={share}>
      <label htmlFor="moment-text" className="sr-only">
        Your answer
      </label>
      <textarea id="moment-text" rows={3} maxLength={280} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="A line or two is plenty" />
      {mentionsCrisis(draft) && (
        <div className="crisis" role="alert">
          <strong>You matter, and you don't have to carry this alone.</strong>
          <p>Please talk to someone right now:</p>
          <ul>
            {CRISIS_HELP.map((h) => (
              <li key={h.label}>
                <b>{h.label}:</b> {h.detail}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="compose-foot">
        {recordable && (
          <VoiceNote
            key={voiceKey}
            level={recorder.level}
            onRecordStart={startVoice}
            onDiscard={recorder.cancel}
            onSend={(ms) => void sendVoice(ms)}
            maxDuration={MAX_VOICE_SECONDS}
            labels={{ send: 'Share as a voice note' }}
          />
        )}
        {initial && (
          <button type="button" className="btn btn-outline small" onClick={onDone}>
            Cancel
          </button>
        )}
        <button className="btn btn-primary small" disabled={!draft.trim() && !initial?.voice}>
          {initial ? 'Save' : othersCount > 0 ? 'Share and see theirs' : 'Share'}
        </button>
      </div>
      {voiceError && (
        <p className="voice-error" role="alert">
          {voiceError}
        </p>
      )}
    </form>
  );
}

function MomentItem({ moment }: { moment: Moment }) {
  const { state, me } = useStore();
  const author = state.users[moment.authorId];
  if (!author) return null;
  return (
    <article className="moment">
      <Avatar user={author} size={36} />
      <div className="moment-body">
        <header className="post-header">
          {author.id === me.id ? <strong>You</strong> : <UserName user={author} />}
          <TraditionTag user={author} />
          <time className="muted" dateTime={moment.createdAt}>
            · {timeAgo(moment.createdAt)}
          </time>
        </header>
        {moment.text && <p className="moment-text">{moment.text}</p>}
        {moment.voice && <VoicePlayer clip={moment.voice} />}
      </div>
    </article>
  );
}
