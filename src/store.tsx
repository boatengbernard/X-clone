import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react';
import { circleReducer, circleViewFor, isCircleAction, type CircleAction } from './circles/reducer';
import { sampleCircles } from './circles/seed';
import { createSeedState, sampleMoments } from './data/seed';
import { pruneMoments } from './moments';
import { cleanPollOptions } from './polls';
import type { VoiceClip } from './circles/types';
import type { AppState, Notification, NotificationKind, Post, PostKind, Stance, ThemeChoice, Tradition, User } from './types';

const STORAGE_KEY = 'selah-state-v1';

export interface NewAccount {
  name: string;
  handle: string;
  email: string;
  passwordHash: string;
  tradition: Tradition;
}

type Action =
  | { type: 'signup'; account: NewAccount }
  | { type: 'login'; userId: string }
  | { type: 'logout' }
  | { type: 'post'; kind: PostKind; text: string; verse?: string; stance?: Stance; replyToId?: string; poll?: string[] }
  | { type: 'answer'; postId: string; text: string }
  | { type: 'unanswer'; postId: string }
  | { type: 'vote'; postId: string; option: number }
  | { type: 'moment'; date: string; text: string; voice?: VoiceClip }
  | { type: 'deleteMoment'; momentId: string }
  | { type: 'delete'; postId: string }
  | { type: 'amen' | 'praying' | 'repost'; postId: string }
  | { type: 'bookmark'; postId: string }
  | { type: 'keep'; postId: string; note: string }
  | { type: 'unkeep'; postId: string }
  | { type: 'send'; postId: string; toUserIds: string[] }
  | { type: 'follow'; userId: string }
  | { type: 'report'; postId: string; reason: string }
  | { type: 'updateProfile'; patch: Partial<Pick<User, 'name' | 'bio' | 'location' | 'website' | 'tradition' | 'bible'>> }
  | { type: 'markNotificationsRead' }
  | { type: 'setTheme'; theme: ThemeChoice }
  | { type: 'reset' }
  | CircleAction;

const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

const AVATAR_COLORS = ['#a67c2e', '#8e3b46', '#3f5b7a', '#2f6f5e', '#b5603b', '#5a4a8a', '#7a6b44', '#4b6b8a'];

function notify(state: AppState, kind: NotificationKind, targetUserId: string, postId?: string): Notification[] {
  const actorId = state.currentUserId!;
  if (targetUserId === actorId) return state.notifications;
  return [{ id: uid('n'), kind, actorId, targetUserId, postId, createdAt: new Date().toISOString() }, ...state.notifications].slice(0, 500);
}

