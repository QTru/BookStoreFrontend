import { useState, type SubmitEvent } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { toQueryError, type QueryError } from '@/services/axiosBaseQuery';
import { validateNewPassword } from '@/features/auth/authValidation';
import FormField from '@/features/auth/components/FormField/FormField';
import PasswordStrengthMeter from '@/features/auth/components/PasswordStrengthMeter/PasswordStrengthMeter';
import { useChangePasswordMutation } from '../../services/accountApi';
import SectionCard from '../SectionCard/SectionCard';

type Field = 'currentPassword' | 'newPassword' | 'confirm';
const EMPTY = { currentPassword: '', newPassword: '', confirm: '' };

/** The current-password field is the confirmation here, so no extra dialog. */
export default function ChangePasswordSection() {
  const dispatch = useAppDispatch();
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string | null>>>({});
  const [banner, setBanner] = useState<string | null>(null);

  const set = (field: Field) => (event: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [field]: event.target.value }));
    setErrors((e) => ({ ...e, [field]: null }));
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = {
      currentPassword: form.currentPassword ? null : 'Enter your current password',
      newPassword:
        validateNewPassword(form.newPassword) ??
        (form.newPassword === form.currentPassword ? 'Choose a password different from the current one' : null),
      confirm: form.confirm === form.newPassword ? null : 'Passwords do not match',
    };
    setErrors(next);
    setBanner(null);
    if (Object.values(next).some(Boolean)) return;

    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword }).unwrap();
      setForm(EMPTY);
      dispatch(showToast({ message: 'Password changed. Use it next time you log in.' }));
    } catch (caught) {
      const error = toQueryError(caught as QueryError);
      if (!error) return;
      if (error.parameter === 'currentPassword' || error.parameter === 'newPassword') {
        setErrors({ [error.parameter]: error.message });
      } else {
        setBanner(error.message);
      }
    }
  };

  return (
    <SectionCard id="security" title="Change password" subtitle="Use 8 to 64 characters you don't use elsewhere.">
      <form onSubmit={(event) => void handleSubmit(event)} noValidate className="max-w-md space-y-4">
        {banner && (
          <p role="alert" className="flex items-start gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {banner}
          </p>
        )}
        <FormField
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={set('currentPassword')}
          error={errors.currentPassword}
        />
        <FormField
          label="New password"
          type="password"
          autoComplete="new-password"
          value={form.newPassword}
          onChange={set('newPassword')}
          error={errors.newPassword}
          hint={<PasswordStrengthMeter password={form.newPassword} />}
        />
        <FormField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={set('confirm')}
          error={errors.confirm}
        />
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {isLoading && <Loader2 size={16} className="animate-spin" />}
          Change password
        </button>
      </form>
    </SectionCard>
  );
}
