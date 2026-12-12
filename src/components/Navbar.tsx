import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  UserCheck,
  LogOut,
  PlusCircle,
  User,
  Heart,
  MessageSquare,
  Sun,
  Moon,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useAuth } from '../hooks/useAuth';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, role, token, logout, refreshSession } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    refreshSession();
    setMobileMenuOpen(false);
  }, [location.pathname, refreshSession]);

  const storedVerifierToken = localStorage.getItem('ssu_verifier_token');
  const storedOwnerToken = localStorage.getItem('ssu_owner_token');
  const storedStudentToken = localStorage.getItem('ssu_student_token');
  const storedRole = localStorage.getItem('ssu_user_role');

  const activeToken = token || storedVerifierToken || storedOwnerToken || storedStudentToken;
  const activeRole =
    role ||
    storedRole ||
    (storedVerifierToken ? 'VERIFIER' : storedOwnerToken ? 'OWNER' : storedStudentToken ? 'STUDENT' : '');

  const isLoggedIn = Boolean(activeToken || activeRole);
  const isOwner = activeRole === 'OWNER';
  const verifierToken = activeRole === 'VERIFIER' ? (activeToken || 'verifier-session') : null;
  const userName = user?.name || localStorage.getItem('ssu_user_name') || 'User';
  const userRole = activeRole;

  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('ssu_theme');
    if (saved) return saved === 'dark';
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('ssu_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('ssu_theme', 'light');
    }
    window.dispatchEvent(new Event('ssu-theme-change'));
  }, [isDark]);

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;
  const hasPortalLogoutButton =
    location.pathname === '/listings' ||
    location.pathname === '/submit' ||
    location.pathname === '/verifier/dashboard';

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 lg:gap-6 h-16 sm:h-18">

          {/* Zone 1: Brand wordmark */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group whitespace-nowrap shrink-0">
            <img
              src="/assets/aistudio/image_681a705d.png"
              alt="Sorsogon State University Logo"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-contain bg-white p-0.5 shadow-md border border-amber-400/50 group-hover:scale-105 transition-transform shrink-0"
            />
            <div>
              <span className="text-sm sm:text-base font-extrabold text-[#800000] dark:text-amber-400 tracking-tight block">
                SSU Bulan Housing
              </span>
              <span className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-500 font-semibold block tracking-wider uppercase">
                {userRole === 'STUDENT'
                  ? 'Student Portal'
                  : userRole === 'OWNER'
                  ? 'Owner Portal'
                  : userRole === 'VERIFIER'
                  ? 'Verifier Admin'
                  : 'Verified Boarding Guide'}
              </span>
            </div>
          </Link>

          {/* Zone 2: Desktop / Tablet Navigation Links */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-300">
            <Link
              to="/"
              className={`transition-colors whitespace-nowrap shrink-0 ${
                isActive('/')
                  ? 'text-[#800000] dark:text-amber-400 font-bold border-b-2 border-[#800000] dark:border-amber-400 pb-1'
                  : 'hover:text-[#800000] dark:hover:text-amber-300'
              }`}
            >
              Home
            </Link>
            {isOwner ? (
              <Link
                to="/how-it-works"
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  isActive('/how-it-works')
                    ? 'text-[#800000] dark:text-amber-400 font-bold border-b-2 border-[#800000] dark:border-amber-400 pb-1'
                    : 'hover:text-[#800000] dark:hover:text-amber-300'
                }`}
              >
                How Verification Works
              </Link>
            ) : (
              <Link
                to="/listings"
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  isActive('/listings')
                    ? 'text-[#800000] dark:text-amber-400 font-bold border-b-2 border-[#800000] dark:border-amber-400 pb-1'
                    : 'hover:text-[#800000] dark:hover:text-amber-300'
                }`}
              >
                Verified Listings
              </Link>
            )}
          </nav>

          {/* Zone 3: Theme Toggle + Desktop Account Actions + Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Theme Toggle Button */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setIsDark(prev => !prev)}
              className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer border border-zinc-200 dark:border-zinc-700"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-pressed={isDark}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isDark ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.16 }}
                    className="block"
                  >
                    <Sun className="w-4 h-4 text-amber-400" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.16 }}
                    className="block"
                  >
                    <Moon className="w-4 h-4 text-zinc-700" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Desktop & Tablet Actions */}
            {isLoggedIn ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/messages"
                  className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap rounded-lg border ${
                    isActive('/messages')
                      ? 'bg-[#800000] text-amber-300 border-[#800000]'
                      : 'bg-amber-50 dark:bg-zinc-800 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-zinc-700 hover:bg-amber-100 dark:hover:bg-zinc-700'
                  }`}
                  title="Messages & Viewings"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
                  <span className="hidden lg:inline">Messages</span>
                </Link>

                {isOwner ? (
                  <Link
                    to="/submit"
                    className="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-2 text-xs font-bold text-amber-300 bg-[#800000] hover:bg-[#660000] rounded-lg transition-colors whitespace-nowrap border border-amber-400/40 shadow-sm"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-amber-300" />
                    <span>Add Boarding House</span>
                  </Link>
                ) : !verifierToken ? (
                  <Link
                    to="/listings?favorites=true"
                    className="inline-flex items-center gap-1 px-2.5 lg:px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-zinc-800 hover:bg-rose-100 dark:hover:bg-zinc-700 rounded-lg transition-colors whitespace-nowrap border border-rose-200 dark:border-zinc-700"
                    title="Saved Favorites"
                  >
                    <Heart className="w-3.5 h-3.5 fill-rose-600 dark:fill-rose-400" />
                    <span className="hidden lg:inline">Favorites</span>
                  </Link>
                ) : null}

                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-2 text-xs font-bold text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg transition-colors whitespace-nowrap border border-zinc-200 dark:border-zinc-700"
                >
                  <User className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400 shrink-0" />
                  <span className="max-w-[95px] lg:max-w-[140px] truncate">{userName}</span>
                </Link>

                {verifierToken && (
                  <Link
                    to="/verifier/dashboard"
                    className="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-2 text-xs font-bold text-[#800000] dark:text-amber-400 bg-amber-50 dark:bg-zinc-800 border border-amber-300 dark:border-zinc-700 rounded-lg hover:bg-amber-100 dark:hover:bg-zinc-700 transition-colors whitespace-nowrap"
                  >
                    <UserCheck className="w-4 h-4 text-[#800000] dark:text-amber-400" />
                    <span>Dashboard</span>
                  </Link>
                )}

                {!hasPortalLogoutButton && (
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-zinc-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 border border-rose-200 dark:border-zinc-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    title="Log Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden lg:inline">Log Out</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-amber-300 bg-[#800000] hover:bg-[#660000] shadow-md rounded-lg transition-colors whitespace-nowrap border border-amber-400/40"
                >
                  <UserCheck className="w-4 h-4 text-amber-300" />
                  Account Login
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="md:hidden p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Slide-Down Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg"
          >
            <div className="px-4 py-4 space-y-2">
              <Link
                to="/"
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isActive('/')
                    ? 'bg-[#800000]/10 dark:bg-amber-400/10 text-[#800000] dark:text-amber-300 font-bold'
                    : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                Home
              </Link>

              {!isOwner && (
                <Link
                  to="/listings"
                  className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive('/listings')
                      ? 'bg-[#800000]/10 dark:bg-amber-400/10 text-[#800000] dark:text-amber-300 font-bold'
                      : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  Verified Listings
                </Link>
              )}

              <Link
                to="/how-it-works"
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isActive('/how-it-works')
                    ? 'bg-[#800000]/10 dark:bg-amber-400/10 text-[#800000] dark:text-amber-300 font-bold'
                    : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                How Verification Works
              </Link>

              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                {isLoggedIn ? (
                  <>
                    <Link
                      to="/messages"
                      className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-zinc-800 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-zinc-700"
                    >
                      <MessageSquare className="w-4 h-4 text-[#800000] dark:text-amber-400" />
                      Messages &amp; Viewings
                    </Link>

                    {isOwner ? (
                      <Link
                        to="/submit"
                        className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-amber-300 bg-[#800000] border border-amber-400/40"
                      >
                        <PlusCircle className="w-4 h-4 text-amber-300" />
                        Add Boarding House
                      </Link>
                    ) : !verifierToken ? (
                      <Link
                        to="/listings?favorites=true"
                        className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-zinc-800 border border-rose-200 dark:border-zinc-700"
                      >
                        <Heart className="w-4 h-4 fill-rose-600 dark:fill-rose-400" />
                        Saved Favorites
                      </Link>
                    ) : null}

                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
                    >
                      <User className="w-4 h-4 text-[#800000] dark:text-amber-400" />
                      Profile ({userName})
                    </Link>

                    {verifierToken && (
                      <Link
                        to="/verifier/dashboard"
                        className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#800000] dark:text-amber-400 bg-amber-50 dark:bg-zinc-800 border border-amber-300 dark:border-zinc-700"
                      >
                        <UserCheck className="w-4 h-4 text-[#800000] dark:text-amber-400" />
                        Verifier Dashboard
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-amber-300 bg-[#800000] hover:bg-[#660000] rounded-xl shadow border border-amber-400/40"
                  >
                    <UserCheck className="w-4 h-4 text-amber-300" />
                    Account Login
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
