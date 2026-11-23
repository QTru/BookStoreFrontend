import { Link } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { selectUser } from '@/features/auth/authSlice';

const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString('en-GB') : '—');

/** Minimal account page (behind ProtectedRoute); orders, addresses and editing come later. */
export default function Account() {
  const user = useAppSelector(selectUser);
  if (!user) return null;

  const rows: [string, string][] = [
    ['Full name', user.fullName],
    ['Email', user.email],
    ['Phone', user.phone ?? '—'],
    ['Account type', user.role === 'ADMIN' ? 'Administrator' : 'Customer'],
    ['Member since', formatDate(user.createdAt)],
    ['Last login', formatDate(user.lastLoginAt)],
  ];

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="font-serif text-3xl font-bold">My account</h1>
      <dl className="mt-6 divide-y divide-charcoal/10 rounded-lg bg-white px-5 ring-1 ring-charcoal/10">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
            <dt className="w-40 shrink-0 text-sm text-charcoal/60">{label}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-charcoal/60">
        Orders and saved addresses will appear here soon.{' '}
        <Link to="/catalogue" className="font-semibold text-accent hover:underline">
          Continue shopping
        </Link>
      </p>
    </section>
  );
}
