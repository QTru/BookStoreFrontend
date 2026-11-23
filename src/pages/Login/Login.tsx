import { useState, type SubmitEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { safeRedirect } from '@/utils/safeRedirect';
import { toQueryError } from '@/services/axiosBaseQuery';
import { selectIsLoggedIn } from '@/features/auth/authSlice';
import { useLoginMutation } from '@/features/auth/services/authApi';
import { validateEmail } from '@/features/auth/authValidation';
import AuthLayout from '@/features/auth/components/AuthLayout/AuthLayout';
import FormField from '@/features/auth/components/FormField/FormField';

// Seed accounts (database/seed.sql, password 123456). Shown in development builds only.
const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'an.vu.04@gmail.com' },
  { label: 'Admin', email: 'admin@bookstore.vn' },
];

export default function Login() {
  const [searchParams] = useSearchParams();
  const redirect = safeRedirect(searchParams.get('redirect'));
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const [login, { isLoading, error: mutationError }] = useLoginMutation();
  const error = toQueryError(mutationError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string | null; password?: string | null }>({});

  // Already signed in (or just signed in): go where the user was heading.
  if (isLoggedIn) return <Navigate to={redirect} replace />;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = { email: validateEmail(email), password: password ? null : 'Password is required' };
    setFieldErrors(errors);
    if (errors.email || errors.password) return;
    void login({ email: email.trim(), password, remember });
  };

  // Field-level server errors (400 with "parameter") go under the field; the rest in the banner.
  const serverField = error?.parameter === 'email' || error?.parameter === 'password' ? error.parameter : null;
  const bannerError = error && !serverField ? error.message : null;
  const registerLink = `/register${searchParams.get('redirect') ? `?redirect=${encodeURIComponent(redirect)}` : ''}`;

  return (
    <AuthLayout
      title="Log in"
      subtitle={
        <>
          New here?{' '}
          <Link to={registerLink} className="font-semibold text-accent hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {bannerError && (
          <p role="alert" className="flex items-start gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {bannerError}
          </p>
        )}

        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldErrors.email ?? (serverField === 'email' ? error?.message : null)}
        />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldErrors.password ?? (serverField === 'password' ? error?.message : null)}
        />

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="size-4 accent-accent"
          />
          Remember me
          <span className="text-xs text-charcoal/50">(stay signed in after closing the browser)</span>
        </label>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-accent py-3 font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {isLoading && <Loader2 size={18} className="animate-spin" />}
          Log in
        </button>
      </form>

      {import.meta.env.DEV && (
        <div className="mt-6 rounded-md border border-dashed border-charcoal/20 p-3 text-xs text-charcoal/60">
          <p className="font-semibold">Development only: seed accounts (password 123456)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setPassword('123456');
                  setFieldErrors({});
                }}
                className="rounded border border-charcoal/20 px-2 py-1 hover:border-forest hover:text-forest"
              >
                {account.label}: {account.email}
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
