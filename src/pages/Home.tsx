import { Fragment, useMemo, useState } from 'react';
import { suggestsCircles } from '../circles/safety';
import { Composer } from '../components/Composer';
import { PostCard } from '../components/PostCard';
import { useStore } from '../store';
import type { Post } from '../types';
import { gatheredScore, traditionsInReplies } from '../utils';
import { readingReminder } from './circles/shared';
import { localDate } from '../circles/dates';
import { DawnIcon } from '../components/Icons';
import { momentsOn, verseForDate } from '../moments';

export interface FeedItem {
  post: Post;
  repostedBy?: string;
  key: string;
}

type Tab = 'gathered' | 'perspectives' | 'following' | 'latest';
const TABS: { key: Tab; label: string; hint: string }[] = [
  { key: 'gathered', label: 'Gathered', hint: 'Recent posts, with devotions, prayer and cross-tradition conversations lifted.' },
  { key: 'perspectives', label: 'Perspectives', hint: 'Conversations where several traditions are answering.' },
  { key: 'following', label: 'Following', hint: 'People you follow, newest first.' },
  { key: 'latest', label: 'Latest', hint: 'Everything, newest first.' },
];

export function Home() {
  const { state, me, repliesTo, hasDevotion, myCircle } = useStore();
  const [tab, setTab] = useState<Tab>('gathered');

  const feed = useMemo<FeedItem[]>(() => {
    const top = Object.values(state.posts).filter((p) => !p.replyToId);
    const traditions = (p: Post) => traditionsInReplies(repliesTo(p.id), state.users).length;
    const byTime = (a: Post, b: Post) => b.createdAt.localeCompare(a.createdAt);
    const plain = (list: Post[]) => list.map((post) => ({ post, key: post.id }));

    if (tab === 'latest') return plain(top.sort(byTime));
    if (tab === 'perspectives')
      return plain(top.filter((p) => traditions(p) >= 2).sort((a, b) => traditions(b) - traditions(a) || byTime(a, b)));
    if (tab === 'following') {
      const visible = new Set([me.id, ...me.following]);
      const items: (FeedItem & { at: string })[] = [];
      for (const post of top) {
        if (visible.has(post.authorId)) items.push({ post, key: post.id, at: post.createdAt });
        else {
          const by = post.reposts.find((u) => visible.has(u));
          if (by) items.push({ post, repostedBy: by, key: `${post.id}-rp`, at: post.createdAt });
        }
      }
      return items.sort((a, b) => b.at.localeCompare(a.at));
    }
    return plain(
      top
        .map((p) => ({ p, s: gatheredScore(p, traditions(p), me.following.includes(p.authorId)) }))
        .sort((a, b) => b.s - a.s)
        .map((x) => x.p),
    );
    // repliesTo is derived from state.posts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.posts, state.users, me, tab]);

  const needsDevotion = !hasDevotion(me.id);
  const reminder = readingReminder(me.id, myCircle);
  // Invite people who aren't in a circle, under the first post about struggling to read Scripture.
  const struggleId = myCircle ? undefined : feed.find((i) => suggestsCircles(i.post.text))?.post.id;
  const current = TABS.find((t) => t.key === tab)!;

  return (
    <>
      <div className="page-header sticky">
        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.key} role="tab" aria-selected={tab === t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>
      {reminder && (
        <a className="circle-reminder" href="#/circles">
          <b>Today's reading is ready.</b> {reminder} · Open circle →
        </a>
      )}
      <TodayStrip />
      {needsDevotion ? (
        <div className="devotion-prompt">
          <p className="eyebrow">Begin with a verse</p>
          <p>Every member starts by sharing a devotion. Choose a passage and say how it is speaking to you.</p>
          <Composer initialKind="devotion" lockKind />
        </div>
      ) : (
        <div className="home-composer">
          <Composer />
        </div>
      )}
      <p className="tab-hint muted small">{current.hint}</p>
      {feed.length === 0 ? (
        <Empty
          title={tab === 'following' ? 'No one followed yet' : 'Nothing here yet'}
          body={tab === 'following' ? 'Follow members from Explore to fill this timeline.' : 'When conversations start, they will show up here.'}
        />
      ) : (
        feed.map((item) => (
          <Fragment key={item.key}>
            <PostCard post={item.post} repostedBy={item.repostedBy} showWhy />
            {item.post.id === struggleId && !item.repostedBy && (
              <aside className="circle-suggest">
                <span className="eyebrow">Reading Circles</span>
                <h3>You don't have to do this alone</h3>
                <p>Read a few minutes a day with 6–8 people on the same plan. Miss a day and your circle welcomes you back. Progress never resets.</p>
                <a className="btn btn-primary btn-sm" href="#/circles">See Reading Circles</a>
              </aside>
            )}
          </Fragment>
        ))
      )}
    </>
  );
}

/** The way in to Verse of the Day, at the top of Home. */
function TodayStrip() {
  const { state, me } = useStore();
  const today = localDate();
  const verse = verseForDate(today);
  const moments = momentsOn(state.moments, today);
  const shared = moments.some((m) => m.authorId === me.id);
  const others = moments.filter((m) => m.authorId !== me.id).length;
  return (
    <a className="today-strip" href="#/today">
      <DawnIcon width={22} height={22} />
      <span className="today-strip-text">
        <span className="today-strip-ref">Verse of the Day · {verse.ref}</span>
        <span className="today-strip-prompt">{shared ? `You answered ✓${others ? ` · ${others} other${others === 1 ? '' : 's'} shared` : ''}` : verse.prompt}</span>
      </span>
      <span className="today-strip-go" aria-hidden="true">
        {shared ? 'Open' : 'Answer'} →
      </span>
    </a>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p className="muted">{body}</p>
    </div>
  );
}
