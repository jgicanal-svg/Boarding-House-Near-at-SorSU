import React, { useState, useEffect } from 'react';
import { MailCheck, CheckCircle2, AlertCircle, RefreshCw, ArrowLeft, ShieldCheck, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth, AuthUser } from '../hooks/useAuth';

interface RegistrationVerificationStepProps {
  email: string;
  targetRole: 'STUDENT' | 'OWNER';
  initialMessage?: string | null;
  onVerified: (user: AuthUser, token: string) => void;
  onBack: () => void;
}

export const RegistrationVerificationStep: React.FC<RegistrationVerificationStepProps> = ({
  email,
  targetRole,
  initialMessage,
  onVerified,
  onBack
}) => {
  const { loading, verifyRegistrationEmail, resendRegistrationEmailCode } = useAuth();

  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(
    initialMessage || `A 6-digit activation code has been sent to ${email}. Enter it below to activate your account.`
  );
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const isStudent = targetRole === 'STUDENT';
  const accentBadge = isStudent
    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
    : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400';
  const focusRing = isStudent
    ? 'focus:border-blue-600 focus:ring-blue-600'
    : 'focus:border-amber-600 focus:ring-amber-600';
  const primaryButton = isStudent
    ? 'bg-blue-600 hover:bg-blue-700 text-white'
    : 'bg-amber-600 hover:bg-amber-700 text-white';
  const linkColor = isStudent
    ? 'text-blue-600 dark:text-blue-400'
    : 'text-amber-700 dark:text-amber-400';

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedCode = code.trim();
    if (trimmedCode.length < 6) {
      setErrorMsg('Please enter the complete 6-digit confirmation code sent to your email.');
      return;
    }

    const res = await verifyRegistrationEmail(email, trimmedCode, targetRole);
    if (res.success && res.user && res.token) {
      setStatusMsg(res.message || 'Account activated! Redirecting...');
      setTimeout(() => {
        onVerified(res.user!, res.token!);
      }, 450);
    } else {
      setErrorMsg(res.error || 'Invalid or expired confirmation code.');
    }
  };

  const handleResend = async () => {
    setErrorMsg(null);
    setIsResending(true);
    const res = await resendRegistrationEmailCode(email);
    setIsResending(false);

    if (res.success) {
      setStatusMsg(res.message || `A fresh 6-digit activation code has been sent to ${email}.`);
      setCooldown(30);
    } else {
      setErrorMsg(res.error || 'Unable to resend activation code right now.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 pt-1"
    >
      {/* Verification Step Header */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-center space-y-2">
        <div className={`w-11 h-11 rounded-xl ${accentBadge} flex items-center justify-center mx-auto`}>
          <MailCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
            Verify Your Email to Activate Account
          </h2>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            We sent a unique 6-digit confirmation code via Brevo to{' '}
            <span className="font-bold text-zinc-800 dark:text-zinc-200 break-all">{email}</span>
          </p>
        </div>
      </div>

      {/* Status / Error Alerts */}
      <AnimatePresence mode="wait">
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1.5">
              <span className="font-bold block">Verification Error</span>
              <span className="block leading-relaxed">{errorMsg}</span>
              {errorMsg.includes('app.brevo.com/security/authorised_ips') && (
                <a
                  href="https://app.brevo.com/security/authorised_ips"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-900/60 hover:bg-rose-200 dark:hover:bg-rose-900 text-rose-900 dark:text-rose-100 font-semibold text-[11px] transition-colors"
                >
                  <span>Open Brevo Authorized IPs Settings</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </motion.div>
        )}

        {statusMsg && !errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold block">Code Sent to Email</span>
              <span>{statusMsg}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6-Digit Activation Form */}
      <form onSubmit={handleVerifySubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="registration_activation_code"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            6-Digit Confirmation Code <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            id="registration_activation_code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus
            required
            value={code}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 6);
              setCode(val);
              setErrorMsg(null);
            }}
            placeholder="• • • • • •"
            className={`w-full py-3.5 px-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-center text-xl font-mono tracking-[0.4em] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 ${focusRing} transition-all`}
          />
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Check your inbox and spam folder. Code expires in 15 minutes.
          </p>
        </div>

        {/* Resend Action */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500 text-[11px]">Didn't receive the email?</span>
          <button
            type="button"
            disabled={cooldown > 0 || isResending}
            onClick={handleResend}
            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${linkColor} hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer`}
          >
            <RefreshCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
          </button>
        </div>

        {/* Submit & Back Actions */}
        <div className="space-y-2 pt-1">
          <button
            type="submit"
            disabled={loading || code.length < 6}
            className={`w-full py-3 ${primaryButton} font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer active:scale-98`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                <span>Activating Account...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Verify & Activate Account</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onBack}
            className="w-full py-2.5 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Registration</span>
          </button>
        </div>
      </form>
    </motion.div>
  );
};
