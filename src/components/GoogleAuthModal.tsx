import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle2, AlertCircle, ArrowLeft, RefreshCw, X, ShieldCheck, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { z } from 'zod';
import { useAuth, UserRole, AuthUser } from '../hooks/useAuth';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetRole: UserRole;
  onSuccess: (user: AuthUser, token: string) => void;
  defaultEmail?: string;
}

const emailSchema = z.string().min(1, 'Email address is required').email('Please enter a valid email address');

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  targetRole,
  onSuccess,
  defaultEmail
}) => {
  const { sendGoogleVerification, confirmGoogleVerification } = useAuth();

  const roleInitialEmails: Record<UserRole, string> = {
    STUDENT: defaultEmail || 'jgicanal@sorsu.edu.ph',
    OWNER: defaultEmail || 'maria@bulanowner.com',
    VERIFIER: defaultEmail || 'verifier@sorsu.edu.ph'
  };

  const roleLabels: Record<UserRole, string> = {
    STUDENT: 'Student Portal',
    OWNER: 'Boarding House Owner Portal',
    VERIFIER: 'Admin & Verifier Portal'
  };

  const [step, setStep] = useState<'EMAIL' | 'CODE'>('EMAIL');
  const [email, setEmail] = useState(roleInitialEmails[targetRole]);
  const [code, setCode] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  // Sync initial email when modal opens or targetRole changes
  useEffect(() => {
    if (isOpen) {
      setEmail(roleInitialEmails[targetRole]);
      setStep('EMAIL');
      setCode('');
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [isOpen, targetRole]);

  // Handle countdown timer for resend
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  if (!isOpen) return null;

  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const check = emailSchema.safeParse(email.trim());
    if (!check.success) {
      setErrorMsg(check.error.issues[0]?.message || 'Please enter a valid email address');
      return;
    }

    setIsSending(true);
    const res = await sendGoogleVerification(email.trim(), targetRole);
    setIsSending(false);

    if (res.success) {
      setStep('CODE');
      setSuccessMsg(res.message);
      setCooldown(30);
    } else {
      setErrorMsg(res.error || res.message || 'Failed to dispatch verification code.');
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedCode = code.trim();
    if (!trimmedCode || trimmedCode.length < 6) {
      setErrorMsg('Please enter the complete 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    const res = await confirmGoogleVerification(email.trim(), trimmedCode, targetRole);
    setIsVerifying(false);

    if (res.success && res.user && res.token) {
      setSuccessMsg('Email verified successfully! Signing you in...');
      setTimeout(() => {
        onSuccess(res.user!, res.token!);
        onClose();
      }, 500);
    } else {
      setErrorMsg(res.error || 'Invalid or expired verification code. Please check your email and try again.');
    }
  };

  const sampleSuggestions = targetRole === 'STUDENT'
    ? ['jgicanal@sorsu.edu.ph', 'student@ssubulan.edu.ph']
    : targetRole === 'OWNER'
    ? ['maria@bulanowner.com', 'owner@ssubulan.edu.ph']
    : ['verifier@sorsu.edu.ph', 'admin@sorsu.edu.ph'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs transition-opacity animate-fade-in">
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
          aria-label="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-3 pb-2">
          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-sm flex items-center justify-center mx-auto">
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.3 7.22 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.5-.38-2.24s.13-1.52.38-2.24V6.61H1.18C.43 8.13 0 9.84 0 12s.43 3.87 1.18 5.39l4.09-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.22 0 3.15 2.7 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-extrabold tracking-tight">Sign in with Google</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Target: <span className="font-semibold text-zinc-800 dark:text-zinc-200">{roleLabels[targetRole]}</span>
            </p>
          </div>
        </div>

        {/* Status Alerts */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-1.5">
                <span className="font-bold block">Verification Notice</span>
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

          {successMsg && !errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold block">Confirmation</span>
                <span>{successMsg}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* STEP 1: Input Valid Email & Send Verification */}
        {step === 'EMAIL' && (
          <form onSubmit={handleSendCode} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="google_email_input" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Google or University Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  id="google_email_input"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="name@sorsu.edu.ph"
                  className="w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#4285F4] focus:ring-1 focus:ring-[#4285F4] transition-all"
                />
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                A 6-digit confirmation code will be sent to this email to verify account ownership.
              </p>
            </div>

            {/* Quick Email Suggestion Chips */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Suggested for {roleLabels[targetRole]}</span>
              <div className="flex flex-wrap gap-1.5">
                {sampleSuggestions.map((sEmail) => (
                  <button
                    key={sEmail}
                    type="button"
                    onClick={() => {
                      setEmail(sEmail);
                      setErrorMsg(null);
                    }}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                      email === sEmail
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-400 text-blue-700 dark:text-blue-300 font-semibold'
                        : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400'
                    }`}
                  >
                    {sEmail}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-2">
              <button
                type="submit"
                disabled={isSending}
                className="w-full py-3 bg-[#4285F4] hover:bg-[#3367D6] text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer active:scale-98"
              >
                {isSending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Sending Verification Code...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Send Verification Code</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: Input & Confirm 6-Digit Code */}
        {step === 'CODE' && (
          <form onSubmit={handleVerifyCode} className="mt-5 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Enter 6-Digit Code</span>
                <button
                  type="button"
                  onClick={() => {
                    setStep('EMAIL');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer font-medium"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Change email
                </button>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Verification code sent to your email: <span className="font-semibold text-zinc-800 dark:text-zinc-200">{email}</span>. Please check your inbox and spam folder.
              </p>
            </div>

            {/* 6-Digit Numeric Code Input */}
            <div className="space-y-1">
              <input
                type="text"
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
                className="w-full py-3.5 px-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-center text-xl font-mono tracking-[0.4em] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#4285F4] focus:ring-1 focus:ring-[#4285F4] transition-all"
              />
            </div>

            {/* Resend Code Button with Cooldown */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-zinc-500 text-[11px]">Didn't receive the code?</span>
              <button
                type="button"
                disabled={cooldown > 0 || isSending}
                onClick={() => handleSendCode()}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isSending ? 'animate-spin' : ''}`} />
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
              </button>
            </div>

            {/* Confirm Submit */}
            <div className="pt-2 space-y-2">
              <button
                type="submit"
                disabled={isVerifying || code.length < 6}
                className="w-full py-3 bg-[#34A853] hover:bg-[#2e9449] text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer active:scale-98"
              >
                {isVerifying ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Confirming Code...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm & Sign In</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('EMAIL');
                  setErrorMsg(null);
                }}
                className="w-full py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Back to Email Input
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};
