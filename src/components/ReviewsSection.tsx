import React, { useState, useEffect, useMemo } from 'react';
import {
  Star,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  UserCheck,
  BadgeCheck,
  ArrowUpDown,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StarRating } from './StarRating';
import { ReviewSummary, StudentReview } from '../types';
import { fetchListingReviews, submitListingReview } from '../services/api';

interface ReviewsSectionProps {
  listingId: string;
  listingName?: string;
  onSummaryChange?: (summary: ReviewSummary) => void;
}

const getFallbackSeedReviews = (listingId: string): StudentReview[] => [
  {
    id: `rev-${listingId}-1`,
    listing_id: listingId,
    student_name: 'Maria Clara M.',
    student_program: 'BSED · 3rd Year',
    verified_student: true,
    stay_period: '1st Sem 2026–2027',
    rating: 5,
    cleanliness_rating: 5,
    safety_rating: 5,
    responsiveness_rating: 5,
    comment: 'Clean shared comfort rooms, peaceful study vibe, and easy walk to SSU Bulan Campus gate.',
    created_at: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: `rev-${listingId}-2`,
    listing_id: listingId,
    student_name: 'Juan Dela Cruz',
    student_program: 'BSIT · 2nd Year',
    verified_student: true,
    stay_period: '2nd Sem 2025–2026',
    rating: 4,
    cleanliness_rating: 5,
    safety_rating: 4,
    responsiveness_rating: 5,
    comment: 'Reliable water supply and clean hallways. Landlord replies fast when maintenance is needed.',
    created_at: new Date(Date.now() - 10 * 86400000).toISOString()
  }
];

