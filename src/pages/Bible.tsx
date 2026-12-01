import { useEffect, useState } from 'react';
import { bibleById } from '../bible';
import { BOOKS, bookByName, chapterRefs, stepChapter } from '../bibleBooks';
import { loadPassage, type Verse } from '../circles/passage';
import { BiblePicker } from '../components/BiblePicker';
import { PageHeader } from '../components/PageHeader';
import { navigate } from '../router';
import { useStore } from '../store';

const SAVED = 'selah.bible.place';

function savedPlace(): { book: string; chapter: number } {
  try {
    const p = JSON.parse(localStorage.getItem(SAVED) ?? 'null') as { book: string; chapter: number } | null;
    if (p && bookByName(p.book)) return p;
  } catch {
    /* storage unavailable */
  }
  return { book: 'John', chapter: 1 };
}

async function loadChapter(book: string, chapter: number, translation: string): Promise<Verse[]> {
  let last: unknown;
  for (const ref of chapterRefs(book, chapter)) {
    try {
      return await loadPassage(ref, translation);
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

/** Read any chapter of the Bible in the member's chosen translation. The place lives in the address (#/bible?b=John&c=3). */
export function Bible({ params }: { params: URLSearchParams }) {
  const { me } = useStore();
  const translation = bibleById(me.bible);
  const fallback = savedPlace();
  const book = bookByName(params.get('b') ?? '') ?? bookByName(fallback.book)!;
  const raw = Number(params.get('c') ?? (book.name === fallback.book ? fallback.chapter : 1));
  const chapter = Number.isInteger(raw) && raw >= 1 && raw <= book.chapters ? raw : 1;
  const oneChapter = book.chapters === 1;
  const title = oneChapter ? book.name : `${book.name} ${chapter}`;

  const [verses, setVerses] = useState<Verse[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED, JSON.stringify({ book: book.name, chapter }));
    } catch {
      /* storage unavailable */
    }
    let live = true;
    setVerses(null);
    setFailed(false);
    loadChapter(book.name, chapter, translation.id).then(
      (v) => live && setVerses(v),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [book.name, chapter, translation.id, attempt]);

  const go = (b: string, c: number) => navigate(`/bible?b=${encodeURIComponent(b)}&c=${c}`);
  const prev = stepChapter(book.name, chapter, -1);
  const next = stepChapter(book.name, chapter, 1);
  const label = (p: { book: string; chapter: number }) => (bookByName(p.book)?.chapters === 1 ? p.book : `${p.book} ${p.chapter}`);

  return (
    <>
      <PageHeader title="Bible" subtitle={`${translation.name} (${translation.abbr})`}>
        <div className="bible-controls">
          <label className="bible-picker" htmlFor="bible-book">
            <span>Book</span>
            <select id="bible-book" value={book.name} onChange={(e) => go(e.target.value, 1)}>
              {(['Old', 'New'] as const).map((t) => (
                <optgroup key={t} label={`${t} Testament`}>
                  {BOOKS.filter((b) => b.testament === t).map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="bible-picker bible-chapter" htmlFor="bible-chapter">
            <span>Chapter</span>
            <select id="bible-chapter" value={chapter} disabled={oneChapter} onChange={(e) => go(book.name, Number(e.target.value))}>
              {Array.from({ length: book.chapters }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <BiblePicker id="bible-translation" />
        </div>
      </PageHeader>

      <article className="bible-reader" aria-busy={!verses && !failed}>
        <h2 className="bible-title">{title}</h2>
        {failed ? (
          <div className="bible-error" role="alert">
            <p>This chapter couldn’t load in {translation.name}. Check your connection, or try another translation.</p>
            <button className="btn btn-outline" onClick={() => setAttempt((a) => a + 1)}>
              Try again
            </button>
          </div>
        ) : !verses ? (
          <div className="bible-loading" aria-label="Loading">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} className="skeleton-line" />
            ))}
          </div>
        ) : (
          <div className="bible-text" lang={translation.language === 'English' ? 'en' : undefined}>
            {verses.map((v) => (
              <span key={`${v.chapter}-${v.verse}`} id={`v${v.verse}`}>
                <sup className="bible-num">{v.verse}</sup>
                {v.text}{' '}
              </span>
            ))}
          </div>
        )}
        <nav className="bible-pager" aria-label="Chapters">
          {prev ? (
            <button className="btn btn-outline" onClick={() => go(prev.book, prev.chapter)}>
              ‹ {label(prev)}
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button className="btn btn-outline" onClick={() => go(next.book, next.chapter)}>
              {label(next)} ›
            </button>
          ) : (
            <span />
          )}
        </nav>
        <p className="muted small bible-source">Public-domain text from bible-api.com. Your translation choice is saved to your profile.</p>
      </article>
    </>
  );
}
