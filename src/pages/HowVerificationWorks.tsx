import React from 'react';
import { ShieldCheck, CheckCircle2, Clock, XCircle, BookmarkCheck, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

const STEPS = [
  {
    num: '01',
    title: 'Owner Submission',
    desc: 'Boarding house owners or agents submit their accommodation details, monthly rental rates, facilities, and contact info.'
  },
  {
    num: '02',
    title: 'Physical Inspection',
    desc: 'An authorized verifier from our campus team visits the location to complete our 3-point verification checklist (Price, Photos, Availability).'
  },
  {
    num: '03',
    title: 'Publish or Reject',
    desc: 'Approved listings go live instantly for students to browse. Rejected listings receive clear feedback for owner correction and resubmission.'
  }
];

export const HowVerificationWorks: React.FC = () => {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-10 sm:py-12 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center space-y-4 max-w-2xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-50 dark:bg-zinc-900 text-[#800000] dark:text-amber-300 text-xs font-bold border border-amber-300 dark:border-zinc-700">
            <ShieldCheck className="w-4 h-4 text-[#800000] dark:text-amber-400" />
            Technologia Team - SSU Bulan Campus
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
            How Boarding House Verification Works
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Our mission is to protect Sorsogon State University students from online scams, inaccurate pricing, and transportation waste by personally inspecting every listing before it appears publicly.
          </p>
        </motion.div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {STEPS.map((step, index) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.08 }}
              whileHover={{ y: -3 }}
              className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-[#800000] text-amber-300 font-bold flex items-center justify-center border border-amber-400/40 shadow-xs">
                {step.num}
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">{step.title}</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Status Definitions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4 }}
          className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors"
        >
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Understanding Listing Statuses</h2>

          <div className="space-y-3.5 sm:space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-100 dark:border-zinc-700/80">
              <div className="mt-0.5 shrink-0"><Clock className="w-5 h-5 text-amber-500" /></div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">AWAITING_VERIFICATION</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                  The listing has been submitted by the owner but has not yet been reviewed or visited by an authorized team verifier. Hidden from public student feed.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-100 dark:border-zinc-700/80">
              <div className="mt-0.5 shrink-0"><CheckCircle2 className="w-5 h-5 text-amber-600 dark:text-amber-400" /></div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">VERIFIED</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                  The listing has successfully passed physical inspection and checklist verification. Fully visible to all SSU students with accurate student pricing.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-100 dark:border-zinc-700/80">
              <div className="mt-0.5 shrink-0"><XCircle className="w-5 h-5 text-rose-500" /></div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">REJECTED</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                  The listing failed verification (e.g., incorrect pricing or safety concerns). Accompanied by a detailed rejection reason. Owners can correct and resubmit.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-100 dark:border-zinc-700/80">
              <div className="mt-0.5 shrink-0"><BookmarkCheck className="w-5 h-5 text-[#800000] dark:text-amber-400" /></div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">RESERVED &amp; TAKEN</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                  Indicates current room availability status. Reserved means a student has held the room; Taken means fully occupied for the semester.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-100 dark:border-zinc-700/80">
              <div className="mt-0.5 shrink-0"><AlertTriangle className="w-5 h-5 text-zinc-400" /></div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">EXPIRED</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                  Listings that have not received an availability update from the owner within 14 days are automatically marked expired pending re-verification.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="text-center">
          <Link
            to="/listings"
            className="inline-block px-8 py-3.5 bg-[#800000] text-amber-300 font-bold text-xs rounded-xl hover:bg-[#660000] transition-all shadow-md border border-amber-400/30 active:scale-95"
          >
            Browse Verified Listings Now
          </Link>
        </div>

      </div>
    </div>
  );
};
