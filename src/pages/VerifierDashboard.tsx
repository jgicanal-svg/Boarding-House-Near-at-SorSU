import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Clock, CheckCircle2, XCircle, BookmarkCheck, AlertCircle, Eye, LogOut, RefreshCw, TrendingUp, Users, Home, BarChart2, Trash2, Activity } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { motion } from 'motion/react';
import { Listing, VerifierStats, ListingReport } from '../types';
import { fetchVerifierStats, fetchListings } from '../services/api';
import { AvailabilityBadge } from '../components/AvailabilityBadge';
import { VerificationTrendChart } from '../components/VerificationTrendChart';
import { useAuth } from '../hooks/useAuth';
import { useAuditLogger } from '../hooks/useAuditLogger';

export const VerifierDashboard: React.FC = () => {
  const [stats, setStats] = useState<VerifierStats | null>(null);
  const [pendingListings, setPendingListings] = useState<Listing[]>([]);
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [reports, setReports] = useState<ListingReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'all' | 'analytics' | 'reports' | 'audit'>('analytics');
  const [auditRoleFilter, setAuditRoleFilter] = useState<string>('ALL');
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { logs: auditLogs, loading: auditLoading, refreshLogs } = useAuditLogger();

  const verifierName = localStorage.getItem('ssu_verifier_name') || 'Verifier';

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

  useEffect(() => {
    const token = localStorage.getItem('ssu_verifier_token');
    if (!token) {
      navigate('/verifier/login');
      return;
    }

    loadDashboardData();
  }, [navigate]);

  const loadDashboardData = () => {
    setLoading(true);
    const storedReports = JSON.parse(localStorage.getItem('ssu_listing_reports') || '[]');
    setReports(storedReports);
    refreshLogs({ limit: 100 });

    Promise.all([
      fetchVerifierStats(),
      fetchListings({ status: 'AWAITING_VERIFICATION' })
    ])
      .then(([statsData, pendingData]) => {
        setStats(statsData);
        setPendingListings(pendingData);
        fetchListings({ status: 'VERIFIED' }).then(verified => {
          fetchListings({ status: 'REJECTED' }).then(rejected => {
            fetchListings({ status: 'RESERVED' }).then(reserved => {
              fetchListings({ status: 'TAKEN' }).then(taken => {
                setAllListings([...pendingData, ...verified, ...rejected, ...reserved, ...taken]);
                setLoading(false);
              });
            });
          });
        });
      })
      .catch(() => setLoading(false));
  };

  const handleDeleteReport = (reportId: string) => {
    const updated = reports.filter(r => r.id !== reportId);
    setReports(updated);
    localStorage.setItem('ssu_listing_reports', JSON.stringify(updated));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-16 flex items-center justify-center transition-colors">
        <div className="animate-pulse text-zinc-500 dark:text-zinc-400 text-sm">Loading verifier dashboard & analytics...</div>
      </div>
    );
  }

  // Recharts Data Sets
  const registrationTrendsData = [
    { month: 'May', students: 120, owners: 12 },
    { month: 'Jun', students: 240, owners: 18 },
    { month: 'Jul', students: 480, owners: 24 },
    { month: 'Aug', students: 620, owners: 30 },
    { month: 'Sep', students: 850, owners: 38 },
    { month: 'Oct', students: 1120, owners: 45 },
  ];

  const listingStatusChartData = stats ? [
    { name: 'Pending', count: stats.pending, fill: '#f59e0b' },
    { name: 'Verified', count: stats.verified, fill: '#10b981' },
    { name: 'Reserved', count: stats.reserved, fill: isDark ? '#fbbf24' : '#800000' },
    { name: 'Taken', count: stats.taken, fill: isDark ? '#a1a1aa' : '#71717a' },
    { name: 'Rejected', count: stats.rejected, fill: '#e11d48' },
  ] : [];

  const userGrowthData = [
    { month: 'May', totalUsers: 132 },
    { month: 'Jun', totalUsers: 258 },
    { month: 'Jul', totalUsers: 504 },
    { month: 'Aug', totalUsers: 650 },
    { month: 'Sep', totalUsers: 888 },
    { month: 'Oct', totalUsers: 1165 },
  ];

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
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-8 sm:py-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/aistudio/image_681a705d.png"
              alt="Sorsogon State University Logo"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-contain bg-white p-0.5 shadow-md border border-amber-400/60 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold text-zinc-900 dark:text-zinc-100">Admin &amp; Verifier Dashboard</h1>
                <span className="text-[11px] bg-amber-100 dark:bg-amber-900/40 text-[#800000] dark:text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-300 dark:border-amber-700/60">
                  SSU Bulan Campus
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                Welcome back, <strong className="text-zinc-800 dark:text-zinc-200">{verifierName}</strong> — Oversight &amp; Analytics Portal
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={loadDashboardData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Data
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900/60 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out
            </button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
            <div className="bg-white dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-1 transition-colors">
              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Pending
              </span>
              <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">{stats.pending}</div>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Needs review</p>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-1 transition-colors">
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
              </span>
              <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">{stats.verified}</div>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Active public</p>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-1 transition-colors">
              <span className="text-[11px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1">
                <XCircle className="w-3.5 h-3.5" /> Rejected
              </span>
              <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">{stats.rejected}</div>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Needs correction</p>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-1 transition-colors">
              <span className="text-[11px] font-bold text-[#800000] dark:text-amber-300 uppercase tracking-wider flex items-center gap-1">
                <BookmarkCheck className="w-3.5 h-3.5" /> Reserved
              </span>
              <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">{stats.reserved}</div>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Held by student</p>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-1 transition-colors">
              <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Taken
              </span>
              <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">{stats.taken}</div>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Fully occupied</p>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-1 transition-colors">
              <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Inquiries
              </span>
              <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">{stats.total_inquiries}</div>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Student inquiries</p>
            </div>
          </div>
        )}

        {/* Tab Selection (horizontally scrollable on mobile/tablet) */}
        <div className="flex items-center justify-between gap-4 bg-white dark:bg-zinc-900 px-4 sm:px-6 py-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 w-full lg:w-auto">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-[#800000] text-amber-300 shadow-sm border border-amber-400/30'
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              Admin Analytics &amp; Visualizations
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'pending'
                  ? 'bg-[#800000] text-amber-300 shadow-sm border border-amber-400/30'
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Clock className="w-4 h-4" />
              Pending Submissions ({pendingListings.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#800000] text-amber-300 shadow-sm border border-amber-400/30'
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Home className="w-4 h-4" />
              All Listings ({allListings.length})
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'reports'
                  ? 'bg-[#800000] text-amber-300 shadow-sm border border-amber-400/30'
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <AlertCircle className="w-4 h-4" />
              Student Reports ({reports.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('audit');
                refreshLogs({ limit: 100 });
              }}
              className={`px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'audit'
                  ? 'bg-[#800000] text-amber-300 shadow-sm border border-amber-400/30'
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Activity className="w-4 h-4" />
              Audit Logs ({auditLogs.length})
            </button>
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 hidden xl:inline shrink-0">SSU Bulan Campus Administration</span>
        </div>

        {/* Student Reports Tab Content */}
        {activeTab === 'reports' && (
          <motion.div
            key="tab-reports"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden transition-colors"
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Student Flagged Listing Reports</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 hidden sm:inline">SSU Bulan Campus Administration</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/70 text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                    <th className="py-3 px-6">Listing Name</th>
                    <th className="py-3 px-6">Reason</th>
                    <th className="py-3 px-6">Details / Notes</th>
                    <th className="py-3 px-6">Reported By</th>
                    <th className="py-3 px-6">Date</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
                  {reports.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-zinc-500 dark:text-zinc-400">
                        No listing reports submitted by students.
                      </td>
                    </tr>
                  ) : (
                    reports.map(rep => (
                      <tr key={rep.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/50 transition-colors">
                        <td className="py-4 px-6 font-semibold text-zinc-900 dark:text-zinc-100">
                          <Link to={`/listings/${rep.listing_id}`} className="text-[#800000] dark:text-amber-400 hover:underline">
                            {rep.listing_name}
                          </Link>
                        </td>
                        <td className="py-4 px-6 font-bold text-rose-700 dark:text-rose-400">
                          {rep.reason}
                        </td>
                        <td className="py-4 px-6 text-zinc-700 dark:text-zinc-300 max-w-xs">
                          <p className="truncate">{rep.details}</p>
                        </td>
                        <td className="py-4 px-6 text-zinc-500 dark:text-zinc-400">
                          {rep.student_email}
                        </td>
                        <td className="py-4 px-6 text-zinc-400 dark:text-zinc-500 whitespace-nowrap">
                          {new Date(rep.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 text-right flex items-center justify-end gap-2">
                          <Link
                            to={`/listings/${rep.listing_id}`}
                            className="px-3 py-1.5 bg-amber-50 dark:bg-amber-900/40 text-[#800000] dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 font-bold rounded-lg transition-colors border border-amber-300 dark:border-amber-700/60"
                          >
                            View
                          </Link>
                          <button
                            onClick={() => handleDeleteReport(rep.id)}
                            className="p-1.5 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-400 rounded-lg transition-colors cursor-pointer"
                            title="Dismiss / Remove Report"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Recharts Analytics Tab Content */}
        {activeTab === 'analytics' && (
          <motion.div
            key="tab-analytics"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-6 sm:space-y-8"
          >
            <VerificationTrendChart listings={allListings} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">

              {/* Registration Trends Line Chart */}
              <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#800000] dark:text-amber-400" />
                    Registration Trends (Students vs Owners)
                  </h3>
                  <span className="text-[11px] text-zinc-400 shrink-0">Past 6 Months</span>
                </div>
                <div className="h-64 sm:h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={registrationTrendsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                      <XAxis dataKey="month" stroke={axisStroke} fontSize={11} />
                      <YAxis stroke={axisStroke} fontSize={11} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '11px', color: axisStroke }} />
                      <Line type="monotone" dataKey="students" name="Student Seekers" stroke={isDark ? '#60a5fa' : '#2563eb'} strokeWidth={2.5} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="owners" name="Boarding House Owners" stroke={isDark ? '#fbbf24' : '#800000'} strokeWidth={2.5} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Total Active Listings vs Status Bar Chart */}
              <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <Home className="w-4 h-4 text-[#800000] dark:text-amber-400" />
                    Total Active Listings by Status
                  </h3>
                  <span className="text-[11px] text-zinc-400 shrink-0">Current Overview</span>
                </div>
                <div className="h-64 sm:h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={listingStatusChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                      <XAxis dataKey="name" stroke={axisStroke} fontSize={11} />
                      <YAxis stroke={axisStroke} fontSize={11} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="count" name="Listings Count" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* User Growth Area Chart */}
            <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4 transition-colors">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#800000] dark:text-amber-400" />
                  Cumulative User Growth Over Time
                </h3>
                <span className="text-[11px] text-zinc-400 shrink-0">Total Registered Campus Users</span>
              </div>
              <div className="h-64 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={userGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="month" stroke={axisStroke} fontSize={11} />
                    <YAxis stroke={axisStroke} fontSize={11} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="totalUsers"
                      name="Total Campus Users"
                      stroke={isDark ? '#fbbf24' : '#800000'}
                      fill={isDark ? '#fbbf24' : '#800000'}
                      fillOpacity={0.18}
                      strokeWidth={2.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </motion.div>
        )}

        {/* System Integrity Audit Logs Tab Content */}
        {activeTab === 'audit' && (
          <motion.div
            key="tab-audit"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#800000] dark:text-amber-400" />
                  System Integrity &amp; Activity Audit Logs
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Tracks listing submissions, verification reviews, profile updates, and password recovery actions.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['ALL', 'VERIFIER', 'OWNER', 'STUDENT'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAuditRoleFilter(r)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                      auditRoleFilter === r
                        ? 'bg-[#800000] text-amber-300'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/70 text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                    <th className="py-3 px-6">Timestamp</th>
                    <th className="py-3 px-6">Actor</th>
                    <th className="py-3 px-6">Role</th>
                    <th className="py-3 px-6">Action</th>
                    <th className="py-3 px-6">Target</th>
                    <th className="py-3 px-6">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
                  {auditLoading ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-zinc-500 dark:text-zinc-400">
                        Loading audit logs...
                      </td>
                    </tr>
                  ) : auditLogs.filter((l) => auditRoleFilter === 'ALL' || l.actor_role === auditRoleFilter).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-zinc-500 dark:text-zinc-400">
                        No audit log events recorded for this filter.
                      </td>
                    </tr>
                  ) : (
                    auditLogs
                      .filter((l) => auditRoleFilter === 'ALL' || l.actor_role === auditRoleFilter)
                      .map((entry) => (
                        <tr key={entry.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/50 transition-colors">
                          <td className="py-3.5 px-6 text-zinc-500 dark:text-zinc-400 whitespace-nowrap tabular-nums">
                            {new Date(entry.created_at).toLocaleString()}
                          </td>
                          <td className="py-3.5 px-6">
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100">{entry.actor_name}</div>
                            <div className="text-[11px] text-zinc-400">{entry.actor_email}</div>
                            {entry.user_id && entry.user_id !== entry.actor_email && (
                              <div className="text-[10px] font-mono text-zinc-400 truncate max-w-[160px]">
                                ID: {entry.user_id}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-6">
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                              {entry.actor_role}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 font-bold text-[#800000] dark:text-amber-400 whitespace-nowrap">
                            {entry.action}
                          </td>
                          <td className="py-3.5 px-6 text-zinc-700 dark:text-zinc-300">
                            <span className="font-medium">{entry.entity_type}</span>
                            {entry.entity_id ? (
                              <span className="text-[11px] text-zinc-400 block truncate max-w-[140px]">
                                {entry.entity_id}
                              </span>
                            ) : null}
                          </td>
                          <td className="py-3.5 px-6 text-zinc-600 dark:text-zinc-400 max-w-xs">
                            <span className="text-[11px] break-words">
                              {entry.details && Object.keys(entry.details).length > 0
                                ? Object.entries(entry.details)
                                    .map(([k, v]) => `${k}: ${String(v)}`)
                                    .join(' • ')
                                : '—'}
                            </span>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Listings Table Tab Content */}
        {(activeTab === 'pending' || activeTab === 'all') && (
          <motion.div
            key={`tab-${activeTab}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden transition-colors"
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                {activeTab === 'pending' ? 'Pending Submissions Awaiting Verification' : 'All Registered Boarding House Listings'}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 hidden sm:inline">SSU Bulan Campus Housing</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/70 text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                    <th className="py-3 px-6">Boarding House</th>
                    <th className="py-3 px-6">Owner / Contact</th>
                    <th className="py-3 px-6">Monthly Price</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6">Submitted</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
                  {(activeTab === 'pending' ? pendingListings : allListings).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-zinc-500 dark:text-zinc-400">
                        No listings found in this view.
                      </td>
                    </tr>
                  ) : (
                    (activeTab === 'pending' ? pendingListings : allListings).map(listing => (
                      <tr key={listing.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/50 transition-colors">
                        <td className="py-4 px-6 font-semibold text-zinc-900 dark:text-zinc-100">
                          <div className="truncate max-w-xs">{listing.name}</div>
                          <span className="text-[11px] font-normal text-zinc-500 dark:text-zinc-400 truncate block max-w-xs">{listing.address}</span>
                        </td>
                        <td className="py-4 px-6 text-zinc-600 dark:text-zinc-300">
                          <div>{listing.owner.name}</div>
                          <span className="text-[11px] text-zinc-400 dark:text-zinc-500">{listing.owner.contact_information}</span>
                        </td>
                        <td className="py-4 px-6 font-bold text-[#800000] dark:text-amber-400 tabular-nums whitespace-nowrap">
                          ₱{listing.monthly_price.toLocaleString()}
                        </td>
                        <td className="py-4 px-6">
                          <AvailabilityBadge status={listing.status} />
                        </td>
                        <td className="py-4 px-6 text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                          {new Date(listing.submitted_at).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Link
                            to={`/verifier/listings/${listing.id}/verify`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/40 text-[#800000] dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 font-bold rounded-lg transition-colors border border-amber-300 dark:border-amber-700/60 whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
                            Review &amp; Verify
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
};
