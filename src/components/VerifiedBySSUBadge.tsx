import React from 'react';
import { ShieldCheck, Clock, XCircle, AlertTriangle, BadgeCheck, CheckCircle2 } from 'lucide-react';
import { ListingStatus, VerificationChecklist } from '../types';

interface VerifiedBySSUBadgeProps {
  status: ListingStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  checklist?: VerificationChecklist;
  variant?: 'badge' | 'card';
  showOnlyWhenVerified?: boolean;
}

export function hasPassedChecklistInspection(
  status: ListingStatus,
  checklist?: VerificationChecklist
): boolean {
  const isApprovedStatus = status === 'VERIFIED' || status === 'RESERVED' || status === 'TAKEN';
  if (!isApprovedStatus) return false;
  if (!checklist) return true;
  return Boolean(
    checklist.price_checked &&
    checklist.photos_checked &&
    checklist.availability_checked
  );
}

export const VerifiedBySSUBadge: React.FC<VerifiedBySSUBadgeProps> = ({
  status,
  verifiedBy,
  verifiedAt,
  checklist,
  variant = 'badge',
  showOnlyWhenVerified = false
}) => {
  const isVerifiedBySSU = hasPassedChecklistInspection(status, checklist);
  const formattedDate = verifiedAt ? new Date(verifiedAt).toLocaleDateString() : null;

  if (showOnlyWhenVerified && !isVerifiedBySSU) {
    return null;
  }

  if (variant === 'card') {
    if (isVerifiedBySSU) {
      return (
        <div className="flex flex-col gap-3 p-4 rounded-xl bg-gradient-to-r from-[#800000]/5 via-amber-50/80 to-emerald-50/80 dark:from-[#800000]/20 dark:via-zinc-900 dark:to-emerald-950/30 border border-amber-300/80 dark:border-emerald-800/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#800000] text-amber-300 flex items-center justify-center shadow-sm shrink-0 border border-amber-400/50">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#800000] dark:text-amber-300">
                    Verified by SSU
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                    <ShieldCheck className="w-3 h-3" />
                    Checklist Inspection Passed
                  </span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5">
                  {verifiedBy ? `Inspected by ${verifiedBy}` : 'Verified by SSU Bulan Campus Housing Team'}
                  {formattedDate ? ` • ${formattedDate}` : ''}
                </p>
              </div>
            </div>
            <img
              src="/assets/aistudio/image_681a705d.png"
              alt="SSU Bulan Official Seal"
              className="w-9 h-9 rounded-full object-contain bg-white p-0.5 border border-amber-400/60 shadow-xs self-start sm:self-center shrink-0"
            />
          </div>
          {checklist && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-200/70 dark:border-zinc-700/70 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Price Verified
              </span>
              <span aria-hidden="true" className="text-zinc-400">·</span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Photos Inspected
              </span>
              <span aria-hidden="true" className="text-zinc-400">·</span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Availability Confirmed
              </span>
            </div>
          )}
        </div>
      );
    }

    if (status === 'AWAITING_VERIFICATION') {
      return (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50/80 dark:bg-zinc-900 border border-amber-200 dark:border-zinc-700">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900 dark:text-amber-300 block">
              Pending SSU Verification
            </span>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
              This boarding house is queued for physical checklist inspection by the SSU Bulan Housing Team.
            </p>
          </div>
        </div>
      );
    }

    if (status === 'REJECTED') {
      return (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60">
          <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-800 dark:text-rose-300 block">
              Not Verified by SSU
            </span>
            <p className="text-xs text-rose-700 dark:text-rose-400 mt-0.5">
              This listing did not pass SSU Bulan Campus checklist inspection requirements.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700">
        <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 block">
            SSU Verification Pending / Expired
          </span>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Checklist re-inspection is required to grant or renew Verified by SSU status.
          </p>
        </div>
      </div>
    );
  }

  // Compact inline badge variant
  if (isVerifiedBySSU) {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gradient-to-r from-[#800000] to-[#991b1b] text-amber-300 text-[11px] font-extrabold border border-amber-400/70 shadow-sm"
        title={verifiedBy ? `Checklist passed — Verified by ${verifiedBy}${formattedDate ? ` on ${formattedDate}` : ''}` : 'Checklist inspection passed — Verified by SSU Bulan Campus'}
      >
        <BadgeCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        Verified by SSU
      </span>
    );
  }

  if (status === 'AWAITING_VERIFICATION') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-[11px] font-bold border border-amber-300 dark:border-amber-800">
        <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
        Pending SSU Verification
      </span>
    );
  }

  if (status === 'REJECTED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 text-[11px] font-bold border border-rose-300 dark:border-rose-800">
        <XCircle className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400" />
        Not Verified
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[11px] font-bold border border-zinc-300 dark:border-zinc-700">
      <AlertTriangle className="w-3.5 h-3.5" />
      Checklist Incomplete
    </span>
  );
};
