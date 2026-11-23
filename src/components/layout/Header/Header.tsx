import { Link, NavLink } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import SearchBar from '@/components/common/SearchBar/SearchBar';
import CartButton from '@/components/common/CartButton/CartButton';
import AccountMenu from './AccountMenu';
import { APP_NAME, NAV_LINKS } from '@/utils/constants';

const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  `border-b-2 pb-1 transition-colors hover:text-accent ${isActive ? 'border-accent' : 'border-transparent'}`;

export default function Header() {
  return (
    <header className="bg-forest text-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-4">
        <Link to="/" className="flex items-center gap-2 font-serif text-2xl font-bold">
          <BookOpen className="text-accent" />
          {APP_NAME}
        </Link>

        <nav className="flex gap-6">
          {NAV_LINKS.map(({ label, to }) => (
            <NavLink key={to} to={to} end className={getNavLinkClass}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="order-last w-full md:order-none md:max-w-md md:flex-1">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          <AccountMenu />
          <CartButton />
        </div>
      </div>
    </header>
  );
}
