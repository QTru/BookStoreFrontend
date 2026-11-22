import { useEffect, useId, useState, type KeyboardEvent, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Loader2, Search, UserRound } from 'lucide-react';
import { catalogueLink } from '@/features/catalogue/hooks/useCatalogueFilters';
import { useSuggestBooksQuery } from '@/features/catalogue/services/catalogueApi';
import { trackClick, trackSearch } from '@/features/tracking';
import { formatCurrency } from '@/utils/formatCurrency';

interface SearchBarProps {
  /** 'hero' is the larger field on the home page. */
  variant?: 'header' | 'hero';
}

const STYLES = {
  header: { input: 'py-2 pl-4 pr-11', icon: 18 },
  hero: { input: 'py-3.5 pl-5 pr-14 text-lg shadow-lg', icon: 22 },
} as const;

/** Suggestions start after this many characters and this long after the last key press. */
const MIN_CHARS = 2;
const DEBOUNCE_MS = 250;
/** The server stops counting matches here. */
const COUNT_CAP = 300;

interface Option {
  key: string;
  to: string;
}

/**
 * Search field with a drop-down of the best matching books and authors while typing (tolerant of accents, word
 * order and small typos: the server ranks them). Arrow keys move through the list, Enter opens the highlighted
 * entry or, with none highlighted, the full results; Escape closes it.
 */
export default function SearchBar({ variant = 'header' }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [typed, setTyped] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const navigate = useNavigate();
  const listId = useId();
  const style = STYLES[variant];

  const text = query.trim();
  // Ask the server only once typing pauses.
  useEffect(() => {
    const timer = window.setTimeout(() => setTyped(text), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [text]);

  const enough = typed.length >= MIN_CHARS;
  const { data, isFetching, isError } = useSuggestBooksQuery({ q: typed, limit: 6 }, { skip: !enough });
  const showPanel = open && text.length >= MIN_CHARS && enough;
  const stale = typed !== text || isFetching;

  const authors = data?.authors ?? [];
  const books = data?.books ?? [];
  const options: Option[] = [
    ...authors.map((author) => ({
      key: `author-${author.id}`,
      to: catalogueLink({ authorIds: [author.id] }).to,
    })),
    ...books.map((book) => ({ key: `book-${book.id}`, to: `/books/${book.slug}` })),
  ];
  const allResults = catalogueLink({ q: typed }).to;
  const hasMatches = options.length > 0;
  const activeIndex = active < options.length ? active : -1;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const go = (to: string) => {
    close();
    navigate(to);
  };

  // Picking a suggestion: an author starts a search by author, a book is opened (a click on a suggestion).
  const goOption = (index: number) => {
    if (index < authors.length) trackSearch(text, 'suggest-author', { authorId: authors[index].id });
    else trackClick(books[index - authors.length].id, 'suggest', index - authors.length);
    go(options[index].to);
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (activeIndex >= 0) return goOption(activeIndex);
    if (text) {
      trackSearch(text, 'submit');
      go(catalogueLink({ q: text }).to);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return; // Vietnamese input methods use these keys to compose
    if (event.key === 'Escape') return close();
    if (!showPanel || !hasMatches) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      // -1 (nothing highlighted: Enter runs the full search) sits between the last and the first entry.
      const next = activeIndex + (event.key === 'ArrowDown' ? 1 : -1);
      setActive(next >= options.length ? -1 : next < -1 ? options.length - 1 : next);
    }
  };

  const optionId = (index: number) => `${listId}-${index}`;

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <form role="search" onSubmit={handleSubmit}>
        <input
          type="search"
          role="combobox"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search books, authors..."
          aria-label="Search books"
          aria-autocomplete="list"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-activedescendant={showPanel && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          autoComplete="off"
          className={`w-full rounded-full bg-white text-charcoal placeholder:text-charcoal/50 focus:outline-none focus:ring-2 focus:ring-accent ${style.input}`}
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full p-2 text-forest transition-colors hover:text-accent"
        >
          <Search size={style.icon} />
        </button>
      </form>

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl bg-white text-left text-charcoal shadow-xl ring-1 ring-charcoal/10">
          <ul id={listId} role="listbox" aria-label="Suggestions" className={stale ? 'opacity-60' : undefined}>
            {authors.map((author, i) => (
              <li
                key={`author-${author.id}`}
                id={optionId(i)}
                role="option"
                aria-selected={activeIndex === i}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => goOption(i)}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm ${activeIndex === i ? 'bg-forest/10' : ''}`}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-forest/10 text-forest">
                  <UserRound size={16} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{author.name}</span>
                  <span className="text-xs text-charcoal/60">Author · see their books</span>
                </span>
              </li>
            ))}
            {books.map((book, j) => {
              const i = authors.length + j;
              return (
                <li
                  key={`book-${book.id}`}
                  id={optionId(i)}
                  role="option"
                  aria-selected={activeIndex === i}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => goOption(i)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm ${activeIndex === i ? 'bg-forest/10' : ''}`}
                >
                  <SuggestionCover src={book.coverImageUrl} />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 font-serif font-bold">{book.title}</span>
                    <span className="block truncate text-xs text-charcoal/60">{book.authors.join(', ')}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block font-bold text-accent">
                      {book.hasPriceRange && <span className="text-xs font-normal text-charcoal/60">From </span>}
                      {formatCurrency(book.minSalePrice)}
                    </span>
                    {!book.inStock && <span className="text-xs text-charcoal/50">Out of stock</span>}
                  </span>
                </li>
              );
            })}
          </ul>

          {!hasMatches && (
            <p className="flex items-center gap-2 px-4 py-3 text-sm text-charcoal/70" role="status">
              {stale && !isError ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Searching…
                </>
              ) : isError ? (
                'Search is not available right now. Press Enter to try the full search.'
              ) : (
                `No books found for “${typed}”. Check the spelling or try fewer words.`
              )}
            </p>
          )}

          {hasMatches && (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                trackSearch(typed, 'all');
                go(allResults);
              }}
              className="flex w-full items-center gap-2 border-t border-charcoal/10 px-4 py-2.5 text-left text-sm font-semibold text-forest hover:bg-forest/5"
            >
              <BookOpen size={16} />
              See all {data && data.totalBooks < COUNT_CAP ? `${data.totalBooks} ` : ''}results for “{typed}”
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Small 2:3 cover; the icon stays when there is no image or it fails to load. */
function SuggestionCover({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="relative grid aspect-[2/3] w-9 shrink-0 place-items-center overflow-hidden rounded bg-forest/5 text-forest/40">
      <BookOpen size={16} />
      {src && !failed && (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
}
