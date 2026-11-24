import { passwordStrength } from '../../authValidation';

const STRENGTH = [
  { label: '', bar: 'bg-charcoal/10' },
  { label: 'Weak', bar: 'bg-red-500' },
  { label: 'Fair', bar: 'bg-amber-500' },
  { label: 'Good', bar: 'bg-emerald-500' },
  { label: 'Strong', bar: 'bg-forest' },
];

/** Four-segment bar under a new-password field (sign-up, change password). */
export default function PasswordStrengthMeter({ password }: { password: string }) {
  const strength = passwordStrength(password);
  return (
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
  );
}
