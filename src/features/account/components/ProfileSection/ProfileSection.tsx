import { useState, type SubmitEvent } from 'react';
import { AlertCircle, Pencil } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import type { AuthUser } from '@/types/auth.types';
import { validateEmail, validateFullName, validatePhone } from '@/features/auth/authValidation';
import FormField from '@/features/auth/components/FormField/FormField';
import { useUpdateProfileMutation } from '../../services/accountApi';
import { usePasswordConfirmation } from '../../hooks/usePasswordConfirmation';
import SectionCard from '../SectionCard/SectionCard';

type Field = 'fullName' | 'email' | 'phone';
type Errors = Partial<Record<Field, string | null>>;

const toForm = (user: AuthUser) => ({ fullName: user.fullName, email: user.email, phone: user.phone ?? '' });

/** Name, email and phone: read-only until "Edit", saved after the current password is confirmed. */
export default function ProfileSection({ user }: { user: AuthUser }) {
  const dispatch = useAppDispatch();
  const [updateProfile] = useUpdateProfileMutation();
  const { ask, dialog } = usePasswordConfirmation();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => toForm(user));
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<string | null>(null);

  const initial = toForm(user);
  const changed = (Object.keys(initial) as Field[]).some((field) => form[field].trim() !== initial[field]);

  const startEditing = () => {
    setForm(toForm(user));
    setErrors({});
    setBanner(null);
    setEditing(true);
  };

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
    };
    setErrors(next);
    setBanner(null);
    if (Object.values(next).some(Boolean) || !changed) return;

    const emailChanged = form.email.trim().toLowerCase() !== user.email.toLowerCase();
    ask({
      title: 'Save profile changes',
      confirmLabel: 'Save changes',
      run: async (currentPassword) => {
        await updateProfile({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          currentPassword,
        }).unwrap();
        setEditing(false);
        dispatch(
          showToast({
            message: emailChanged ? 'Profile saved. Use your new email next time you log in.' : 'Profile saved.',
          }),
        );
      },
      // 409 email / phone already used, or 400 on a field: show it on that field.
      onError: (error) => {
        if (error.parameter && error.parameter in form) setErrors({ [error.parameter as Field]: error.message });
        else setBanner(error.message);
      },
    });
  };

  const rows: [string, string][] = [
    ['Full name', user.fullName],
    ['Email', user.email],
    ['Phone', user.phone ?? '—'],
  ];

  return (
    <SectionCard
      id="profile"
      title="Profile"
      subtitle="Your name and contact details."
      action={
        !editing && (
          <button
            type="button"
            onClick={startEditing}
            className="flex items-center gap-1.5 rounded-md border border-charcoal/20 px-3 py-1.5 text-sm font-semibold hover:border-accent hover:text-accent"
          >
            <Pencil size={14} /> Edit
          </button>
        )
      }
    >
      {editing ? (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {banner && (
            <p role="alert" className="flex items-start gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {banner}
            </p>
          )}
          <FormField
            label="Full name"
            autoComplete="name"
            autoFocus
            value={form.fullName}
            onChange={set('fullName')}
            error={errors.fullName}
          />
          <FormField
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={set('email')}
            error={errors.email}
            hint="You log in with this email."
          />
          <FormField
            label="Phone"
            optional
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={set('phone')}
            error={errors.phone}
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-md px-4 py-2.5 text-sm font-semibold text-charcoal/70 hover:bg-charcoal/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!changed}
              title={changed ? undefined : 'Nothing has changed yet'}
              className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Save changes
            </button>
          </div>
        </form>
      ) : (
        <dl className="divide-y divide-charcoal/10">
          {rows.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:gap-4">
              <dt className="w-32 shrink-0 text-sm text-charcoal/60">{label}</dt>
              <dd className="min-w-0 break-words">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {dialog}
    </SectionCard>
  );
}
