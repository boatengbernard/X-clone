/** The 66 books (Protestant canon, KJV chapter counts), for the Bible reader. */
export interface BibleBook {
  name: string;
  chapters: number;
  testament: 'Old' | 'New';
}

const OT: [string, number][] = [
  ['Genesis', 50], ['Exodus', 40], ['Leviticus', 27], ['Numbers', 36], ['Deuteronomy', 34], ['Joshua', 24], ['Judges', 21], ['Ruth', 4],
  ['1 Samuel', 31], ['2 Samuel', 24], ['1 Kings', 22], ['2 Kings', 25], ['1 Chronicles', 29], ['2 Chronicles', 36], ['Ezra', 10], ['Nehemiah', 13],
  ['Esther', 10], ['Job', 42], ['Psalms', 150], ['Proverbs', 31], ['Ecclesiastes', 12], ['Song of Solomon', 8], ['Isaiah', 66], ['Jeremiah', 52],
  ['Lamentations', 5], ['Ezekiel', 48], ['Daniel', 12], ['Hosea', 14], ['Joel', 3], ['Amos', 9], ['Obadiah', 1], ['Jonah', 4], ['Micah', 7],
  ['Nahum', 3], ['Habakkuk', 3], ['Zephaniah', 3], ['Haggai', 2], ['Zechariah', 14], ['Malachi', 4],
];
const NT: [string, number][] = [
  ['Matthew', 28], ['Mark', 16], ['Luke', 24], ['John', 21], ['Acts', 28], ['Romans', 16], ['1 Corinthians', 16], ['2 Corinthians', 13],
  ['Galatians', 6], ['Ephesians', 6], ['Philippians', 4], ['Colossians', 4], ['1 Thessalonians', 5], ['2 Thessalonians', 3], ['1 Timothy', 6],
  ['2 Timothy', 4], ['Titus', 3], ['Philemon', 1], ['Hebrews', 13], ['James', 5], ['1 Peter', 5], ['2 Peter', 3], ['1 John', 5], ['2 John', 1],
  ['3 John', 1], ['Jude', 1], ['Revelation', 22],
];

export const BOOKS: BibleBook[] = [
  ...OT.map(([name, chapters]) => ({ name, chapters, testament: 'Old' as const })),
  ...NT.map(([name, chapters]) => ({ name, chapters, testament: 'New' as const })),
];

export const bookByName = (name: string) => BOOKS.find((b) => b.name.toLowerCase() === name.toLowerCase());

/** The chapter after/before this one, crossing into the next/previous book; null at either end of the Bible. */
export function stepChapter(book: string, chapter: number, dir: 1 | -1): { book: string; chapter: number } | null {
  const i = BOOKS.findIndex((b) => b.name === book);
  if (i < 0) return null;
  const next = chapter + dir;
  if (next >= 1 && next <= BOOKS[i].chapters) return { book, chapter: next };
  const j = i + dir;
  if (j < 0 || j >= BOOKS.length) return null;
  return { book: BOOKS[j].name, chapter: dir === 1 ? 1 : BOOKS[j].chapters };
}

/**
 * The references to ask bible-api.com for, in order. "Jude 1" means verse 1 there, so a
 * one-chapter book asks for its exact verse range (3 John has 15 verses in some translations, 14 in others).
 */
const ONE_CHAPTER_ENDS: Record<string, number[]> = { Obadiah: [21], Philemon: [25], '2 John': [13], '3 John': [15, 14], Jude: [25] };
export function chapterRefs(book: string, chapter: number): string[] {
  const ends = ONE_CHAPTER_ENDS[book];
  return ends ? ends.map((end) => `${book} 1:1-${end}`) : [`${book} ${chapter}`];
}
