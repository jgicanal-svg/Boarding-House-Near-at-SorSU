import React from 'react';
import { CheckCircle2, Circle, ShieldAlert, ShieldCheck } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
}

export const SPECIAL_CHAR_REGEX = /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/;

export interface PasswordValidationResult {
  minLength: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
  hasLetter: boolean;
  score: number; // 0 to 4
  label: 'Empty' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  isValid: boolean;
}

export function evaluatePasswordStrength(password: string): PasswordValidationResult {
  const minLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = SPECIAL_CHAR_REGEX.test(password);
  const hasLetter = /[a-zA-Z]/.test(password);

  if (!password) {
    return {
      minLength: false,
      hasNumber: false,
      hasSpecialChar: false,
      hasLetter: false,
      score: 0,
      label: 'Empty',
      isValid: false
    };
  }

  let score = 0;
  if (minLength) score += 1;
  if (hasNumber) score += 1;
  if (hasSpecialChar) score += 1;
  if (hasLetter && /[A-Z]/.test(password) && /[a-z]/.test(password)) {
    score += 1;
  } else if (password.length >= 12 && minLength && hasNumber && hasSpecialChar) {
    score += 1;
  }

  const isValid = minLength && hasNumber && hasSpecialChar;

  let label: PasswordValidationResult['label'] = 'Weak';
  if (score >= 4 && isValid) label = 'Strong';
  else if (score >= 3 && isValid) label = 'Good';
  else if (score >= 2) label = 'Fair';
  else label = 'Weak';

  return {
    minLength,
    hasNumber,
    hasSpecialChar,
    hasLetter,
    score: Math.max(1, score),
    label,
    isValid
  };
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  const result = evaluatePasswordStrength(password);

  const barColors: Record<PasswordValidationResult['label'], string> = {
    Empty: 'bg-zinc-200 dark:bg-zinc-700',
    Weak: 'bg-rose-500',
    Fair: 'bg-amber-500',
    Good: 'bg-blue-500',
    Strong: 'bg-emerald-500'
  };

  const labelTextColors: Record<PasswordValidationResult['label'], string> = {
    Empty: 'text-zinc-400',
    Weak: 'text-rose-600 dark:text-rose-400',
    Fair: 'text-amber-600 dark:text-amber-400',
    Good: 'text-blue-600 dark:text-blue-400',
    Strong: 'text-emerald-600 dark:text-emerald-400'
  };

  const requirements = [
    {
      id: 'length',
      label: 'At least 8 characters',
      met: result.minLength
    },
    {
      id: 'number',
      label: 'Includes at least one number (0-9)',
      met: result.hasNumber
    },
    {
      id: 'special',
      label: 'Includes a special character (!@#$%^&*)',
      met: result.hasSpecialChar
    }
  ];

  return (
    <div className="p-3 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-700 rounded-xl space-y-2.5 transition-all">
      {/* Header & Strength Badge */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
          {result.isValid ? (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          ) : (
            <ShieldAlert className="w-3.5 h-3.5 text-zinc-400" />
          )}
          Password Strength
        </span>
        <span className={`text-[11px] font-bold uppercase tracking-wide ${labelTextColors[result.label]}`}>
          {result.label === 'Empty' ? 'Not Entered' : result.label}
        </span>
      </div>

      {/* Segmented Strength Bar */}
      <div className="grid grid-cols-4 gap-1.5" aria-label={`Password strength: ${result.label}`}>
        {[1, 2, 3, 4].map((segment) => {
          const isFilled = result.score >= segment;
          return (
            <div
              key={segment}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isFilled ? barColors[result.label] : 'bg-zinc-200 dark:bg-zinc-700'
              }`}
            />
          );
        })}
      </div>

      {/* Real-time Requirements Checklist */}
      <ul className="space-y-1 pt-0.5">
        {requirements.map((req) => (
          <li
            key={req.id}
            className={`flex items-center gap-1.5 text-[11px] transition-colors ${
              req.met
                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {req.met ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            ) : (
              <Circle className="w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
            )}
            <span>{req.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
