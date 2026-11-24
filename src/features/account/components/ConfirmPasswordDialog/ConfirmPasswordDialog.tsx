import { useState, type SubmitEvent } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import Modal from '@/components/common/Modal/Modal';
import FormField from '@/features/auth/components/FormField/FormField';
import { toQueryError, type QueryError } from '@/services/axiosBaseQuery';

export interface PasswordRequest {
  /** What is being confirmed, e.g. "Save profile changes". */
  title: string;
  confirmLabel: string;
  /** Destructive actions (delete) get a red button. */
  danger?: boolean;
  /** Sends the change with the password; throws the request error (RTK Query unwrap()). */
  run: (password: string) => Promise<unknown>;
  /** Errors other than a wrong password (e.g. 409 email taken) go back to the form that asked. */
  onError?: (error: QueryError) => void;
}

interface ConfirmPasswordDialogProps {
  request: PasswordRequest | null;
  onClose: () => void;
}

/**
 * "Confirm it's you": every account change is sent with the current password. A wrong password
 * stays in the dialog; any other error closes it and is handed back to the caller.
 */
export default function ConfirmPasswordDialog({ request, onClose }: ConfirmPasswordDialogProps) {
  return (
    <Modal
      open={request !== null}
      title="Confirm it's you"
      description={request ? `${request.title}: enter your current password to continue.` : undefined}
      onClose={onClose}
      size="max-w-sm"
    >
      {/* Keyed so the password is wiped whenever the dialog opens again. */}
      {request && <PasswordForm key={request.title} request={request} onClose={onClose} />}
    </Modal>
  );
}

function PasswordForm({ request, onClose }: { request: PasswordRequest; onClose: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password) {
      setError('Enter your current password');
      return;
    }
    setBusy(true);
    try {
      await request.run(password);
      onClose();
    } catch (caught) {
      const queryError = toQueryError(caught as QueryError) ?? { status: 0, message: 'Something went wrong' };
      setBusy(false);
      if (queryError.parameter === 'currentPassword') {
        setError(queryError.message);
        setPassword('');
        return;
      }
      onClose();
      request.onError?.(queryError);
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-4">
      <FormField
        label="Current password"
        type="password"
        autoComplete="current-password"
        autoFocus
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setError(null);
        }}
        error={error}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-4 py-2.5 text-sm font-semibold text-charcoal/70 hover:bg-charcoal/5"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy}
          className={`flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 ${
            request.danger ? 'bg-red-600' : 'bg-accent'
          }`}
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
          {request.confirmLabel}
        </button>
      </div>
    </form>
  );
}