// eslint-disable-next-line react-refresh/only-export-components
export function reducer(state: AppState, action: Action): AppState {
  if (action.type === 'signup') {
    const id = uid('u');
    const user: User = {
      id,
      ...action.account,
      bio: '',
      joined: new Date().toISOString(),
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      bannerColor: '#1f2a3c',
      following: [],
    };
    return { ...state, users: { ...state.users, [id]: user }, currentUserId: id };
  }
  if (action.type === 'login') return { ...state, currentUserId: action.userId };
  if (action.type === 'setTheme') return { ...state, theme: action.theme };
  if (action.type === 'reset') return { ...createSeedState(), theme: state.theme };

  const me = state.currentUserId;
  if (!me) return state;
  if (isCircleAction(action)) return circleReducer(state, action, me);

  switch (action.type) {
    case 'logout':
      return { ...state, currentUserId: null };
    case 'post': {
      const post: Post = {
        id: uid('p'),
        authorId: me,
        kind: action.kind,
        text: action.text,
        verse: action.verse,
        stance: action.stance,
        createdAt: new Date().toISOString(),
        replyToId: action.replyToId,
        amens: [],
        praying: [],
        reposts: [],
      };
      if (action.kind === 'question' && !action.replyToId) {
        const options = cleanPollOptions(action.poll);
        if (options) post.poll = { options, votes: {} };
      }
      const parent = action.replyToId ? state.posts[action.replyToId] : undefined;
      return {
        ...state,
        posts: { ...state.posts, [post.id]: post },
        notifications: parent ? notify(state, 'reply', parent.authorId, post.id) : state.notifications,
      };
    }
    case 'delete': {
      const posts = { ...state.posts };
      // Remove the post and any replies beneath it.
      const doomed = new Set([action.postId]);
      let grew = true;
      while (grew) {
        grew = false;
        for (const p of Object.values(posts)) {
          if (p.replyToId && doomed.has(p.replyToId) && !doomed.has(p.id)) {
            doomed.add(p.id);
            grew = true;
          }
        }
      }
      doomed.forEach((id) => delete posts[id]);
      return { ...state, posts, notifications: state.notifications.filter((n) => !n.postId || !doomed.has(n.postId)) };
    }
    case 'amen':
    case 'praying':
    case 'repost': {
      const post = state.posts[action.postId];
      if (!post) return state;
      const key = action.type === 'amen' ? 'amens' : action.type === 'praying' ? 'praying' : 'reposts';
      const adding = !post[key].includes(me);
      return {
        ...state,
        posts: { ...state.posts, [post.id]: { ...post, [key]: toggle(post[key], me) } },
        notifications: adding ? notify(state, action.type, post.authorId, post.id) : state.notifications,
      };
    }
    case 'answer': {
      const post = state.posts[action.postId];
      const text = action.text.trim().slice(0, 500);
      if (!post || post.authorId !== me || post.kind !== 'prayer' || post.replyToId || !text) return state;
      const first = !post.answered;
      const answered = { text, at: first ? new Date().toISOString() : post.answered!.at };
      let notifications = state.notifications;
      // Everyone who prayed hears the news, once, when it is first shared.
      if (first) for (const id of new Set(post.praying)) notifications = notify({ ...state, notifications }, 'answered', id, post.id);
      return { ...state, posts: { ...state.posts, [post.id]: { ...post, answered } }, notifications };
    }
    case 'unanswer': {
      const post = state.posts[action.postId];
      if (!post || post.authorId !== me || !post.answered) return state;
      const rest = { ...post };
      delete rest.answered;
      return {
        ...state,
        posts: { ...state.posts, [post.id]: rest },
        notifications: state.notifications.filter((n) => !(n.kind === 'answered' && n.postId === post.id)),
      };
    }
    case 'vote': {
      const post = state.posts[action.postId];
      if (!post?.poll || action.option < 0 || action.option >= post.poll.options.length) return state;
      const votes = { ...post.poll.votes };
      // Tapping your own choice again takes the vote back.
      if (votes[me] === action.option) delete votes[me];
      else votes[me] = action.option;
      return { ...state, posts: { ...state.posts, [post.id]: { ...post, poll: { ...post.poll, votes } } } };
    }
    case 'moment': {
      const text = action.text.trim().slice(0, 280);
      const voice = action.voice && action.voice.durationMs > 0 ? action.voice : undefined;
      if (!text && !voice) return state;
      const all = state.moments ?? [];
      const existing = all.find((m) => m.authorId === me && m.date === action.date);
      // One moment a day: sharing again replaces it.
      const moment = { id: existing?.id ?? uid('m'), authorId: me, date: action.date, text, voice, createdAt: existing?.createdAt ?? new Date().toISOString() };
      return { ...state, moments: [moment, ...all.filter((m) => m !== existing)] };
    }
    case 'deleteMoment':
      return { ...state, moments: (state.moments ?? []).filter((m) => !(m.id === action.momentId && m.authorId === me)) };
    case 'bookmark':
      return { ...state, bookmarks: { ...state.bookmarks, [me]: toggle(state.bookmarks[me] ?? [], action.postId) } };
    case 'keep': {
      const kept = state.bookmarks[me] ?? [];
      const mine = state.journal?.[me] ?? {};
      const entry = { note: action.note.trim(), savedAt: mine[action.postId]?.savedAt ?? new Date().toISOString() };
      return {
        ...state,
        bookmarks: { ...state.bookmarks, [me]: kept.includes(action.postId) ? kept : [...kept, action.postId] },
        journal: { ...state.journal, [me]: { ...mine, [action.postId]: entry } },
      };
    }
    case 'unkeep': {
      const mine = { ...(state.journal?.[me] ?? {}) };
      delete mine[action.postId];
      return {
        ...state,
        bookmarks: { ...state.bookmarks, [me]: (state.bookmarks[me] ?? []).filter((id) => id !== action.postId) },
        journal: { ...state.journal, [me]: mine },
      };
    }
    case 'send': {
      if (!state.posts[action.postId]) return state;
      let notifications = state.notifications;
      for (const to of new Set(action.toUserIds)) notifications = notify({ ...state, notifications }, 'sent', to, action.postId);
      return { ...state, notifications };
    }
    case 'follow': {
      const user = state.users[me];
      const adding = !user.following.includes(action.userId);
      return {
        ...state,
        users: { ...state.users, [me]: { ...user, following: toggle(user.following, action.userId) } },
        notifications: adding ? notify(state, 'follow', action.userId) : state.notifications,
      };
    }
    case 'report':
      return { ...state, reports: [...state.reports, { postId: action.postId, reporterId: me, reason: action.reason, createdAt: new Date().toISOString() }] };
    case 'updateProfile':
      return { ...state, users: { ...state.users, [me]: { ...state.users[me], ...action.patch } } };
    case 'markNotificationsRead':
      return { ...state, lastSeenNotifications: { ...state.lastSeenNotifications, [me]: new Date().toISOString() } };
  }
}

