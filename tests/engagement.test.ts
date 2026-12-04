import { describe, expect, it } from 'vitest';
import { createSeedState } from '../src/data/seed.ts';
import { DAILY_VERSES, momentsOn, pruneMoments, verseForDate } from '../src/moments.ts';
import { cleanPollOptions, percent, tallyPoll } from '../src/polls.ts';
import { reducer } from '../src/store.tsx';
import type { AppState, Post } from '../src/types.ts';
import { gatheredScore } from '../src/utils.tsx';

const as = (id: string, s: AppState = createSeedState()): AppState => ({ ...s, currentUserId: id });
const newest = (s: AppState) => Object.values(s.posts).sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))[0];

describe('Answered prayers', () => {
  // pr1 is Kofi's request; five members prayed for it.
  it('tells everyone who prayed, once, and never the author', () => {
    const s = as('u_kofi');
    const before = s.notifications.length;
    let t = reducer(s, { type: 'answer', postId: 'pr1', text: '  Surgery went well. Thank you!  ' });
    expect(t.posts.pr1.answered?.text).toBe('Surgery went well. Thank you!');
    const sent = t.notifications.slice(0, t.notifications.length - before);
    expect(sent.map((n) => n.targetUserId).sort()).toEqual(['u_abena', 'u_daniel', 'u_grace', 'u_maria', 'u_nikolai']);
    expect(sent.every((n) => n.kind === 'answered' && n.actorId === 'u_kofi' && n.postId === 'pr1')).toBe(true);

    // Editing the update keeps the date and sends nothing new.
    const at = t.posts.pr1.answered!.at;
    const count = t.notifications.length;
    t = reducer(t, { type: 'answer', postId: 'pr1', text: 'Home on Saturday.' });
    expect(t.posts.pr1.answered).toEqual({ text: 'Home on Saturday.', at });
    expect(t.notifications).toHaveLength(count);
  });

  it('only the author can answer, only on a prayer request, and not with an empty update', () => {
    expect(reducer(as('u_abena'), { type: 'answer', postId: 'pr1', text: 'Yes' }).posts.pr1.answered).toBeUndefined();
    expect(reducer(as('u_sam'), { type: 'answer', postId: 'q1', text: 'Yes' }).posts.q1.answered).toBeUndefined();
    expect(reducer(as('u_kofi'), { type: 'answer', postId: 'pr1', text: '   ' }).posts.pr1.answered).toBeUndefined();
  });

  it('can be taken back, which also clears its notifications', () => {
    let s = reducer(as('u_kofi'), { type: 'answer', postId: 'pr1', text: 'Done' });
    s = reducer(s, { type: 'unanswer', postId: 'pr1' });
    expect(s.posts.pr1.answered).toBeUndefined();
    expect(s.notifications.some((n) => n.kind === 'answered' && n.postId === 'pr1')).toBe(false);
  });

  it('counts as new again in Gathered when it is answered', () => {
    const old: Post = { ...createSeedState().posts.pr1, createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() };
    const answered: Post = { ...old, answered: { text: 'Yes', at: new Date().toISOString() } };
    expect(gatheredScore(answered, 0, false)).toBeGreaterThan(gatheredScore(old, 0, false) * 5);
  });
});

describe('Polls', () => {
  it('cleans choices: trims, drops blanks and repeats, needs at least two', () => {
    expect(cleanPollOptions([' Yes ', 'yes', '', 'No'])).toEqual(['Yes', 'No']);
    expect(cleanPollOptions(['Only one', '  '])).toBeUndefined();
    expect(cleanPollOptions(['a', 'b', 'c', 'd', 'e'])).toEqual(['a', 'b', 'c', 'd']);
  });

  it('attaches a poll to a new question only', () => {
    let s = reducer(as('u_abena'), { type: 'post', kind: 'question', text: 'Which?', poll: ['A', 'B'] });
    expect(newest(s).poll).toEqual({ options: ['A', 'B'], votes: {} });
    s = reducer(as('u_abena'), { type: 'post', kind: 'post', text: 'Hello', poll: ['A', 'B'] });
    expect(newest(s).poll).toBeUndefined();
  });

  it('votes, changes the vote, and takes it back on a second tap', () => {
    let s = reducer(as('u_abena'), { type: 'vote', postId: 'q3', option: 1 });
    expect(s.posts.q3.poll!.votes.u_abena).toBe(1);
    s = reducer(s, { type: 'vote', postId: 'q3', option: 2 });
    expect(s.posts.q3.poll!.votes.u_abena).toBe(2);
    s = reducer(s, { type: 'vote', postId: 'q3', option: 2 });
    expect(s.posts.q3.poll!.votes.u_abena).toBeUndefined();
    expect(reducer(s, { type: 'vote', postId: 'q3', option: 9 })).toBe(s);
  });

  it('tallies overall and by tradition', () => {
    const s = createSeedState();
    const t = tallyPoll(s.posts.q3.poll!, s.users);
    expect(t.total).toBe(5);
    expect(t.counts).toEqual([2, 1, 1, 1]);
    expect(t.byTradition.find((g) => g.tradition === 'Catholic')).toEqual({ tradition: 'Catholic', total: 1, counts: [1, 0, 0, 0] });
    expect(percent(2, 5)).toBe(40);
    expect(percent(0, 0)).toBe(0);
  });
});

describe('Verse of the Day', () => {
  it('gives everyone the same verse on a date and moves on the next day', () => {
    expect(verseForDate('2026-03-10')).toEqual(verseForDate('2026-03-10'));
    expect(verseForDate('2026-03-10')).not.toEqual(verseForDate('2026-03-11'));
    expect(verseForDate('2025-06-01')).toBeDefined(); // dates before the start still work
    const n = DAILY_VERSES.length;
    expect(verseForDate('2026-01-01')).toEqual(DAILY_VERSES[0]);
    expect(verseForDate('2026-01-01')).toEqual(verseForDate(new Date(Date.UTC(2026, 0, 1 + n)).toISOString().slice(0, 10)));
  });

  it('keeps one moment per person per day: sharing again replaces it', () => {
    const date = '2026-03-10';
    let s = reducer(as('u_abena'), { type: 'moment', date, text: 'First' });
    s = reducer(s, { type: 'moment', date, text: 'Second' });
    const mine = momentsOn(s.moments, date).filter((m) => m.authorId === 'u_abena');
    expect(mine.map((m) => m.text)).toEqual(['Second']);
    expect(reducer(s, { type: 'moment', date, text: '   ' })).toBe(s);
  });

  it('only lets you remove your own moment', () => {
    const s = as('u_abena');
    const theirs = s.moments![0];
    expect(reducer(s, { type: 'deleteMoment', momentId: theirs.id }).moments).toContain(theirs);
  });

  it('clears moments older than yesterday', () => {
    const m = (date: string) => ({ id: date, authorId: 'u_abena', date, text: 'x', createdAt: `${date}T08:00:00.000Z` });
    expect(pruneMoments([m('2026-03-08'), m('2026-03-09'), m('2026-03-10')], '2026-03-10').map((x) => x.date)).toEqual(['2026-03-09', '2026-03-10']);
  });
});
