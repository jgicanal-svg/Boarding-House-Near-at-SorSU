import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, AlertCircle, X, KeyRound, ExternalLink, RefreshCw, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { z } from 'zod';
import { useAuth, UserRole } from '../hooks/useAuth';

interface PasswordRecoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetRole: UserRole;
  defaultEmail?: string;
}

const recoveryEmailSchema = z
  .string()
  .min(1, 'Email address is required')
  .email('Please enter a valid email address');

export const PasswordRecoveryModal: React.FC<PasswordRecoveryModalProps> = ({
  isOpen,
  onClose,
  targetRole,
  defaultEmail
}) => {
  const { requestPasswordReset } = useAuth();

  const roleConfig: Record<UserRole, {
    title: string;
    subtitle: string;
    placeholder: string;
    accentBg: string;
    accentText: string;
    buttonClass: string;
    focusBorder: string;
  }> = {
    STUDENT: {
      title: 'Reset Student Password',
      subtitle: 'Enter your registered student email to receive a password reset link.',
      placeholder: 'student@ssubulan.edu.ph',
      accentBg: 'bg-blue-50 dark:bg-blue-950/50',
      accentText: 'text-blue-600 dark:text-blue-400',
      buttonClass: 'bg-blue-600 hover:bg-blue-700 text-white',
      focusBorder: 'focus:border-blue-600 focus:ring-blue-600'
    },
    OWNER: {
      title: 'Reset Owner Password',
      subtitle: 'Enter your registered landlord email to receive a password reset link.',
      placeholder: 'maria@bulanowner.com',
      accentBg: 'bg-amber-50 dark:bg-amber-950/50',
      accentText: 'text-amber-700 dark:text-amber-400',
      buttonClass: 'bg-amber-600 hover:bg-amber-700 text-white',
      focusBorder: 'focus:border-amber-600 focus:ring-amber-600'
    },
    VERIFIER: {
      title: 'Reset Admin Password',
      subtitle: 'Enter your university verifier email to receive a secure reset link.',
      placeholder: 'verifier@sorsu.edu.ph',
      accentBg: 'bg-amber-100 dark:bg-zinc-700',
      accentText: 'text-[#800000] dark:text-amber-300',
      buttonClass: 'bg-[#800000] hover:bg-[#660000] text-amber-300 border border-amber-400/40',
      focusBorder: 'focus:border-[#800000] focus:ring-[#800000]'
    }
  };

  const config = roleConfig[targetRole];

  const [email, setEmail] = useState(defaultEmail || '');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [brevoDelivered, setBrevoDelivered] = useState<boolean>(false);
  const [previewResetLink, setPreviewResetLink] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setEmail(defaultEmail || '');
      setErrorMsg(null);
      setSuccessMsg(null);
      setBrevoDelivered(false);
      setPreviewResetLink(null);
    }
  }, [isOpen, defaultEmail]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  if (!isOpen) return null;

  const handleSendResetLink = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    const validation = recoveryEmailSchema.safeParse(trimmedEmail);
    if (!validation.success) {
      setErrorMsg(validation.error.issues[0]?.message || 'Please enter a valid email address.');
      return;
    }

    setIsSending(true);
    const res = await requestPasswordReset(trimmedEmail, targetRole);
    setIsSending(false);

    if (res.success) {
      setSuccessMsg(res.message);
      setBrevoDelivered(Boolean(res.brevo_delivered));
      setPreviewResetLink(res.preview_reset_link || null);
      setCooldown(30);
    } else {
      setErrorMsg(res.message || 'Unable to dispatch password reset link.');
    }
  };

  // Convert full reset link into relative React Router path if same origin
  const getRelativeResetPath = (url: string): string => {
    try {
      const parsed = new URL(url);
      return `${parsed.pathname}${parsed.search}`;
    } catch {
      return url;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby="password-recovery-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-zinc-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-zinc-200 dark:border-zinc-700 relative overflow-hidden text-zinc-900 dark:text-zinc-100"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-700/50 transition-colors cursor-pointer"
          title="Close"
          aria-label="Close Password Recovery Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-3 pb-2">
          <div className={`w-12 h-12 rounded-2xl ${config.accentBg} ${config.accentText} flex items-center justify-center mx-auto shadow-xs`}>
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h3 id="password-recovery-title" className="text-xl font-extrabold tracking-tight">
              {config.title}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs mx-auto">
              {config.subtitle}
            </p>
          </div>
        </div>

        {/* Error Alert */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-4 p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-1.5">
                <span className="font-bold block">Recovery Error</span>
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
        </AnimatePresence>

        {/* Success View */}
        {successMsg ? (
          <div className="mt-5 space-y-4">
            <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 p-4 rounded-2xl space-y-2.5">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                    {brevoDelivered ? 'Recovery Email Dispatched via Brevo' : 'Recovery Link Generated'}
                  </p>
                  <p className="text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed">
                    {successMsg}
                  </p>
                </div>
              </div>
            </div>

            {previewResetLink && (
              <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-2xl space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wide">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Direct Reset Link Preview</span>
                </div>
                <p className="text-[11px] text-amber-800 dark:text-amber-200">
                  Brevo API key is not configured in <code className="font-mono font-bold">.env</code> yet. Once configured, this link is sent automatically to the user's inbox. You can test the reset flow now:
                </p>
                <Link
                  to={getRelativeResetPath(previewResetLink)}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#800000] dark:text-amber-300 hover:underline"
                >
                  <span>Open Password Reset Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-zinc-500 text-[11px]">Didn't receive the email?</span>
              <button
                type="button"
                disabled={cooldown > 0 || isSending}
                onClick={() => handleSendResetLink()}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isSending ? 'animate-spin' : ''}`} />
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Reset Link'}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Close & Return to Login
            </button>
          </div>
        ) : (
          /* Email Input Form */
          <form onSubmit={handleSendResetLink} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="recovery_email_input" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Registered Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  id="recovery_email_input"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder={config.placeholder}
                  className={`w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 ${config.focusBorder} transition-all`}
                />
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                We will send a secure 30-minute password reset link via Brevo email delivery.
              </p>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 bg-zinc-100 dark:bg-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-600 text-zinc-700 dark:text-zinc-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSending}
                className={`flex-1 py-3 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer active:scale-95 ${config.buttonClass}`}
              >
                {isSending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Sending Link...</span>
                  </>
                ) : (
                  <span>Send Reset Link</span>
                )}
              </button>
            </div>

            <div className="pt-1 text-center">
              <Link
                to={`/reset-password?role=${encodeURIComponent(targetRole)}${email.trim() ? `&email=${encodeURIComponent(email.trim())}` : ''}`}
                onClick={onClose}
                className="text-[11px] font-semibold text-zinc-500 hover:text-[#800000] dark:hover:text-amber-300 transition-colors"
              >
                Open full Reset Password page
              </Link>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};
