import { Link } from 'react-router-dom';
import { KeyRound, MapPin, Package, UserRound } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { selectUser } from '@/features/auth/authSlice';
import ProfileSection from '@/features/account/components/ProfileSection/ProfileSection';
import AddressBook from '@/features/account/components/AddressBook/AddressBook';
import ChangePasswordSection from '@/features/account/components/ChangePasswordSection/ChangePasswordSection';

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'security', label: 'Password', icon: KeyRound },
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]!.toUpperCase())
    .join('');

const memberSince = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

/** My account (behind ProtectedRoute): profile, address book and password. */
export default function Account() {
  const user = useAppSelector(selectUser);
  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl">
      <header className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-white">
          {initials(user.fullName)}
        </span>
        <div className="min-w-0">
          <h1 className="truncate font-serif text-2xl font-bold sm:text-3xl">{user.fullName}</h1>
          <p className="truncate text-sm text-charcoal/60">
            {user.email} · Member since {memberSince(user.createdAt)}
            {user.role === 'ADMIN' && ' · Administrator'}
          </p>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[13rem_1fr]">
        <nav aria-label="Account sections" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-charcoal/70 ring-1 ring-charcoal/10 hover:bg-forest/5 hover:text-forest lg:ring-0"
                >
                  <Icon size={16} /> {label}
                </a>
              </li>
            ))}
            <li className="lg:mt-2 lg:border-t lg:border-charcoal/10 lg:pt-2">
              <Link
                to="/account/orders"
                className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-charcoal/70 ring-1 ring-charcoal/10 hover:bg-forest/5 hover:text-forest lg:ring-0"
              >
                <Package size={16} /> My orders
              </Link>
            </li>
          </ul>
        </nav>

        <div className="min-w-0 space-y-6">
          {/* Keyed by account so forms reset if a different user signs in on this tab. */}
          <ProfileSection key={`profile-${user.id}`} user={user} />
          <AddressBook key={`addresses-${user.id}`} user={user} />
          <ChangePasswordSection key={`password-${user.id}`} />
        </div>
      </div>
    </div>
  );
}
