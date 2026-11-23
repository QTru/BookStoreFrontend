import { useState, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

interface SearchBarProps {
  /** 'hero' is the larger field on the home page. */
  variant?: 'header' | 'hero';
}

const STYLES = {
  header: { input: 'py-2 pl-4 pr-11', icon: 18 },
  hero: { input: 'py-3.5 pl-5 pr-14 text-lg shadow-lg', icon: 22 },
} as const;

export default function SearchBar({ variant = 'header' }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const style = STYLES[variant];

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuery = query.trim();
    if (trimmedQuery) navigate(`/catalogue?q=${encodeURIComponent(trimmedQuery)}`);
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search books, authors..."
        aria-label="Search books"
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
  );
}
