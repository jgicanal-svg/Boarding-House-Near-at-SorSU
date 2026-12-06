import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Mail,
  Send,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { motion } from 'motion/react';
import { z } from 'zod';
import { forgotPassword, resetPassword, validateResetToken } from '../services/api';
import { PasswordStrengthMeter, SPECIAL_CHAR_REGEX } from '../components/PasswordStrengthMeter';
import { useAuditLogger } from '../hooks/useAuditLogger';
import { UserRole } from '../hooks/useAuth';

const requestResetSchema = z.object({
  email: z.string().min(1, 'Email address is required').email('Please enter a valid email address')
});

const resetPasswordSchema = z
  .object({
    email: z.string().email('Invalid email address in reset link'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/\d/, 'Password must include at least one number')
      .regex(SPECIAL_CHAR_REGEX, 'Password must include at least one special character'),
    confirmPassword: z.string().min(1, 'Please confirm your new password')
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });

export const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { logAction } = useAuditLogger();

  const token = searchParams.get('token') || '';
  const initialEmail = searchParams.get('email') || '';
  const rawRoleParam = (searchParams.get('role') || 'STUDENT').toUpperCase();
  const initialRole: UserRole =
    rawRoleParam === 'VERIFIER' || rawRoleParam === 'OWNER' ? (rawRoleParam as UserRole) : 'STUDENT';

  const [mode, setMode] = useState<'request' | 'reset'>(token ? 'reset' : 'request');
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validatingToken, setValidatingToken] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string; confirmPassword?: string }>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [brevoDelivered, setBrevoDelivered] = useState(false);
  const [previewResetLink, setPreviewResetLink] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    setMode(token ? 'reset' : 'request');
    setErrorMsg(null);
    setSuccessMsg(null);
    setFieldErrors({});
    if (!token) {
      setTokenValid(null);
      return;
    }

    let cancelled = false;
    setValidatingToken(true);
    validateResetToken(token, initialEmail || undefined)
      .then((res) => {
        if (cancelled) return;
        setTokenValid(Boolean(res.valid));
        if (res.email) setEmail(res.email);
        if (res.role === 'VERIFIER' || res.role === 'OWNER' || res.role === 'STUDENT') {
          setSelectedRole(res.role);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setTokenValid(false);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'This password reset link is invalid or expired. Please request a new reset email below.'
        );
      })
      .finally(() => {
        if (!cancelled) setValidatingToken(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, initialEmail]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const loginPath =
    selectedRole === 'VERIFIER'
      ? '/verifier/login'
      : selectedRole === 'OWNER'
      ? '/owner/login'
      : '/student/login';

  const getRelativeResetPath = (url: string): string => {
    try {
      const parsed = new URL(url);
      return `${parsed.pathname}${parsed.search}`;
    } catch {
      return url;
    }
  };

  const handleRequestResetEmail = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});

    const trimmedEmail = email.trim();
    const parsed = requestResetSchema.safeParse({ email: trimmedEmail });
    if (!parsed.success) {
      const formatted = parsed.error.format();
      setFieldErrors({ email: formatted.email?._errors[0] });
      setErrorMsg(formatted.email?._errors[0] || 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPassword(trimmedEmail, selectedRole);
      setSuccessMsg(res.message);
      setBrevoDelivered(Boolean(res.brevo_delivered));
      setPreviewResetLink(res.preview_reset_link || null);
      setCooldown(30);
      await logAction({
        action: 'PASSWORD_RESET_REQUESTED',
        entityType: 'account',
        entityId: trimmedEmail,
        details: { role: selectedRole, brevo_delivered: Boolean(res.brevo_delivered), source: 'reset_password_page' },
        actorOverride: { email: trimmedEmail, name: trimmedEmail.split('@')[0], role: selectedRole }
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send password reset email via Brevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});

    const parsed = resetPasswordSchema.safeParse({ email, password, confirmPassword });
    if (!parsed.success) {
      const formatted = parsed.error.format();
      setFieldErrors({
        email: formatted.email?._errors[0],
        password: formatted.password?._errors[0],
        confirmPassword: formatted.confirmPassword?._errors[0]
      });
      setErrorMsg('Please fix the validation errors below.');
      return;
    }

    setLoading(true);
    try {
      const trimmedEmail = email.trim();
      const res = await resetPassword(trimmedEmail, password, token);
      setSuccessMsg(res.message);
      setBrevoDelivered(Boolean(res.brevo_notified));
      await logAction({
        action: 'PASSWORD_RESET_COMPLETED',
        entityType: 'account',
        entityId: trimmedEmail,
        details: { role: selectedRole, brevo_notified: Boolean(res.brevo_notified) },
        actorOverride: { email: trimmedEmail, name: trimmedEmail.split('@')[0], role: selectedRole }
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 py-16 flex items-center justify-center transition-colors">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md mx-auto px-4 w-full space-y-6"
      >
        <div>
          <Link
            to={loginPath}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Sign In
          </Link>
        </div>

        <div className="bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 shadow-sm p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[#800000] text-amber-300 flex items-center justify-center mx-auto shadow-md border border-amber-400/40">
              {mode === 'request' ? <Mail className="w-6 h-6" /> : <KeyRound className="w-6 h-6" />}
            </div>
            <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              {mode === 'request' ? 'Reset Your Password' : 'Set New Password'}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {mode === 'request'
                ? 'Enter your account email and we will send a secure 30-minute reset link via Brevo.'
                : 'Create a strong new password for your SSU Bulan Housing account.'}
            </p>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 dark:bg-zinc-900 border-2 border-rose-300 dark:border-zinc-700 p-3.5 rounded-xl flex items-start gap-2.5 text-rose-800 dark:text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold block">Reset Error</span>
                <span>{errorMsg}</span>
              </div>
            </div>
          )}

          {mode === 'request' ? (
            successMsg ? (
              <div className="space-y-4">
                <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 p-4 rounded-xl flex items-start gap-2.5 text-emerald-900 dark:text-emerald-300 text-xs">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold block">
                      {brevoDelivered ? 'Reset Email Dispatched via Brevo' : 'Reset Link Ready'}
                    </span>
                    <span className="leading-relaxed block">{successMsg}</span>
                  </div>
                </div>

                {previewResetLink && (
                  <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-xl space-y-2 text-xs">
                    <span className="font-bold text-amber-900 dark:text-amber-300 block">
                      Direct Reset Link Preview
                    </span>
                    <Link
                      to={getRelativeResetPath(previewResetLink)}
                      className="inline-flex items-center gap-1.5 font-bold text-[#800000] dark:text-amber-300 hover:underline"
                    >
                      <span>Open Password Reset Form</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-zinc-500 text-[11px]">Didn't receive the email?</span>
                  <button
                    type="button"
                    disabled={cooldown > 0 || loading}
                    onClick={() => handleRequestResetEmail()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Reset Email'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(loginPath)}
                  className="w-full py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 border border-amber-400/40"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Return to Sign In</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestResetEmail} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Account Role
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['STUDENT', 'OWNER', 'VERIFIER'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSelectedRole(r)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                          selectedRole === r
                            ? 'bg-[#800000] text-amber-300 border-amber-400/40 shadow-xs'
                            : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder={
                      selectedRole === 'VERIFIER'
                        ? 'verifier@sorsu.edu.ph'
                        : selectedRole === 'OWNER'
                        ? 'maria@bulanowner.com'
                        : 'student@sorsu.edu.ph'
                    }
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                  />
                  {fieldErrors.email && (
                    <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.email}</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer border border-amber-400/40 mt-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-amber-300 border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>Sending Reset Email...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Reset Email via Brevo</span>
                    </>
                  )}
                </button>
              </form>
            )
          ) : successMsg ? (
            <div className="space-y-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 p-4 rounded-xl flex items-start gap-2.5 text-emerald-900 dark:text-emerald-300 text-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold block">Password Updated</span>
                  <span className="leading-relaxed block">{successMsg}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(loginPath)}
                className="w-full py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 border border-amber-400/40"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Proceed to Sign In</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Account Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@sorsu.edu.ph"
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                />
                {fieldErrors.email && (
                  <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.email}</span>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  New Password
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars, include number & special symbol"
                    className="w-full px-3.5 py-2.5 pr-12 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer rounded-lg"
                    aria-label={showPassword ? 'Hide Password' : 'Show Password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <PasswordStrengthMeter password={password} />
                {fieldErrors.password && (
                  <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.password}</span>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Confirm New Password
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full px-3.5 py-2.5 pr-12 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer rounded-lg"
                    aria-label={showConfirmPassword ? 'Hide Password' : 'Show Password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.confirmPassword}</span>
                )}
              </div>

              {validatingToken && (
                <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 p-3 rounded-xl text-[11px] text-zinc-600 dark:text-zinc-300 flex items-center gap-2">
                  <div className="w-3.5 h-3.5 border-2 border-[#800000] border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Verifying secure reset token...</span>
                </div>
              )}
              {!validatingToken && tokenValid === true && (
                <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 rounded-xl text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Reset token verified. Choose your new password below.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || validatingToken || tokenValid === false}
                className="w-full py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer border border-amber-400/40 mt-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-amber-300 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <span>Update Password</span>
                )}
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('request');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                    navigate('/reset-password');
                  }}
                  className="text-[11px] font-semibold text-zinc-500 hover:text-[#800000] dark:hover:text-amber-300 transition-colors cursor-pointer"
                >
                  Need a fresh link? Request a new reset email
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
