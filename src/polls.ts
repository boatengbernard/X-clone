import { POLL_MAX, POLL_MIN, POLL_OPTION_LIMIT, type Poll, type User } from './types.ts';

/** Trims the choices and drops blanks and repeats. Returns undefined unless 2–4 good choices are left. */
export function cleanPollOptions(raw: string[] | undefined): string[] | undefined {
  if (!raw) return undefined;
  const seen = new Set<string>();
  const options: string[] = [];
  for (const o of raw) {
    const t = o.trim().slice(0, POLL_OPTION_LIMIT);
    if (!t || seen.has(t.toLowerCase())) continue;
    seen.add(t.toLowerCase());
    options.push(t);
  }
  if (options.length < POLL_MIN) return undefined;
  return options.slice(0, POLL_MAX);
}

export interface PollTally {
  total: number;
  counts: number[];
  /** Traditions that voted, biggest first, each with its own counts. */
  byTradition: { tradition: string; total: number; counts: number[] }[];
}

export function tallyPoll(poll: Poll, users: Record<string, User>): PollTally {
  const counts = poll.options.map(() => 0);
  const groups = new Map<string, number[]>();
  for (const [userId, choice] of Object.entries(poll.votes)) {
    if (choice < 0 || choice >= poll.options.length) continue;
    counts[choice]++;
    const tradition = users[userId]?.tradition ?? 'Unknown';
    const g = groups.get(tradition) ?? poll.options.map(() => 0);
    g[choice]++;
    groups.set(tradition, g);
  }
  const byTradition = [...groups.entries()]
    .map(([tradition, c]) => ({ tradition, counts: c, total: c.reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total || a.tradition.localeCompare(b.tradition));
  return { total: counts.reduce((a, b) => a + b, 0), counts, byTradition };
}

/** Whole-number percentages. */
export const percent = (count: number, total: number) => (total ? Math.round((count / total) * 100) : 0);
