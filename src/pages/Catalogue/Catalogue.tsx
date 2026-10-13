import { useSearchParams } from 'react-router-dom';

export default function Catalogue() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');

  return (
    <section>
      <h1 className="font-serif text-3xl font-bold">Catalogue</h1>
      <p className="mt-2 text-charcoal/70">
        {query ? `Showing results for "${query}"` : 'Catalogue page placeholder.'}
      </p>
    </section>
  );
}