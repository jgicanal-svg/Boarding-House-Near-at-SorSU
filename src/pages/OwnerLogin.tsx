import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Building2, ArrowLeft, AlertCircle, CheckCircle2, Eye, EyeOff, Sparkles, UserPlus, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { GoogleAuthModal } from '../components/GoogleAuthModal';
import { PasswordRecoveryModal } from '../components/PasswordRecoveryModal';
import { PasswordStrengthMeter, SPECIAL_CHAR_REGEX } from '../components/PasswordStrengthMeter';
import { RegistrationVerificationStep } from '../components/RegistrationVerificationStep';
import { LoginLockoutBanner } from '../components/LoginLockoutBanner';

const ownerLoginSchema = z.object({
  email: z.string().min(1, 'Owner email is required').email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').regex(/^(?=.*[a-zA-Z])(?=.*\d)/, 'Password must contain at least one letter and one number')
});

const ownerRegisterSchema = z.object({
  fullName: z.string().min(2, 'Owner or property manager name is required'),
  contactNumber: z.string().min(7, 'Please enter a valid contact phone number'),
  email: z.string().min(1, 'Owner email is required').email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/\d/, 'Password must include at least one number')
    .regex(SPECIAL_CHAR_REGEX, 'Password must include at least one special character'),
  confirmPassword: z.string().min(1, 'Please confirm your password')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

export const OwnerLogin: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { 
    loading, 
    googleLoading, 
    error: authError, 
    successMsg: authSuccessMsg, 
    lockoutInfo,
    checkLockStatus,
    clearError, 
    clearSuccess, 
    loginWithCredentials,
    registerWithCredentials
  } = useAuth();

  const initialMode = searchParams.get('mode') === 'register' ? 'REGISTER' : 'LOGIN';
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>(initialMode);

  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState(initialMode === 'REGISTER' ? '' : 'maria@bulanowner.com');
  const [password, setPassword] = useState(initialMode === 'REGISTER' ? '' : 'owner123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [verificationNotice, setVerificationNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    contactNumber?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isLoginLocked = mode === 'LOGIN' && Boolean(lockoutInfo?.locked);

  useEffect(() => {
    const modeParam = searchParams.get('mode');
    if (modeParam === 'register') {
      switchMode('REGISTER');
    }
  }, [searchParams]);

  useEffect(() => {
    if (mode === 'LOGIN' && email.includes('@')) {
      checkLockStatus(email);
    }
  }, [mode, email, checkLockStatus]);

  const displayError = formError || authError;

  const switchMode = (nextMode: 'LOGIN' | 'REGISTER') => {
    setMode(nextMode);
    clearError();
    clearSuccess();
    setFormError(null);
    setFieldErrors({});
    setPendingVerificationEmail(null);
    setVerificationNotice(null);
    if (nextMode === 'REGISTER') {
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } else {
      setEmail('maria@bulanowner.com');
      setPassword('owner123');
      setConfirmPassword('');
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    clearError();
    clearSuccess();
    setFormError(null);
    const result = z.string().email('Please enter a valid email address').safeParse(val);
    setFieldErrors(prev => ({
      ...prev,
      email: result.success ? undefined : result.error.issues[0]?.message
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPassword(val);
    clearError();
    clearSuccess();
    setFormError(null);

    if (mode === 'REGISTER') {
      const schema = z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/\d/, 'Password must include at least one number')
        .regex(SPECIAL_CHAR_REGEX, 'Password must include at least one special character');
      const result = schema.safeParse(val);
      setFieldErrors(prev => ({
        ...prev,
        password: result.success ? undefined : result.error.issues[0]?.message,
        confirmPassword: confirmPassword && val !== confirmPassword ? 'Passwords do not match' : undefined
      }));
    } else {
      const result = z.string().min(6, 'Password must be at least 6 characters').safeParse(val);
      setFieldErrors(prev => ({
        ...prev,
        password: result.success ? undefined : result.error.issues[0]?.message
      }));
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setConfirmPassword(val);
    clearError();
    clearSuccess();
    setFormError(null);
    setFieldErrors(prev => ({
      ...prev,
      confirmPassword: val !== password ? 'Passwords do not match' : undefined
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    clearSuccess();
    setFormError(null);
    setFieldErrors({});

    if (mode === 'REGISTER') {
      const result = ownerRegisterSchema.safeParse({
        fullName,
        contactNumber,
        email,
        password,
        confirmPassword
      });
      if (!result.success) {
        const formatted = result.error.format();
        setFieldErrors({
          fullName: formatted.fullName?._errors[0],
          contactNumber: formatted.contactNumber?._errors[0],
          email: formatted.email?._errors[0],
          password: formatted.password?._errors[0],
          confirmPassword: formatted.confirmPassword?._errors[0]
        });
        setFormError('Please meet all password strength and registration requirements.');
        return;
      }

      const res = await registerWithCredentials({
        name: fullName.trim(),
        email: email.trim(),
        password,
        role: 'OWNER',
        contact_information: contactNumber.trim()
      });
      if (res.success) {
        setPendingVerificationEmail(res.email || email.trim().toLowerCase());
        setVerificationNotice(res.message || null);
      }
      return;
    }

    const result = ownerLoginSchema.safeParse({ email, password });
    if (!result.success) {
      const formatted = result.error.format();
      setFieldErrors({
        email: formatted.email?._errors[0],
        password: formatted.password?._errors[0]
      });
      setFormError('Please fix the validation errors below.');
      return;
    }

    if (isLoginLocked) {
      return;
    }

    const res = await loginWithCredentials(email, password, 'OWNER');
    if (res.success) {
      navigate('/submit');
    }
  };

  const handleGoogleLogin = () => {
    clearError();
    clearSuccess();
    setFormError(null);
    setGoogleModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 py-14 flex items-center justify-center transition-colors">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md mx-auto px-4 w-full space-y-6"
      >
        <div>
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
            <ArrowLeft className="w-4 h-4" />
            Back to Portal Selection
          </Link>
        </div>

        <div className="bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 shadow-sm p-8 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-zinc-700 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto font-bold shadow-xs">
              {mode === 'REGISTER' ? <UserPlus className="w-6 h-6" /> : <Building2 className="w-6 h-6" />}
            </div>
            <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              {mode === 'REGISTER' ? 'Owner Registration' : 'Boarding House Owner Sign In'}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {mode === 'REGISTER'
                ? 'Register a landlord account to submit verified boarding houses.'
                : 'Sign in with Google or use pre-filled owner credentials.'}
            </p>
          </div>

          {/* Mode Tabs: Sign In vs Create Account */}
          <div className="grid grid-cols-2 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700">
            <button
              type="button"
              onClick={() => switchMode('LOGIN')}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'LOGIN'
                  ? 'bg-white dark:bg-zinc-800 text-amber-700 dark:text-amber-400 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('REGISTER')}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'REGISTER'
                  ? 'bg-white dark:bg-zinc-800 text-amber-700 dark:text-amber-400 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Create Account
            </button>
          </div>

          {pendingVerificationEmail ? (
            <RegistrationVerificationStep
              email={pendingVerificationEmail}
              targetRole="OWNER"
              initialMessage={verificationNotice}
              onVerified={() => navigate('/submit')}
              onBack={() => {
                setPendingVerificationEmail(null);
                setVerificationNotice(null);
                clearError();
                clearSuccess();
              }}
            />
          ) : (
            <>
              {/* Google Auth Button with Loading Indicator */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading || googleLoading}
                className="w-full py-3 px-4 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-bold text-xs rounded-xl border border-zinc-300 dark:border-zinc-700 shadow-sm flex items-center justify-center gap-3 transition-all cursor-pointer active:scale-95 disabled:opacity-60"
              >
                {googleLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Signing in with Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.3 7.22 24 12 24z"/>
                      <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.5-.38-2.24s.13-1.52.38-2.24V6.61H1.18C.43 8.13 0 9.84 0 12s.43 3.87 1.18 5.39l4.09-3.15z"/>
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.22 0 3.15 2.7 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z"/>
                    </svg>
                    <span>Sign in with Google</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-4 my-1">
                <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-700"></div>
                <span className="text-[10px] text-zinc-400 uppercase font-semibold">
                  {mode === 'REGISTER' ? 'Or register with email' : 'Or owner account'}
                </span>
                <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-700"></div>
              </div>

              {mode === 'LOGIN' && (
                <LoginLockoutBanner
                  lockoutInfo={lockoutInfo}
                  email={email}
                  role="OWNER"
                  onResetPasswordClick={() => {
                    clearError();
                    clearSuccess();
                    setFormError(null);
                    setForgotModalOpen(true);
                  }}
                />
              )}

              {displayError && !isLoginLocked && (
                <div className="bg-rose-50 dark:bg-zinc-900 border-2 border-rose-300 dark:border-zinc-700 p-3.5 rounded-xl flex items-start gap-2.5 text-rose-800 dark:text-rose-400 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1 space-y-1.5">
                    <span className="font-bold block">Validation Error</span>
                    <span className="block leading-relaxed">{displayError}</span>
                    {displayError.includes('app.brevo.com/security/authorised_ips') && (
                      <a
                        href="https://app.brevo.com/security/authorised_ips"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-900/60 hover:bg-rose-200 dark:hover:bg-rose-900 text-rose-900 dark:text-rose-100 font-semibold text-[11px] transition-colors"
                      >
                        <span>Open Brevo Authorized IPs Settings</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {displayError.toLowerCase().includes('pending email verification') && email && (
                      <button
                        type="button"
                        onClick={() => {
                          clearError();
                          clearSuccess();
                          setFormError(null);
                          setPendingVerificationEmail(email.trim().toLowerCase());
                          setVerificationNotice(`Enter the 6-digit confirmation code sent to ${email.trim().toLowerCase()} or request a new code.`);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition-colors cursor-pointer"
                      >
                        Verify Email & Activate Account
                      </button>
                    )}
                  </div>
                </div>
              )}

              {authSuccessMsg && (
                <div className="bg-amber-50 dark:bg-zinc-900 border border-amber-300 dark:border-zinc-700 p-3.5 rounded-xl flex items-start gap-2.5 text-amber-900 dark:text-amber-300 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-[#800000] dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Success</span>
                    <span>{authSuccessMsg}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
            {/* Registration-only Fields */}
            {mode === 'REGISTER' && (
              <>
                <div className="relative space-y-1">
                  <div className="relative">
                    <input
                      type="text"
                      id="owner_full_name"
                      required
                      placeholder=" "
                      value={fullName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFullName(val);
                        setFormError(null);
                        setFieldErrors(prev => ({
                          ...prev,
                          fullName: val.trim().length >= 2 ? undefined : 'Owner name must be at least 2 characters'
                        }));
                      }}
                      className={`peer w-full px-3.5 pt-5 pb-2.5 bg-zinc-50 dark:bg-zinc-900 border rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder-transparent focus:outline-none transition-colors ${fieldErrors.fullName ? 'border-rose-500 focus:border-rose-600' : 'border-zinc-300 dark:border-zinc-700 focus:border-amber-600'}`}
                    />
                    <label
                      htmlFor="owner_full_name"
                      className="absolute text-zinc-500 dark:text-zinc-400 text-xs duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-3.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-amber-600 pointer-events-none"
                    >
                      Landlord Full Name
                    </label>
                  </div>
                  {fieldErrors.fullName && <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.fullName}</span>}
                </div>

                <div className="relative space-y-1">
                  <div className="relative">
                    <input
                      type="tel"
                      id="owner_contact_number"
                      required
                      placeholder=" "
                      value={contactNumber}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContactNumber(val);
                        setFormError(null);
                        setFieldErrors(prev => ({
                          ...prev,
                          contactNumber: val.trim().length >= 7 ? undefined : 'Please enter a valid contact number'
                        }));
                      }}
                      className={`peer w-full px-3.5 pt-5 pb-2.5 bg-zinc-50 dark:bg-zinc-900 border rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder-transparent focus:outline-none transition-colors ${fieldErrors.contactNumber ? 'border-rose-500 focus:border-rose-600' : 'border-zinc-300 dark:border-zinc-700 focus:border-amber-600'}`}
                    />
                    <label
                      htmlFor="owner_contact_number"
                      className="absolute text-zinc-500 dark:text-zinc-400 text-xs duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-3.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-amber-600 pointer-events-none"
                    >
                      Mobile Number (e.g. 09123456789)
                    </label>
                  </div>
                  {fieldErrors.contactNumber && <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.contactNumber}</span>}
                </div>
              </>
            )}

            {/* Floating Label Email */}
            <div className="relative space-y-1">
              <div className="relative">
                <input
                  type="email"
                  id="owner_email"
                  required
                  placeholder=" "
                  value={email}
                  onChange={handleEmailChange}
                  className={`peer w-full px-3.5 pt-5 pb-2.5 bg-zinc-50 dark:bg-zinc-900 border rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder-transparent focus:outline-none transition-colors ${fieldErrors.email ? 'border-rose-500 focus:border-rose-600' : 'border-zinc-300 dark:border-zinc-700 focus:border-amber-600'}`}
                />
                <label 
                  htmlFor="owner_email"
                  className="absolute text-zinc-500 dark:text-zinc-400 text-xs duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-3.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-amber-600 pointer-events-none"
                >
                  Owner Email Address
                </label>
              </div>
              {fieldErrors.email && <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.email}</span>}
            </div>

            {/* Floating Label Password with Show/Hide */}
            <div className="relative space-y-1">
              {mode === 'LOGIN' && (
                <div className="flex items-center justify-between pb-1">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 opacity-0">Password</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearError();
                      clearSuccess();
                      setFormError(null);
                      setForgotModalOpen(true);
                    }}
                    className="text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-semibold cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="owner_password"
                  required
                  placeholder=" "
                  value={password}
                  onChange={handlePasswordChange}
                  className={`peer w-full px-3.5 pt-5 pb-2.5 pr-12 bg-zinc-50 dark:bg-zinc-900 border rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder-transparent focus:outline-none transition-colors ${fieldErrors.password ? 'border-rose-500 focus:border-rose-600' : 'border-zinc-300 dark:border-zinc-700 focus:border-amber-600'}`}
                />
                <label 
                  htmlFor="owner_password"
                  className="absolute text-zinc-500 dark:text-zinc-400 text-xs duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-3.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-amber-600 pointer-events-none"
                >
                  {mode === 'REGISTER' ? 'Password (min 8 chars, number & symbol)' : 'Password (min 6 chars)'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer z-20 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  title={showPassword ? 'Hide Password' : 'Show Password'}
                  aria-label={showPassword ? 'Hide Password' : 'Show Password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.password}</span>}
            </div>

            {/* Real-time Password Strength Meter (Registration) */}
            {mode === 'REGISTER' && (
              <div className="space-y-3">
                <PasswordStrengthMeter password={password} />

                <div className="relative space-y-1">
                  <div className="relative flex items-center">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="owner_confirm_password"
                      required
                      placeholder=" "
                      value={confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      className={`peer w-full px-3.5 pt-5 pb-2.5 pr-12 bg-zinc-50 dark:bg-zinc-900 border rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder-transparent focus:outline-none transition-colors ${fieldErrors.confirmPassword ? 'border-rose-500 focus:border-rose-600' : 'border-zinc-300 dark:border-zinc-700 focus:border-amber-600'}`}
                    />
                    <label
                      htmlFor="owner_confirm_password"
                      className="absolute text-zinc-500 dark:text-zinc-400 text-xs duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-3.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-amber-600 pointer-events-none"
                    >
                      Confirm Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer z-20 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      title={showConfirmPassword ? 'Hide Password' : 'Show Password'}
                      aria-label={showConfirmPassword ? 'Hide Confirm Password' : 'Show Confirm Password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.confirmPassword && <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.confirmPassword}</span>}
                </div>
              </div>
            )}

            {/* Submit Button with Loading Indicator */}
            <button
              type="submit"
              disabled={loading || googleLoading || isLoginLocked}
              className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all disabled:opacity-60 mt-2 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading && !googleLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>{mode === 'REGISTER' ? 'Creating Owner Account...' : 'Authenticating Owner...'}</span>
                </>
              ) : (
                <span>
                  {mode === 'REGISTER'
                    ? 'Create Owner Account'
                    : isLoginLocked
                    ? 'Account Temporarily Locked'
                    : 'Sign In as Owner'}
                </span>
              )}
            </button>
          </form>

              {/* Quick Demo Fill Helper (Login Mode Only) */}
              {mode === 'LOGIN' && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('maria@bulanowner.com');
                      setPassword('owner123');
                      clearError();
                      clearSuccess();
                      setFormError(null);
                      setFieldErrors({});
                    }}
                    className="inline-flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Reset Demo Owner Credentials
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Google Authentication & Verification Modal */}
        <GoogleAuthModal
          isOpen={googleModalOpen}
          onClose={() => setGoogleModalOpen(false)}
          targetRole="OWNER"
          defaultEmail="maria@bulanowner.com"
          onSuccess={() => {
            navigate('/submit');
          }}
        />

        {/* Password Recovery Modal via Brevo */}
        <PasswordRecoveryModal
          isOpen={forgotModalOpen}
          onClose={() => setForgotModalOpen(false)}
          targetRole="OWNER"
          defaultEmail={email}
        />
      </motion.div>
    </div>
  );
};
