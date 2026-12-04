import { useState } from 'react';
import { navigate } from '../router';
import { useStore } from '../store';
import { KIND_LABEL, STANCE_LABEL, type Post } from '../types';
import { findVideo, fullDate, richText, timeAgo, traditionsInReplies, whyYouSee } from '../utils';
import { Avatar, TraditionTag, UserName } from './Avatar';
import { Composer } from './Composer';
import { ConfirmDialog, ReportDialog } from './Dialogs';
import { AmenIcon, AnsweredIcon, CandleIcon, MoreIcon, PassIcon, ReplyIcon, RepostIcon } from './Icons';
import { Modal } from './Modal';
import { ExpandableButton } from './motion/ExpandableControl';
import { PollView } from './PollView';
import { AnswerSheet, JournalSheet, MoreSheet, PassSheet } from './PostSheets';
import { VideoCard } from './VideoCard';

interface Props {
  post: Post;
  repostedBy?: string;
  detail?: boolean;
  showThreadLine?: boolean;
  showWhy?: boolean;
}

export function PostCard({ post, repostedBy, detail, showThreadLine, showWhy }: Props) {
  const { state, dispatch, me, repliesTo, myBookmarks, reportedByMe } = useStore();
  const [dialog, setDialog] = useState<'reply' | 'delete' | 'report' | 'more' | 'journal' | 'pass' | 'answer' | null>(null);
  const [toast, setToast] = useState('');
  const [revealed, setRevealed] = useState(false);
  const author = state.users[post.authorId];
  if (!author) return null;

  const parent = post.replyToId ? state.posts[post.replyToId] : undefined;
  const parentAuthor = parent ? state.users[parent.authorId] : undefined;
  const replies = repliesTo(post.id);
  const replyTraditions = traditionsInReplies(replies, state.users).length;
  const amened = post.amens.includes(me.id);
  const praying = post.praying.includes(me.id);
  const kept = myBookmarks.includes(post.id);
  const reported = reportedByMe(post.id);
  const reposter = repostedBy ? state.users[repostedBy] : undefined;
  const video = findVideo(post.text);
  const showPraying = post.kind === 'prayer' || post.kind === 'devotion';

  const stop = (fn: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    fn();
  };
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  if (reported && !revealed) {
    return (
      <div className="post post-hidden">
        <span className="muted">You reported this post. A moderator will review it.</span>
        <button className="link" onClick={() => setRevealed(true)}>
          Show anyway
        </button>
      </div>
    );
  }

  return (
    <article
      className={`post ${detail ? 'post-detail' : ''} ${showThreadLine ? 'post-ancestor' : ''} ${kept ? 'post-kept' : ''}`}
      onClick={detail ? undefined : () => navigate(`/post/${post.id}`)}
    >
      {kept && <span className="ribbon" role="img" aria-label="In your journal" title="In your journal" />}
      {reposter && (
        <div className="post-context">
          <RepostIcon width={14} height={14} />
          <a href={`#/${reposter.handle}`} onClick={(e) => e.stopPropagation()}>
            {reposter.id === me.id ? 'You' : reposter.name} reposted
          </a>
        </div>
      )}
      <div className="post-row">
        <div className="post-gutter">
          <Avatar user={author} size={detail ? 46 : 40} />
          {showThreadLine && <div className="thread-line" />}
        </div>
        <div className="post-main">
          <header className="post-header">
            <UserName user={author} />
            <TraditionTag user={author} />
            {!detail && (
              <time className="muted" dateTime={post.createdAt} title={fullDate(post.createdAt)}>
                · {timeAgo(post.createdAt)}
              </time>
            )}
          </header>

          {(post.kind !== 'post' || post.stance || (parentAuthor && !showThreadLine)) && (
            <div className="post-labels">
              {post.kind !== 'post' && (
                <span className={`kind kind-${post.kind}`}>
                  {KIND_LABEL[post.kind]}
                  {post.verse ? ` · ${post.verse}` : ''}
                </span>
              )}
              {post.answered && (
                <span className="kind kind-answered">
                  <AnsweredIcon width={13} height={13} filled /> Answered
                </span>
              )}
              {post.stance && <span className={`stance stance-${post.stance}`}>{STANCE_LABEL[post.stance]}</span>}
              {parentAuthor && !showThreadLine && (
                <span className="muted small">
                  Replying to{' '}
                  <a className="link" href={`#/${parentAuthor.handle}`} onClick={(e) => e.stopPropagation()}>
                    {parentAuthor.name}
                  </a>
                </span>
              )}
            </div>
          )}

          <div className={`post-text ${detail ? 'post-text-lg' : ''} ${post.kind === 'devotion' || post.kind === 'question' ? 'post-text-serif' : ''}`}>
            {richText(post.text)}
          </div>
          {post.answered && (
            <div className="answered-note">
              <p className="answered-head">
                <AnsweredIcon width={16} height={16} />
                <span>
                  {post.authorId === me.id ? 'You' : author.name.split(' ')[0]} shared an answer · <time dateTime={post.answered.at} title={fullDate(post.answered.at)}>{timeAgo(post.answered.at)}</time>
                </span>
              </p>
              <p className="answered-text">{richText(post.answered.text)}</p>
              {post.praying.length > 0 && (
                <p className="muted small">
                  {post.praying.length} {post.praying.length === 1 ? 'person' : 'people'} prayed{post.praying.includes(me.id) ? ', you among them' : ''}
                </p>
              )}
            </div>
          )}
          {post.poll && <PollView post={post} />}
          {detail && post.kind === 'prayer' && !post.replyToId && !post.answered && post.authorId === me.id && (
            <button className="answer-prompt" onClick={() => setDialog('answer')}>
              <AnsweredIcon width={16} height={16} />
              Has this been answered? Share the news
            </button>
          )}
          {video && <VideoCard video={video} />}
          {detail && <div className="muted post-meta">{fullDate(post.createdAt)}</div>}
          {showWhy && !post.replyToId && <div className="why">Why you see this: {whyYouSee(post, me, author, replyTraditions)}</div>}

          <div className="post-actions">
            <ExpandableButton
              className={`pill-x amen ${amened ? 'active' : ''}`}
              icon={<AmenIcon filled={amened} />}
              label="Amen"
              trailing={post.amens.length > 0 ? post.amens.length : null}
              aria-label={`Amen${post.amens.length ? `, ${post.amens.length}` : ''}`}
              aria-pressed={amened}
              expanded={amened}
              onClick={(e) => e.stopPropagation()}
              onExpandedChange={() => dispatch({ type: 'amen', postId: post.id })}
            />
            {showPraying && (
              <ExpandableButton
                className={`pill-x praying ${praying ? 'active' : ''}`}
                icon={<CandleIcon filled={praying} />}
                label="Praying"
                trailing={post.praying.length > 0 ? post.praying.length : null}
                aria-label={`Praying${post.praying.length ? `, ${post.praying.length}` : ''}`}
                aria-pressed={praying}
                expanded={praying}
                onClick={(e) => e.stopPropagation()}
                onExpandedChange={() => dispatch({ type: 'praying', postId: post.id })}
              />
            )}
            <button className="pill-btn reply" aria-label={`Reply, ${replies.length} ${replies.length === 1 ? 'reply' : 'replies'}`} onClick={stop(() => setDialog('reply'))}>
              <ReplyIcon />
              <span className="pill-word">Reply</span>
              {replies.length > 0 && <span className="pill-count">{replies.length}</span>}
            </button>
            <div className="post-actions-end">
              <button className="pass-btn" onClick={stop(() => setDialog('pass'))}>
                <PassIcon />
                <span className="pass-word">Pass it on</span>
              </button>
              <button className="more-btn" aria-label="More options" onClick={stop(() => setDialog('more'))}>
                <MoreIcon />
              </button>
            </div>
          </div>
        </div>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}
      {dialog && (
        <div onClick={(e) => e.stopPropagation()}>
          {dialog === 'reply' && (
            <Modal onClose={() => setDialog(null)}>
              <div className="reply-preview">
                <div className="post-row">
                  <div className="post-gutter">
                    <Avatar user={author} link={false} />
                    <div className="thread-line" />
                  </div>
                  <div className="post-main">
                    <header className="post-header">
                      <strong>{author.name}</strong>
                      <TraditionTag user={author} />
                    </header>
                    <div className="post-text">{post.text}</div>
                  </div>
                </div>
              </div>
              <Composer replyToId={post.id} autoFocus onPosted={() => setDialog(null)} />
            </Modal>
          )}
          {dialog === 'delete' && (
            <ConfirmDialog
              title="Delete post?"
              body="This removes the post and its replies. It can’t be undone."
              confirmLabel="Delete"
              danger
              onClose={() => setDialog(null)}
              onConfirm={() => {
                dispatch({ type: 'delete', postId: post.id });
                if (detail) navigate('/home');
              }}
            />
          )}
          {dialog === 'more' && (
            <MoreSheet
              post={post}
              onClose={() => setDialog(null)}
              onJournal={() => setDialog('journal')}
              onReport={() => setDialog('report')}
              onDelete={() => setDialog('delete')}
              onAnswer={() => setDialog('answer')}
              done={flash}
            />
          )}
          {dialog === 'journal' && <JournalSheet post={post} onClose={() => setDialog(null)} done={flash} />}
          {dialog === 'answer' && <AnswerSheet post={post} onClose={() => setDialog(null)} done={flash} />}
          {dialog === 'pass' && <PassSheet post={post} onClose={() => setDialog(null)} done={flash} />}
          {dialog === 'report' && <ReportDialog onClose={() => setDialog(null)} onSubmit={(reason) => dispatch({ type: 'report', postId: post.id, reason })} />}
        </div>
      )}
    </article>
  );
}
