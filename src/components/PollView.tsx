import { useState } from 'react';
import { percent, tallyPoll } from '../polls';
import { useStore } from '../store';
import type { Post } from '../types';
import { CheckIcon } from './Icons';

/**
 * A question's poll. Results stay hidden until you vote (or choose to look), so
 * the first answers don't steer everyone else. Once shown, they can be split by
 * tradition to see how each church tends to answer.
 */
export function PollView({ post }: { post: Post }) {
  const { state, me, dispatch } = useStore();
  const [peek, setPeek] = useState(false);
  const [split, setSplit] = useState(false);
  const poll = post.poll;
  if (!poll) return null;

  const mine = poll.votes[me.id];
  const voted = mine !== undefined;
  const showResults = voted || peek || post.authorId === me.id;
  const tally = tallyPoll(poll, state.users);
  const votesLabel = `${tally.total} ${tally.total === 1 ? 'vote' : 'votes'}`;
  const stop = (e: React.MouseEvent) => e.stopPropagation();
  const vote = (i: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch({ type: 'vote', postId: post.id, option: i });
  };

  return (
    <div className="poll" onClick={stop}>
      {!showResults ? (
        <div className="poll-choices" role="group" aria-label="Poll choices">
          {poll.options.map((o, i) => (
            <button key={i} type="button" className="poll-choice" onClick={vote(i)}>
              {o}
            </button>
          ))}
        </div>
      ) : split ? (
        <div className="poll-split">
          <ul className="poll-legend" aria-label="Choices">
            {poll.options.map((o, i) => (
              <li key={i}>
                <i className={`poll-swatch poll-c${i}`} aria-hidden="true" />
                {o}
              </li>
            ))}
          </ul>
          {tally.byTradition.map((t) => (
            <div key={t.tradition} className="poll-trad">
              <span className="poll-trad-name">
                {t.tradition} <span className="muted">· {t.total}</span>
              </span>
              <span
                className="poll-stack"
                role="img"
                aria-label={`${t.tradition}: ${poll.options.map((o, i) => `${o} ${percent(t.counts[i], t.total)}%`).join(', ')}`}
              >
                {t.counts.map((c, i) => (c ? <i key={i} className={`poll-c${i}`} style={{ flexGrow: c }} title={`${poll.options[i]}: ${c}`} /> : null))}
              </span>
            </div>
          ))}
          {tally.total === 0 && <p className="muted small">No votes yet.</p>}
        </div>
      ) : (
        <ul className="poll-results" aria-label="Poll results">
          {poll.options.map((o, i) => {
            const pct = percent(tally.counts[i], tally.total);
            const chosen = mine === i;
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`poll-bar ${chosen ? 'chosen' : ''}`}
                  onClick={vote(i)}
                  aria-pressed={chosen}
                  aria-label={`${o}, ${pct}%${chosen ? ', your vote. Tap to take it back' : voted ? '. Tap to change your vote' : '. Tap to vote'}`}
                >
                  <span className="poll-fill" style={{ width: `${pct}%` }} aria-hidden="true" />
                  <span className="poll-label">
                    {o}
                    {chosen && <CheckIcon width={14} height={14} />}
                  </span>
                  <span className="poll-pct">{pct}%</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="poll-foot muted small">
        <span>{votesLabel}</span>
        {!showResults && (
          <button type="button" className="link" onClick={() => setPeek(true)}>
            See results
          </button>
        )}
        {showResults && tally.total > 0 && (
          <button type="button" className="link" aria-pressed={split} onClick={() => setSplit(!split)}>
            {split ? 'Show all together' : 'By tradition'}
          </button>
        )}
      </div>
    </div>
  );
}
