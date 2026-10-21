import { useState, type SubmitEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { safeRedirect } from '@/utils/safeRedirect';
import { toQueryError } from '@/services/axiosBaseQuery';
import { selectIsLoggedIn } from '@/features/auth/authSlice';
import { useRegisterMutation } from '@/features/auth/services/authApi';
import {
  passwordStrength,
  validateEmail,
  validateFullName,
  validateNewPassword,
  validatePhone,
} from '@/features/auth/authValidation';
import AuthLayout from '@/features/auth/components/AuthLayout/AuthLayout';
import FormField from '@/features/auth/components/FormField/FormField';

type Field = 'fullName' | 'email' | 'phone' | 'password' | 'confirm';
type Errors = Partial<Record<Field, string | null>>;

const STRENGTH = [
  { label: '', bar: 'bg-charcoal/10' },
  { label: 'Weak', bar: 'bg-red-500' },
  { label: 'Fair', bar: 'bg-amber-500' },
  { label: 'Good', bar: 'bg-emerald-500' },
  { label: 'Strong', bar: 'bg-forest' },
];

export default function Register() {
  const [searchParams] = useSearchParams();
  const redirect = safeRedirect(searchParams.get('redirect'));
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const [register, { isLoading, error: mutationError }] = useRegisterMutation();
  const error = toQueryError(mutationError);

  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Errors>({});

  // Signing up also signs in: once the session exists, continue to where the user was heading.
  if (isLoggedIn) return <Navigate to={redirect} replace />;

  const set = (field: Field) => (event: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [field]: event.target.value }));
    setErrors((e) => ({ ...e, [field]: null }));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {
      fullName: validateFullName(form.fullName),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      password: validateNewPassword(form.password),
      confirm: form.confirm === form.password ? null : 'Passwords do not match',
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    void register({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      password: form.password,
    });
  };

  // 409 / 400 from the server name the field ("parameter"): show the message there.
  const serverField = (error?.parameter ?? null) as Field | null;
  const fieldError = (field: Field) => errors[field] ?? (serverField === field ? error?.message : null);
  const bannerError = error && !(serverField && serverField in form) ? error.message : null;
  const strength = passwordStrength(form.password);
  const loginLink = `/login${searchParams.get('redirect') ? `?redirect=${encodeURIComponent(redirect)}` : ''}`;

  return (
    <AuthLayout
      title="Create your account"
      subtitle={
        <>
          Already have one?{' '}
          <Link to={loginLink} className="font-semibold text-accent hover:underline">
            Log in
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
          label="Full name"
          autoComplete="name"
          autoFocus
          value={form.fullName}
          onChange={set('fullName')}
          error={fieldError('fullName')}
        />
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={set('email')}
          error={fieldError('email')}
        />
        <FormField
          label="Phone"
          optional
          type="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={set('phone')}
          error={fieldError('phone')}
        />
        <FormField
          label="Password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          error={fieldError('password')}
          hint={
            <span className="flex items-center gap-2">
              <span className="flex flex-1 gap-1" aria-hidden="true">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={`h-1 flex-1 rounded-full ${strength >= level ? STRENGTH[strength].bar : 'bg-charcoal/10'}`}
                  />
                ))}
              </span>
              <span className="w-32 text-right">
                {strength > 0 ? `${STRENGTH[strength].label} password` : '8–64 characters'}
              </span>
            </span>
          }
        />
        <FormField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={set('confirm')}
          error={fieldError('confirm')}
        />

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-accent py-3 font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {isLoading && <Loader2 size={18} className="animate-spin" />}
          Create account
        </button>
        <p className="text-center text-xs text-charcoal/50">You'll be signed in right away.</p>
      </form>
    </AuthLayout>
  );
}