/** Data saved before Reading Circles existed gets the sample circle and an empty history. */
function withCircles(state: AppState): AppState {
  if (Array.isArray(state.circles) && Array.isArray(state.memberships) && Array.isArray(state.circleMessages)) return state;
  const sample = sampleCircles();
  const allThere = sample.circles[0].memberIds.every((id) => state.users[id]);
  const users = { ...state.users };
  if (allThere && users.u_kofi) users.u_kofi = { ...users.u_kofi, canGuide: true, finishedPlans: ['john-21'] };
  return { ...state, users, ...(allThere ? sample : { circles: [], memberships: [], circleMessages: [] }) };
}

/** Data saved before Verse of the Day gets today's sample moments; old moments are cleared out. */
function withMoments(state: AppState): AppState {
  if (!Array.isArray(state.moments)) return { ...state, moments: sampleMoments(state.users) };
  return { ...state, moments: pruneMoments(state.moments) };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === 1) return withMoments(withCircles(parsed));
    }
  } catch {
    /* storage unavailable: fall back to the sample content */
  }
  return createSeedState();
}

const Ctx = createContext<{ state: AppState; dispatch: (a: Action) => void } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'system') root.removeAttribute('data-app-theme');
    else root.setAttribute('data-app-theme', state.theme);
  }, [state.theme]);

  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

/* eslint-disable react-refresh/only-export-components */
export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  const { state } = ctx;
  const me = state.currentUserId ? state.users[state.currentUserId] : undefined;
  return {
    ...ctx,
    /** The signed-in member. Only call from screens shown after sign-in. */
    me: me as User,
    signedIn: Boolean(me),
    userByHandle: (handle: string) => Object.values(state.users).find((u) => u.handle.toLowerCase() === handle.toLowerCase()),
    repliesTo: (postId: string) =>
      Object.values(state.posts)
        .filter((p) => p.replyToId === postId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    myBookmarks: me ? (state.bookmarks[me.id] ?? []) : [],
    /** The signed-in member's private note on a kept post, if any. */
    journalEntry: (postId: string) => (me ? state.journal?.[me.id]?.[postId] : undefined),
    reportedByMe: (postId: string) => Boolean(me && state.reports.some((r) => r.postId === postId && r.reporterId === me.id)),
    myNotifications: me ? state.notifications.filter((n) => n.targetUserId === me.id) : [],
    /** The signed-in member's Reading Circle, or null when they are not in one. */
    myCircle: me ? circleViewFor(state, me.id) : null,
    hasDevotion: (userId: string) => Object.values(state.posts).some((p) => p.authorId === userId && p.kind === 'devotion' && !p.replyToId),
  };
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt.toLowerCase()}:${password}`);
  try {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    // crypto.subtle is missing in some sandboxed frames; a simple hash keeps local sign-in working.
    let h = 5381;
    for (const b of data) h = ((h << 5) + h + b) | 0;
    return `djb2-${(h >>> 0).toString(16)}`;
  }
}
