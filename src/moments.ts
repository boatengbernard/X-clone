import { daysBetween, localDate, type DateStr } from './circles/dates.ts';
import type { Moment } from './types.ts';

export interface DailyVerse {
  ref: string;
  /** One question everyone answers that day. */
  prompt: string;
}

/** The Verse of the Day rotates through this list, one a day, the same for everyone. */
export const DAILY_VERSES: DailyVerse[] = [
  { ref: 'Psalm 46:10', prompt: 'Where could you be still for five minutes today?' },
  { ref: 'Lamentations 3:22-23', prompt: 'What is one mercy you noticed this morning?' },
  { ref: 'Matthew 11:28', prompt: 'What are you carrying that you could set down today?' },
  { ref: 'Philippians 4:6', prompt: 'Name one worry you want to hand over in prayer.' },
  { ref: 'Isaiah 41:10', prompt: 'What are you afraid of right now, honestly?' },
  { ref: 'Psalm 23:1', prompt: 'Where have you been looked after lately?' },
  { ref: 'John 15:5', prompt: 'What helps you stay close to God on a busy day?' },
  { ref: 'Micah 6:8', prompt: 'Who could you show kindness to today?' },
  { ref: 'Romans 12:12', prompt: 'What are you waiting on in hope?' },
  { ref: 'Proverbs 3:5', prompt: 'Where are you leaning on your own understanding?' },
  { ref: 'Psalm 139:14', prompt: 'What is something about you that you can thank God for?' },
  { ref: 'Joshua 1:9', prompt: 'What brave thing is in front of you this week?' },
  { ref: 'Hebrews 11:1', prompt: 'What do you hope for that you cannot see yet?' },
  { ref: '1 John 4:18', prompt: 'Where has love pushed out fear for you?' },
  { ref: 'Psalm 118:24', prompt: 'What small thing made today good?' },
  { ref: 'Galatians 6:2', prompt: 'Whose burden could you help carry this week?' },
  { ref: 'Ephesians 4:32', prompt: 'Is there someone you are finding hard to forgive?' },
  { ref: 'James 1:5', prompt: 'What decision do you need wisdom for?' },
  { ref: 'Colossians 3:15', prompt: 'What are you thankful for right now?' },
  { ref: 'Psalm 34:18', prompt: 'Who do you know who is hurting today?' },
  { ref: 'Isaiah 40:31', prompt: 'Where do you need fresh strength?' },
  { ref: 'Romans 8:38-39', prompt: 'When did you last feel sure you were loved?' },
  { ref: 'Matthew 6:34', prompt: 'What tomorrow-worry can wait until tomorrow?' },
  { ref: '2 Corinthians 12:9', prompt: 'Where has weakness become a place of grace?' },
  { ref: 'Psalm 121:1-2', prompt: 'Where do you look first when you need help?' },
  { ref: 'John 14:27', prompt: 'What would peace look like for you today?' },
  { ref: '1 Thessalonians 5:16-18', prompt: 'What can you give thanks for even in a hard week?' },
  { ref: 'Zephaniah 3:17', prompt: 'How does it feel to imagine God singing over you?' },
];

const EPOCH = '2026-01-01';

/** The verse everyone reads on a given local date. */
export function verseForDate(date: DateStr = localDate()): DailyVerse {
  const n = DAILY_VERSES.length;
  return DAILY_VERSES[((daysBetween(EPOCH, date) % n) + n) % n];
}

/** Moments for one day, newest first. */
export function momentsOn(moments: Moment[] | undefined, date: DateStr): Moment[] {
  return (moments ?? []).filter((m) => m.date === date).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Moments are for one day only: anything older than yesterday is dropped when the app loads. */
export function pruneMoments(moments: Moment[] | undefined, today: DateStr = localDate()): Moment[] {
  return (moments ?? []).filter((m) => daysBetween(m.date, today) <= 1);
}
