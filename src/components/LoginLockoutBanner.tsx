import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldAlert, KeyRound } from 'lucide-react';
import { LockoutInfo, UserRole } from '../hooks/useAuth';

interface LoginLockoutBannerProps {
  lockoutInfo: LockoutInfo | null;
  email: string;
  role: UserRole;
  onResetPasswordClick?: () => void;
}

export const LoginLockoutBanner: React.FC<LoginLockoutBannerProps> = ({
  lockoutInfo,
  email,
  role,
  onResetPasswordClick
}) => {
  if (!lockoutInfo) return null;

  if (lockoutInfo.locked) {
    const mins = Math.floor(lockoutInfo.retryAfterSeconds / 60);
    const secs = lockoutInfo.retryAfterSeconds % 60;
    const formattedCountdown = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    return (
      <div
        role="alert"
        className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-400 dark:border-rose-700 p-4 rounded-xl space-y-2.5 text-rose-900 dark:text-rose-200 text-xs shadow-sm"
      >
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold">Account Locked (5 Wrong Attempts)</span>
              <span className="px-2 py-0.5 rounded-md bg-rose-200/80 dark:bg-rose-900 text-rose-950 dark:text-rose-100 font-mono font-bold text-[11px] tabular-nums">
                {formattedCountdown}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-rose-800 dark:text-rose-300">
              Too many incorrect password attempts. Sign in with password is locked for{' '}
              <strong className="tabular-nums">{formattedCountdown}</strong>, or unlock immediately by resetting your password via email.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pl-9">
          {onResetPasswordClick && (
            <button
              type="button"
              onClick={onResetPasswordClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-[11px] transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Unlock via Email Reset</span>
            </button>
          )}
          <Link
            to={`/reset-password?role=${encodeURIComponent(role)}${email.trim() ? `&email=${encodeURIComponent(email.trim())}` : ''}`}
            className="text-[11px] font-semibold text-rose-800 dark:text-rose-300 hover:underline"
          >
            Go to Reset Password page
          </Link>
        </div>
      </div>
    );
  }

  if (typeof lockoutInfo.attemptsRemaining === 'number' && lockoutInfo.attemptsRemaining < 5) {
    return (
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 px-3.5 py-2.5 rounded-xl flex items-center gap-2 text-amber-900 dark:text-amber-300 text-[11px]">
        <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>
          Security warning: <strong>{lockoutInfo.attemptsRemaining}</strong> of 5 password{' '}
          {lockoutInfo.attemptsRemaining === 1 ? 'attempt' : 'attempts'} remaining before 15-minute account lock.
        </span>
      </div>
    );
  }

  return null;
};
