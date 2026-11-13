import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <section className="py-12 text-center">
      <h1 className="font-serif text-4xl font-bold md:text-5xl">Find your next favourite read</h1>
      <p className="mx-auto mt-4 max-w-xl text-charcoal/70">
        Home page placeholder. Featured books and sale picks will appear here.
      </p>
      <Link
        to="/catalogue"
        className="mt-8 inline-block rounded-md bg-accent px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90"
      >
        Browse the catalogue
      </Link>
    </section>
  );
}