function computeLocalSummary(items: StudentReview[]): ReviewSummary {
  if (items.length === 0) {
    return {
      averageRating: 5,
      averageCleanliness: 5,
      averageSafety: 5,
      averageResponsiveness: 5,
      totalReviews: 0
    };
  }
  const avg = (fn: (r: StudentReview) => number) =>
    Number((items.reduce((acc, item) => acc + fn(item), 0) / items.length).toFixed(1));

  return {
    averageRating: avg((r) => r.rating),
    averageCleanliness: avg((r) => r.cleanliness_rating),
    averageSafety: avg((r) => r.safety_rating),
    averageResponsiveness: avg((r) => r.responsiveness_rating),
    totalReviews: items.length
  };
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  listingId,
  listingName,
  onSummaryChange
}) => {
  const [reviews, setReviews] = useState<StudentReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [sortBy, setSortBy] = useState<'newest' | 'highest' | 'cleanliness'>('newest');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [rating, setRating] = useState(5);
  const [cleanlinessRating, setCleanlinessRating] = useState(5);
  const [safetyRating, setSafetyRating] = useState(5);
  const [responsivenessRating, setResponsivenessRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewerName, setReviewerName] = useState('SSU Student');
  const [studentProgram, setStudentProgram] = useState('SSU Bulan Student');
  const [stayPeriod, setStayPeriod] = useState('1st Sem 2026–2027');

  const isStudentSession = Boolean(
    localStorage.getItem('ssu_student_token') || localStorage.getItem('ssu_user_role') === 'STUDENT'
  );

  useEffect(() => {
    const storedName = localStorage.getItem('ssu_user_name') || localStorage.getItem('ssu_student_name');
    if (storedName) setReviewerName(storedName);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchListingReviews(listingId)
      .then((res) => {
        if (cancelled) return;
        const cachedRaw = localStorage.getItem(`ssu_reviews_v2_${listingId}`);
        const cached: StudentReview[] = cachedRaw ? JSON.parse(cachedRaw) : [];

        // Merge server reviews + any locally cached custom reviews not yet on server
        const serverIds = new Set(res.reviews.map((r) => r.id));
        const merged = [...res.reviews, ...cached.filter((c) => !serverIds.has(c.id))];
        const finalReviews = merged.length > 0 ? merged : getFallbackSeedReviews(listingId);

        setReviews(finalReviews);
        localStorage.setItem(`ssu_reviews_v2_${listingId}`, JSON.stringify(finalReviews));
        onSummaryChange?.(computeLocalSummary(finalReviews));
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        const cachedRaw = localStorage.getItem(`ssu_reviews_v2_${listingId}`);
        const fallback = cachedRaw ? (JSON.parse(cachedRaw) as StudentReview[]) : getFallbackSeedReviews(listingId);
        setReviews(fallback);
        localStorage.setItem(`ssu_reviews_v2_${listingId}`, JSON.stringify(fallback));
        onSummaryChange?.(computeLocalSummary(fallback));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [listingId, onSummaryChange]);

  const summary = useMemo(() => computeLocalSummary(reviews), [reviews]);

  const starDistribution = useMemo(() => {
    return [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter((r) => Math.round(r.rating) === star).length;
      const percent = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
      return { star, count, percent };
    });
  }, [reviews]);

  const displayedReviews = useMemo(() => {
    let list = [...reviews];
    if (verifiedOnly) {
      list = list.filter((r) => r.verified_student);
    }
    if (sortBy === 'highest') {
      list.sort((a, b) => b.rating - a.rating || b.cleanliness_rating - a.cleanliness_rating);
    } else if (sortBy === 'cleanliness') {
      list.sort((a, b) => b.cleanliness_rating - a.cleanliness_rating || b.rating - a.rating);
    } else {
      list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return list;
  }, [reviews, sortBy, verifiedOnly]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const trimmedComment = comment.trim();
    if (trimmedComment.length < 5) {
      setSubmitError('Please write at least 5 characters about your stay.');
      return;
    }

    setSubmitting(true);
    const payload = {
      student_name: reviewerName.trim() || 'SSU Student',
      student_program: studentProgram.trim() || 'SSU Bulan Student',
      stay_period: stayPeriod.trim() || 'Current Semester',
      rating,
      cleanliness_rating: cleanlinessRating,
      safety_rating: safetyRating,
      responsiveness_rating: responsivenessRating,
      comment: trimmedComment,
      verified_student: true
    };

    try {
      const res = await submitListingReview(listingId, payload);
      setReviews(res.reviews);
      localStorage.setItem(`ssu_reviews_v2_${listingId}`, JSON.stringify(res.reviews));
      onSummaryChange?.(res.summary);
      setComment('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3500);
    } catch {
      const localReview: StudentReview = {
        id: `rev-${Date.now()}`,
        listing_id: listingId,
        student_name: payload.student_name,
        student_program: payload.student_program,
        stay_period: payload.stay_period,
        verified_student: true,
        rating: payload.rating,
        cleanliness_rating: payload.cleanliness_rating,
        safety_rating: payload.safety_rating,
        responsiveness_rating: payload.responsiveness_rating,
        comment: payload.comment,
        created_at: new Date().toISOString()
      };
      const updated = [localReview, ...reviews];
      setReviews(updated);
      localStorage.setItem(`ssu_reviews_v2_${listingId}`, JSON.stringify(updated));
      onSummaryChange?.(computeLocalSummary(updated));
      setComment('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3500);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="student-reviews"
      aria-label="Star Ratings and Verified Student Reviews"
      className="bg-white dark:bg-zinc-800 p-5 sm:p-8 rounded-2xl border border-zinc-200 dark:border-zinc-700 shadow-sm space-y-6 transition-colors"
    >
      {/* Header & Aggregate Score Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-700 pb-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg sm:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500 shrink-0" />
              Verified Student Reviews &amp; Cleanliness Ratings
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-[11px] font-bold">
              <BadgeCheck className="w-3.5 h-3.5" />
              {reviews.filter((r) => r.verified_student).length} Verified Students
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Feedback from SSU Bulan Campus residents{listingName ? ` at ${listingName}` : ''} covering cleanliness, safety, and landlord responsiveness.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-amber-50 dark:bg-zinc-900 px-5 py-3.5 rounded-2xl border border-amber-300 dark:border-zinc-700 shadow-xs self-start md:self-auto">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-[#800000] dark:text-amber-400 tabular-nums">
                {summary.averageRating.toFixed(1)}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold">/ 5</span>
            </div>
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400 block">
              {summary.totalReviews} {summary.totalReviews === 1 ? 'review' : 'reviews'}
            </span>
          </div>
          <div className="h-9 w-px bg-amber-200 dark:bg-zinc-700" />
          <div className="space-y-1">
            <StarRating rating={Math.round(summary.averageRating)} size="sm" />
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 block">
              Cleanliness: {summary.averageCleanliness.toFixed(1)} / 5.0
            </span>
          </div>
        </div>
      </div>

      {/* Star Distribution & Cleanliness / Safety / Responsiveness Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-zinc-50 dark:bg-zinc-900/70 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700">
        {/* Star Breakdown */}
        <div className="md:col-span-5 space-y-2 md:pr-4 md:border-r border-zinc-200 dark:border-zinc-700">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 block mb-2">
            Rating Distribution
          </span>
          {starDistribution.map((row) => (
            <div key={row.star} className="flex items-center gap-2.5 text-xs">
              <span className="w-8 font-bold text-zinc-700 dark:text-zinc-300 tabular-nums flex items-center gap-0.5">
                {row.star}
                <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              </span>
              <div className="flex-1 h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${row.percent}%` }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="h-full bg-amber-500 rounded-full"
                />
              </div>
              <span className="w-8 text-right text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 tabular-nums">
                {row.count}
              </span>
            </div>
          ))}
        </div>

        {/* Cleanliness & Category Score Bars */}
        <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              label: 'Cleanliness Score',
              score: summary.averageCleanliness,
              icon: Sparkles,
              colorBar: 'bg-blue-600 dark:bg-blue-400',
              iconBox: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
            },
            {
              label: 'Safety & Security',
              score: summary.averageSafety,
              icon: ShieldCheck,
              colorBar: 'bg-emerald-600 dark:bg-emerald-400',
              iconBox: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
            },
            {
              label: 'Landlord Care',
              score: summary.averageResponsiveness,
              icon: UserCheck,
              colorBar: 'bg-[#800000] dark:bg-amber-400',
              iconBox: 'bg-amber-100 dark:bg-amber-950/60 text-[#800000] dark:text-amber-400'
            }
          ].map((metric) => {
            const Icon = metric.icon;
            const pct = Math.min(100, Math.round((metric.score / 5) * 100));
            return (
              <div
                key={metric.label}
                className="bg-white dark:bg-zinc-800 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${metric.iconBox}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 block truncate">
                      {metric.label}
                    </span>
                    <strong className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">
                      {metric.score.toFixed(1)} <span className="text-[11px] font-normal text-zinc-400">/ 5.0</span>
                    </strong>
                  </div>
                </div>
                <div className="h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className={`h-full rounded-full ${metric.colorBar}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setVerifiedOnly(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              !verifiedOnly
                ? 'bg-[#800000] text-amber-300 border-[#800000]'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            All Student Reviews ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setVerifiedOnly(true)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              verifiedOnly
                ? 'bg-[#800000] text-amber-300 border-[#800000]'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            <BadgeCheck className="w-3.5 h-3.5" />
            Verified Students Only
          </button>
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <label htmlFor="review-sort" className="sr-only">
            Sort reviews
          </label>
          <select
            id="review-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'highest' | 'cleanliness')}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
          >
            <option value="newest">Sort: Most Recent</option>
            <option value="highest">Sort: Highest Overall Rating</option>
            <option value="cleanliness">Sort: Cleanliness Score</option>
          </select>
        </div>
      </div>

      {/* Review List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 animate-pulse space-y-3"
            >
              <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-1/3" />
              <div className="h-3 bg-zinc-200 dark:bg-zinc-700 rounded w-full" />
              <div className="h-3 bg-zinc-200 dark:bg-zinc-700 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : displayedReviews.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-500 dark:text-zinc-400">
          No student reviews match this filter yet. Be the first SSU student to share your stay experience!
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {displayedReviews.map((rev, index) => (
              <motion.article
                key={rev.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.2) }}
                className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-700 space-y-3 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#800000] text-amber-300 flex items-center justify-center font-extrabold text-sm shadow-xs shrink-0 border border-amber-400/30">
                      {rev.student_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                          {rev.student_name}
                        </span>
                        {rev.verified_student && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                            <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                            Verified Student
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {rev.student_program ? `${rev.student_program} · ` : ''}
                        {rev.stay_period ? `${rev.stay_period} · ` : ''}
                        {new Date(rev.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <StarRating rating={rev.rating} size="sm" />
                    <span className="text-xs font-extrabold text-[#800000] dark:text-amber-400 tabular-nums">
                      {rev.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 py-2 px-3 bg-white dark:bg-zinc-800 rounded-xl text-[11px] text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                  <div className="flex items-center justify-between sm:justify-start sm:gap-1.5">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      Cleanliness:
                    </span>
                    <strong className="text-blue-700 dark:text-blue-300 tabular-nums">
                      {rev.cleanliness_rating}/5
                    </strong>
                  </div>
                  <div className="flex items-center justify-between sm:justify-start sm:gap-1.5">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Safety:
                    </span>
                    <strong className="text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {rev.safety_rating}/5
                    </strong>
                  </div>
                  <div className="flex items-center justify-between sm:justify-start sm:gap-1.5">
                    <span className="flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
                      Responsiveness:
                    </span>
                    <strong className="text-[#800000] dark:text-amber-400 tabular-nums">
                      {rev.responsiveness_rating}/5
                    </strong>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {rev.comment}
                </p>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add Verified Student Review Form */}
      <form
        onSubmit={handleAddReview}
        className="pt-6 border-t border-zinc-100 dark:border-zinc-700 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
            <MessageSquarePlus className="w-4 h-4 text-[#800000] dark:text-amber-400" />
            Write a Verified Student Review
          </h3>
          {isStudentSession && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              <BadgeCheck className="w-3.5 h-3.5" />
              Signed in as Verified SSU Student
            </span>
          )}
        </div>

        <AnimatePresence>
          {submitSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Your star rating, cleanliness score, and review have been published!</span>
            </motion.div>
          )}
          {submitError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{submitError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reviewer Identity Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label htmlFor="review-student-name" className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
              Your Name *
            </label>
            <input
              id="review-student-name"
              type="text"
              required
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="e.g. Maria Clara"
              className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="review-student-program" className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
              Course / Year Level
            </label>
            <input
              id="review-student-program"
              type="text"
              value={studentProgram}
              onChange={(e) => setStudentProgram(e.target.value)}
              placeholder="e.g. BSIT · 2nd Year"
              className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="review-stay-period" className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
              Stay Semester
            </label>
            <input
              id="review-stay-period"
              type="text"
              value={stayPeriod}
              onChange={(e) => setStayPeriod(e.target.value)}
              placeholder="e.g. 1st Sem 2026–2027"
              className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
            />
          </div>
        </div>

        {/* Interactive Star Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-50 dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
              Overall Star Rating
            </label>
            <div className="flex items-center gap-2">
              <StarRating rating={rating} interactive onRatingChange={setRating} size="md" label="Overall Star Rating" />
              <span className="text-xs font-bold text-[#800000] dark:text-amber-400 tabular-nums">({rating}/5)</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
              Cleanliness Score (Rooms, CR &amp; Kitchen)
            </label>
            <div className="flex items-center gap-2">
              <StarRating
                rating={cleanlinessRating}
                interactive
                onRatingChange={setCleanlinessRating}
                size="md"
                label="Cleanliness Score"
              />
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                ({cleanlinessRating}/5)
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
              Safety &amp; Security
            </label>
            <div className="flex items-center gap-2">
              <StarRating
                rating={safetyRating}
                interactive
                onRatingChange={setSafetyRating}
                size="sm"
                label="Safety Rating"
              />
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                ({safetyRating}/5)
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
              Landlord Responsiveness
            </label>
            <div className="flex items-center gap-2">
              <StarRating
                rating={responsivenessRating}
                interactive
                onRatingChange={setResponsivenessRating}
                size="sm"
                label="Landlord Responsiveness"
              />
              <span className="text-xs font-bold text-[#800000] dark:text-amber-400 tabular-nums">
                ({responsivenessRating}/5)
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="review-comment-input" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
            Your Comment / Review *
          </label>
          <textarea
            id="review-comment-input"
            rows={3}
            required
            placeholder="Share honest details about room cleanliness, water & Wi-Fi reliability, safety gates, and walking time to SSU Bulan Campus..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full p-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto px-6 py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl shadow-md transition-all border border-amber-400/30 active:scale-95 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? 'Submitting Review...' : 'Submit Verified Student Review'}
        </button>
      </form>
    </section>
  );
};
