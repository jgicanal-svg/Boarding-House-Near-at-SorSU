import React from 'react';
import { CheckCircle2, Clock, Ban } from 'lucide-react';
import { ListingStatus } from '../types';

interface AvailabilityBadgeProps {
  status: ListingStatus;
}

export const AvailabilityBadge: React.FC<AvailabilityBadgeProps> = ({ status }) => {
  switch (status) {
    case 'VERIFIED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-amber-100 dark:bg-amber-900/40 text-[#800000] dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 shadow-sm">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
          Available
        </span>
      );
    case 'RESERVED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-[#800000]/10 dark:bg-rose-950/60 text-[#800000] dark:text-amber-300 border border-[#800000]/30 dark:border-rose-800/60 shadow-sm">
          <Clock className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
          Reserved
        </span>
      );
    case 'TAKEN':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 shadow-sm">
          <Ban className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-400" />
          Taken / Occupied
        </span>
      );
    case 'AWAITING_VERIFICATION':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
          Pending
        </span>
      );
    case 'REJECTED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60">
          Rejected
        </span>
      );
    case 'EXPIRED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
          Expired
        </span>
      );
    default:
      return null;
  }
};
