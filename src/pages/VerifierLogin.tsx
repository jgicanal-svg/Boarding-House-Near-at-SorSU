import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, AlertCircle, UserCheck, Eye, EyeOff, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { GoogleAuthModal } from '../components/GoogleAuthModal';
import { PasswordRecoveryModal } from '../components/PasswordRecoveryModal';
import { LoginLockoutBanner } from '../components/LoginLockoutBanner';

const verifierLoginSchema = z.object({
  email: z.string().min(1, 'Admin email is required').email('Please enter a valid admin email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').regex(/^(?=.*[a-zA-Z])(?=.*\d)/, 'Password must contain at least one letter and one number')
});

export const VerifierLogin: React.FC = () => {
  const navigate = useNavigate();
  const { 
    loading, 
    googleLoading, 
    error: authError, 
    successMsg: authSuccessMsg, 
    lockoutInfo,
    checkLockStatus,
    clearError, 
    clearSuccess, 
    loginWithCredentials
  } = useAuth();

  const [email, setEmail] = useState('verifier@sorsu.edu.ph');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isLoginLocked = Boolean(lockoutInfo?.locked);

  useEffect(() => {
    if (email.includes('@')) {
      checkLockStatus(email);
    }
  }, [email, checkLockStatus]);

  const displayError = formError || authError;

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
    const result = z.string().min(6, 'Password must be at least 6 characters').safeParse(val);
    setFieldErrors(prev => ({
      ...prev,
      password: result.success ? undefined : result.error.issues[0]?.message
    }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    clearSuccess();
    setFormError(null);
    setFieldErrors({});

    const result = verifierLoginSchema.safeParse({ email, password });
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

    const res = await loginWithCredentials(email, password, 'VERIFIER');
    if (res.success) {
      navigate('/verifier/dashboard');
    }
  };

  const handleGoogleLogin = () => {
    clearError();
    clearSuccess();
    setFormError(null);
    setGoogleModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="sm:mx-auto sm:w-full sm:max-w-md space-y-4"
      >
        <div className="flex justify-center">
          <img
            src="/assets/aistudio/image_681a705d.png"
            alt="Sorsogon State University Logo"
            className="w-16 h-16 rounded-full object-contain bg-white p-1 shadow-lg border-2 border-amber-400/60"
          />
        </div>
        <h2 className="text-center text-3xl font-extrabold text-zinc-950 dark:text-zinc-100 tracking-tight">
          Admin & Verifier Portal
        </h2>
        <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
          Sign in with Google or use pre-filled demo credentials.
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4"
      >
        <div className="bg-white dark:bg-zinc-800 py-8 px-6 shadow-sm border border-zinc-200 dark:border-zinc-700 rounded-2xl space-y-6">
          
          {/* Google Auth Button with Loading Indicator */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading || googleLoading}
            className="w-full py-3 px-4 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-bold text-xs rounded-xl border border-zinc-300 dark:border-zinc-700 shadow-sm flex items-center justify-center gap-3 transition-all cursor-pointer active:scale-95 disabled:opacity-60"
          >
            {googleLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-[#800000] border-t-transparent rounded-full animate-spin shrink-0" />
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

          <div className="flex items-center gap-4 my-2">
            <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-700"></div>
            <span className="text-[10px] text-zinc-400 uppercase font-semibold">Or pre-filled demo account</span>
            <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-700"></div>
          </div>

          <LoginLockoutBanner
            lockoutInfo={lockoutInfo}
            email={email}
            role="VERIFIER"
            onResetPasswordClick={() => {
              clearError();
              clearSuccess();
              setFormError(null);
              setForgotModalOpen(true);
            }}
          />

          {displayError && !isLoginLocked && (
            <div className="bg-rose-50 dark:bg-zinc-900 border-2 border-rose-300 dark:border-zinc-700 p-4 rounded-xl flex items-start gap-3 text-rose-800 dark:text-rose-400 text-xs shadow-sm">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Validation Error</p>
                <p>{displayError}</p>
              </div>
            </div>
          )}

          {authSuccessMsg && (
            <div className="bg-emerald-50 dark:bg-zinc-900 border border-emerald-300 dark:border-zinc-700 p-3.5 rounded-xl flex items-start gap-2.5 text-emerald-900 dark:text-emerald-300 text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Notice</span>
                <span>{authSuccessMsg}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            
            {/* Floating Label Email */}
            <div className="relative space-y-1">
              <div className="relative">
                <input
                  type="email"
                  id="verifier_email"
                  required
                  placeholder=" "
                  value={email}
                  onChange={handleEmailChange}
                  className={`peer w-full px-3.5 pt-5 pb-2.5 bg-zinc-50 dark:bg-zinc-900 border rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder-transparent focus:outline-none transition-colors ${fieldErrors.email ? 'border-rose-500 focus:border-rose-600' : 'border-zinc-300 dark:border-zinc-700 focus:border-[#800000]'}`}
                />
                <label 
                  htmlFor="verifier_email"
                  className="absolute text-zinc-500 dark:text-zinc-400 text-xs duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-3.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-[#800000] pointer-events-none"
                >
                  Admin Email Address
                </label>
              </div>
              {fieldErrors.email && <span className="text-[10px] text-rose-600 font-medium">{fieldErrors.email}</span>}
            </div>

            {/* Floating Label Password with Show/Hide Toggle */}
            <div className="relative space-y-1">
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
                  className="text-[11px] font-medium text-[#800000] dark:text-amber-400 hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="verifier_password"
                  required
                  placeholder=" "
                  value={password}
                  onChange={handlePasswordChange}
                  className={`peer w-full px-3.5 pt-5 pb-2.5 pr-12 bg-zinc-50 dark:bg-zinc-900 border rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder-transparent focus:outline-none transition-colors ${fieldErrors.password ? 'border-rose-500 focus:border-rose-600' : 'border-zinc-300 dark:border-zinc-700 focus:border-[#800000]'}`}
                />
                <label 
                  htmlFor="verifier_password"
                  className="absolute text-zinc-500 dark:text-zinc-400 text-xs duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-3.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-[#800000] pointer-events-none"
                >
                  Password (min 6 chars)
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

            {/* Submit Button with Loading Indicator */}
            <button
              type="submit"
              disabled={loading || googleLoading || isLoginLocked}
              className="w-full py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 border border-amber-400/40 mt-2 cursor-pointer active:scale-95"
            >
              {loading && !googleLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-amber-300 border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Verifying Admin Credentials...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{isLoginLocked ? 'Account Temporarily Locked' : 'Sign In to Admin Dashboard'}</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Fill Helper */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => {
                setEmail('verifier@sorsu.edu.ph');
                setPassword('password123');
                clearError();
                clearSuccess();
                setFormError(null);
                setFieldErrors({});
              }}
              className="inline-flex items-center gap-1.5 text-[11px] text-[#800000] dark:text-amber-400 hover:underline font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Reset Demo Verifier Credentials
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
            <ArrowLeft className="w-4 h-4" />
            Back to Public Home
          </Link>
        </div>
      </motion.div>

      {/* Password Recovery Modal via Brevo */}
      <PasswordRecoveryModal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        targetRole="VERIFIER"
        defaultEmail={email}
      />

      {/* Google Authentication & Verification Modal */}
      <GoogleAuthModal
        isOpen={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        targetRole="VERIFIER"
        defaultEmail="verifier@sorsu.edu.ph"
        onSuccess={() => {
          navigate('/verifier/dashboard');
        }}
      />
    </div>
  );
};

