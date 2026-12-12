import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { CalendarDays, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Listing } from '../types';

interface VerificationTrendChartProps {
  listings: Listing[];
}

interface DailyPoint {
  dateKey: string;
  label: string;
  pending: number;
  verified: number;
  rejected: number;
}

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const VerificationTrendChart: React.FC<VerificationTrendChartProps> = ({ listings }) => {
  const [chartMode, setChartMode] = useState<'daily' | 'cumulative'>('daily');
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('ssu-theme-change', syncTheme);
    window.addEventListener('storage', syncTheme);
    return () => {
      observer.disconnect();
      window.removeEventListener('ssu-theme-change', syncTheme);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);

  const { dailyData, cumulativeData, totals } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days: DailyPoint[] = [];
    const dayIndexMap = new Map<string, number>();

    for (let offset = 29; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const dateKey = toLocalDateKey(d);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dayIndexMap.set(dateKey, days.length);
      days.push({
        dateKey,
        label,
        pending: 0,
        verified: 0,
        rejected: 0
      });
    }

    let pendingTotal = 0;
    let verifiedTotal = 0;
    let rejectedTotal = 0;

    listings.forEach((listing) => {
      if (listing.status === 'AWAITING_VERIFICATION') {
        const dt = new Date(listing.submitted_at);
        const key = toLocalDateKey(dt);
        const idx = dayIndexMap.get(key);
        if (idx !== undefined) {
          days[idx].pending += 1;
          pendingTotal += 1;
        }
      } else if (listing.status === 'VERIFIED') {
        const dt = new Date(listing.verified_at || listing.updated_at || listing.submitted_at);
        const key = toLocalDateKey(dt);
        const idx = dayIndexMap.get(key);
        if (idx !== undefined) {
          days[idx].verified += 1;
          verifiedTotal += 1;
        }
      } else if (listing.status === 'REJECTED') {
        const dt = new Date(listing.updated_at || listing.submitted_at);
        const key = toLocalDateKey(dt);
        const idx = dayIndexMap.get(key);
        if (idx !== undefined) {
          days[idx].rejected += 1;
          rejectedTotal += 1;
        }
      }
    });

    let runPending = 0;
    let runVerified = 0;
    let runRejected = 0;

    const cumulative = days.map((pt) => {
      runPending += pt.pending;
      runVerified += pt.verified;
      runRejected += pt.rejected;
      return {
        ...pt,
        pending: runPending,
        verified: runVerified,
        rejected: runRejected
      };
    });

    return {
      dailyData: days,
      cumulativeData: cumulative,
      totals: {
        pending: pendingTotal,
        verified: verifiedTotal,
        rejected: rejectedTotal
      }
    };
  }, [listings]);

  const activeData = chartMode === 'daily' ? dailyData : cumulativeData;

  const gridStroke = isDark ? '#27272a' : '#f4f4f5';
  const axisStroke = isDark ? '#a1a1aa' : '#71717a';
  const tooltipStyle = {
    backgroundColor: isDark ? '#18181b' : '#ffffff',
    borderRadius: '12px',
    border: isDark ? '1px solid #3f3f46' : '1px solid #e4e4e7',
    color: isDark ? '#f4f4f5' : '#18181b',
    fontSize: '12px'
  };

  return (
    <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-5 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#800000] dark:text-amber-400" />
            Verification Activity (Last 30 Days)
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Daily count of pending, verified, and rejected boarding house listings over the past 30 days.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg flex items-center gap-1 border border-zinc-200 dark:border-zinc-700">
            <button
              type="button"
              onClick={() => setChartMode('daily')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                chartMode === 'daily'
                  ? 'bg-[#800000] text-amber-300 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              Daily Counts
            </button>
            <button
              type="button"
              onClick={() => setChartMode('cumulative')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                chartMode === 'cumulative'
                  ? 'bg-[#800000] text-amber-300 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              30-Day Cumulative
            </button>
          </div>
        </div>
      </div>

      {/* 30-Day Totals Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
          <span className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            Pending (30d)
          </span>
          <span className="text-lg font-extrabold text-amber-900 dark:text-amber-200 tabular-nums">{totals.pending}</span>
        </div>

        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
          <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Verified (30d)
          </span>
          <span className="text-lg font-extrabold text-emerald-900 dark:text-emerald-200 tabular-nums">{totals.verified}</span>
        </div>

        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60">
          <span className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            Rejected (30d)
          </span>
          <span className="text-lg font-extrabold text-rose-900 dark:text-rose-200 tabular-nums">{totals.rejected}</span>
        </div>
      </div>

      <div className="h-64 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'daily' ? (
            <BarChart data={activeData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="label" stroke={axisStroke} fontSize={11} interval={4} />
              <YAxis stroke={axisStroke} fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '11px', color: axisStroke }} />
              <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="verified" name="Verified" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="rejected" name="Rejected" fill="#e11d48" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={activeData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="label" stroke={axisStroke} fontSize={11} interval={4} />
              <YAxis stroke={axisStroke} fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '11px', color: axisStroke }} />
              <Area
                type="monotone"
                dataKey="pending"
                name="Pending"
                stroke="#f59e0b"
                fill="#f59e0b"
                fillOpacity={0.18}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="verified"
                name="Verified"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.18}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="rejected"
                name="Rejected"
                stroke="#e11d48"
                fill="#e11d48"
                fillOpacity={0.18}
                strokeWidth={2}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
