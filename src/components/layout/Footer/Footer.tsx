import { Link } from 'react-router-dom';
import { APP_NAME, NAV_LINKS } from '@/utils/constants';

export default function Footer() {
  return (
    <footer className="bg-forest text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <section>
          <h2 className="font-serif text-xl font-bold">{APP_NAME}</h2>
          <p className="mt-2 text-sm text-paper/70">
            Stories worth keeping, delivered to your door.
          </p>
        </section>

        <nav aria-label="Footer">
          <h3 className="font-semibold">Explore</h3>
          <ul className="mt-2 space-y-1 text-sm text-paper/70">
            {NAV_LINKS.map(({ label, to }) => (
              <li key={to}>
                <Link to={to} className="transition-colors hover:text-accent">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <form className="space-y-2">
          <h3 className="font-semibold">Get new arrivals in your inbox</h3>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="you@example.com"
              aria-label="Email address"
              className="min-w-0 flex-1 rounded-md bg-white px-3 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Subscribe
            </button>
          </div>
        </form>
      </div>

      <p className="border-t border-paper/10 py-4 text-center text-xs text-paper/60">
        © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
      </p>
    </footer>
  );
}