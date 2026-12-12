import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { LoginRequiredModal } from './LoginRequiredModal';
import { useAuth } from '../hooks/useAuth';

export const OwnerBanner: React.FC = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const isAuthenticated = Boolean(
    user ||
    token ||
    localStorage.getItem('ssu_student_token') ||
    localStorage.getItem('ssu_owner_token') ||
    localStorage.getItem('ssu_verifier_token')
  );

  const handleAddBoardingHouseClick = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    navigate('/submit');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className="py-12 sm:py-16 bg-[#4d0000] dark:bg-zinc-900 text-white border-t-4 border-amber-400 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          Partner with SSU Bulan Housing Directory
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
          Are You a Boarding House Owner in Bulan?
        </h2>
        <p className="text-sm sm:text-base text-zinc-200 dark:text-zinc-300 max-w-2xl mx-auto leading-relaxed">
          List your property to reach hundreds of Sorsogon State University Bulan Campus students looking for verified accommodations. Increase your occupancy with trusted physical verification.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={handleAddBoardingHouseClick}
            className="inline-flex items-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 bg-amber-400 hover:bg-amber-300 text-[#800000] font-extrabold text-sm rounded-xl shadow-xl transition-all border border-amber-500 active:scale-95 cursor-pointer"
          >
            Add Boarding House Now
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        actionType="submit"
      />
    </motion.section>
  );
};
