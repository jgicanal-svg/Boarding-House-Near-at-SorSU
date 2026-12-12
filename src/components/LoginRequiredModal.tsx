import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, LogIn, UserPlus, Building2, X, Mail, MessageCircle, PlusCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionType: 'inquiry' | 'chat' | 'submit';
  listingId?: string;
  listingName?: string;
}

export const LoginRequiredModal: React.FC<LoginRequiredModalProps> = ({
  isOpen,
  onClose,
  actionType,
  listingId,
  listingName
}) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const redirectTarget =
    actionType === 'submit'
      ? '/submit'
      : actionType === 'chat' && listingId
      ? `/messages?listing_id=${listingId}`
      : listingId
      ? `/listings/${listingId}`
      : '/listings';

  const encodedRedirect = encodeURIComponent(redirectTarget);
  const isOwnerFlow = actionType === 'submit';

  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-zinc-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-required-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-zinc-900 rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-zinc-200 dark:border-zinc-800 relative text-zinc-900 dark:text-zinc-100 space-y-5"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Close login prompt"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-3 pt-1">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-[#800000] dark:text-amber-400 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>

              <div className="space-y-1.5">
                <h3
                  id="login-required-title"
                  className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight"
                >
                  Login Required
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {actionType === 'submit' ? (
                    <>
                      Please sign in first as a boarding house owner to submit a property listing for SSU Bulan verification.
                    </>
                  ) : actionType === 'chat' ? (
                    <>
                      Please sign in first to open in-app chat and schedule a viewing for{' '}
                      <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                        {listingName || 'this boarding house'}
                      </span>
                      .
                    </>
                  ) : (
                    <>
                      Please sign in first before sending an inquiry email to the owner of{' '}
                      <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                        {listingName || 'this boarding house'}
                      </span>
                      .
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-700 dark:text-zinc-300 text-left">
              {actionType === 'submit' ? (
                <PlusCircle className="w-4 h-4 text-[#800000] dark:text-amber-400 shrink-0" />
              ) : actionType === 'chat' ? (
                <MessageCircle className="w-4 h-4 text-[#800000] dark:text-amber-400 shrink-0" />
              ) : (
                <Mail className="w-4 h-4 text-[#800000] dark:text-amber-400 shrink-0" />
              )}
              <span>
                {actionType === 'submit'
                  ? 'Signing in verifies property ownership and lets our campus team track your inspection.'
                  : 'Signing in verifies your SSU campus inquiry and saves your conversation history.'}
              </span>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  handleNavigate(
                    isOwnerFlow
                      ? `/owner/login?redirect=${encodedRedirect}`
                      : `/student/login?redirect=${encodedRedirect}`
                  )
                }
                className="w-full py-3 px-4 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 border border-amber-400/30 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>{isOwnerFlow ? 'Sign In as Owner' : 'Sign In as Student'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleNavigate(
                    isOwnerFlow
                      ? `/owner/login?mode=register&redirect=${encodedRedirect}`
                      : `/student/login?mode=register&redirect=${encodedRedirect}`
                  )
                }
                className="w-full py-2.5 px-4 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-semibold text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>{isOwnerFlow ? 'Create Owner Account' : 'Create Student Account'}</span>
              </button>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
                <button
                  type="button"
                  onClick={() => handleNavigate(`/login?redirect=${encodedRedirect}`)}
                  className="inline-flex items-center gap-1.5 font-semibold text-zinc-600 dark:text-zinc-400 hover:text-[#800000] dark:hover:text-amber-400 transition-colors cursor-pointer"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{isOwnerFlow ? 'All Login Portals' : 'Owner / Verifier Portal'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
