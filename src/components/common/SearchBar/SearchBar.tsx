import { useState, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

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
        className="w-full rounded-full bg-white py-2 pl-4 pr-11 text-charcoal placeholder:text-charcoal/50 focus:outline-none focus:ring-2 focus:ring-accent"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full p-2 text-forest transition-colors hover:text-accent"
      >
        <Search size={18} />
      </button>
    </form>
  );
}