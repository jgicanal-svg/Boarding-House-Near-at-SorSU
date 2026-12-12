import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, XCircle, ArrowLeft, AlertCircle, MapPin, User, Phone, CheckSquare, Square } from 'lucide-react';
import { motion } from 'motion/react';
import { Listing } from '../types';
import { fetchListingById, reviewListing, updateListingStatus } from '../services/api';
import { AvailabilityBadge } from '../components/AvailabilityBadge';
import { VerifiedBySSUBadge } from '../components/VerifiedBySSUBadge';
import { useAuditLogger } from '../hooks/useAuditLogger';

export const ListingVerification: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { logAction } = useAuditLogger();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingStatusConfirm, setPendingStatusConfirm] = useState<string | null>(null);

  const [priceChecked, setPriceChecked] = useState(true);
  const [photosChecked, setPhotosChecked] = useState(true);
  const [availabilityChecked, setAvailabilityChecked] = useState(true);
  const [notes, setNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const verifierName = localStorage.getItem('ssu_verifier_name') || 'Authorized Verifier SSU Bulan';

  useEffect(() => {
    const token = localStorage.getItem('ssu_verifier_token');
    if (!token) {
      navigate('/verifier/login');
      return;
    }

    if (!id) return;
    fetchListingById(id)
      .then(data => {
        setListing(data);
        if (data.verification_checklist) {
          setPriceChecked(data.verification_checklist.price_checked);
          setPhotosChecked(data.verification_checklist.photos_checked);
          setAvailabilityChecked(data.verification_checklist.availability_checked);
          setNotes(data.verification_checklist.notes);
        }
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load listing');
        setLoading(false);
      });
  }, [id, navigate]);

  const handleApprove = async () => {
    if (!listing) return;
    setError(null);
    if (!priceChecked || !photosChecked || !availabilityChecked) {
      setError('All 3 checklist inspection items (Price, Photos, and Availability) must pass before awarding Verified by SSU status.');
      return;
    }
    setSubmitting(true);
    try {
      await reviewListing(listing.id, {
        action: 'APPROVE',
        price_checked: priceChecked,
        photos_checked: photosChecked,
        availability_checked: availabilityChecked,
        notes,
        verifier_name: verifierName
      });
      await logAction({
        action: 'LISTING_APPROVED',
        entityType: 'listing',
        entityId: listing.id,
        details: { listing_name: listing.name, new_status: 'VERIFIED' },
        actorOverride: { name: verifierName, role: 'VERIFIER' }
      });
      setNotice('Listing approved and published successfully! Redirecting to dashboard...');
      setTimeout(() => navigate('/verifier/dashboard'), 900);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || 'Approval failed');
      } else {
        setError('Approval failed');
      }
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!listing) return;
    setError(null);
    if (!rejectionReason) {
      setError('Rejection reason is required when rejecting a listing.');
      return;
    }
    setSubmitting(true);
    try {
      await reviewListing(listing.id, {
        action: 'REJECT',
        price_checked: priceChecked,
        photos_checked: photosChecked,
        availability_checked: availabilityChecked,
        notes,
        rejection_reason: rejectionReason,
        verifier_name: verifierName
      });
      await logAction({
        action: 'LISTING_REJECTED',
        entityType: 'listing',
        entityId: listing.id,
        details: { listing_name: listing.name, new_status: 'REJECTED', reason: rejectionReason },
        actorOverride: { name: verifierName, role: 'VERIFIER' }
      });
      setNotice('Listing rejected with reason recorded. Redirecting to dashboard...');
      setTimeout(() => navigate('/verifier/dashboard'), 900);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || 'Rejection failed');
      } else {
        setError('Rejection failed');
      }
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!listing) return;
    setError(null);
    setPendingStatusConfirm(null);
    try {
      const previousStatus = listing.status;
      await updateListingStatus(listing.id, newStatus);
      await logAction({
        action: 'LISTING_STATUS_UPDATED',
        entityType: 'listing',
        entityId: listing.id,
        details: { listing_name: listing.name, previous_status: previousStatus, new_status: newStatus },
        actorOverride: { name: verifierName, role: 'VERIFIER' }
      });
      const updated = await fetchListingById(listing.id);
      setListing(updated);
      setNotice(`Listing status updated to ${newStatus}.`);
      setTimeout(() => setNotice(null), 3500);
    } catch {
      setError('Failed to update status.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-16 flex items-center justify-center transition-colors">
        <div className="animate-pulse text-zinc-500 dark:text-zinc-400 text-sm">Loading verification review...</div>
      </div>
    );
  }

  if (error && !listing) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-16 flex items-center justify-center p-4 transition-colors">
        <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-center space-y-4 max-w-md w-full">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Error Loading Listing</h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{error}</p>
          <Link to="/verifier/dashboard" className="inline-block px-4 py-2 bg-[#800000] text-amber-300 text-xs font-bold rounded-lg">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!listing) return null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-8 sm:py-10 transition-colors">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8"
      >
        <div>
          <Link to="/verifier/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
            <ArrowLeft className="w-4 h-4" />
            Back to Verifier Dashboard
          </Link>
        </div>

        {notice && (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 rounded-xl flex items-center gap-3 text-emerald-800 dark:text-emerald-300 text-xs">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold">{notice}</span>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 rounded-xl flex items-center gap-3 text-rose-700 dark:text-rose-300 text-xs">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">

          <div className="lg:col-span-2 space-y-6">

            <div className="bg-white dark:bg-zinc-900 p-5 sm:p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <AvailabilityBadge status={listing.status} />
                <span className="text-xl font-extrabold text-[#800000] dark:text-amber-400 tabular-nums">
                  ₱{listing.monthly_price.toLocaleString()} <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">/ mo</span>
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">{listing.name}</h1>

              <p className="text-xs text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5 font-medium">
                <MapPin className="w-4 h-4 text-[#800000] dark:text-amber-400 shrink-0" />
                {listing.address}
              </p>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Description</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-800/70 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
                  {listing.description || 'No description provided.'}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Facilities</h4>
                <div className="flex flex-wrap gap-1.5">
                  {listing.facilities.map((fac, idx) => (
                    <span key={idx} className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2.5 py-1 rounded-lg font-medium border border-zinc-200 dark:border-zinc-700">
                      {fac}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Photos</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {listing.photos.map((p, idx) => (
                    <div key={idx} className="aspect-[4/3] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800">
                      <img
                        src={p.startsWith('/src/assets/images/') ? p.replace('/src/assets/images/', '/assets/images/') : p}
                        alt=""
                        onError={(e) => {
                          const fallback = '/assets/images/student_room_interior_1793166105502.jpg';
                          if (!e.currentTarget.src.endsWith(fallback)) {
                            e.currentTarget.src = fallback;
                          }
                        }}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Owner Contact</h4>
                <div className="bg-zinc-50 dark:bg-zinc-800/70 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
                    <strong>{listing.owner.name}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
                    <span>{listing.owner.contact_information}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4 transition-colors">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Quick Status Management</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Update availability status for verified listings:</p>
              <div className="flex flex-wrap gap-2">
                {(['VERIFIED', 'RESERVED', 'TAKEN', 'EXPIRED'] as const).map((statusOption) => {
                  const isCurrent = listing.status === statusOption;
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      onClick={() => setPendingStatusConfirm(statusOption)}
                      className={`px-3 py-2 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                        isCurrent
                          ? statusOption === 'VERIFIED'
                            ? 'bg-[#800000] text-amber-300 border-[#800000]'
                            : statusOption === 'RESERVED'
                            ? 'bg-amber-600 text-white border-amber-600'
                            : statusOption === 'TAKEN'
                            ? 'bg-zinc-800 text-white border-zinc-800 dark:bg-zinc-700 dark:border-zinc-600'
                            : 'bg-zinc-600 text-white border-zinc-600'
                          : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {statusOption === 'VERIFIED' ? 'VERIFIED (Available)' : statusOption}
                    </button>
                  );
                })}
              </div>

              {pendingStatusConfirm && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-amber-900 dark:text-amber-200">
                    Confirm changing listing status to <strong>{pendingStatusConfirm}</strong>?
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(pendingStatusConfirm)}
                      className="px-3 py-1.5 rounded-lg bg-[#800000] text-amber-300 font-bold hover:bg-[#660000] cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingStatusConfirm(null)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold hover:bg-zinc-300 dark:hover:bg-zinc-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 lg:sticky lg:top-24 transition-colors">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#800000] dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  Verification Checklist
                </div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">Verifier Inspection</h3>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setPriceChecked(!priceChecked)}
                  className="w-full flex items-center gap-3 text-xs font-medium text-zinc-800 dark:text-zinc-200 text-left p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700/70 transition-colors cursor-pointer"
                >
                  {priceChecked ? <CheckSquare className="w-5 h-5 text-[#800000] dark:text-amber-400 shrink-0" /> : <Square className="w-5 h-5 text-zinc-400 shrink-0" />}
                  <span>Price Verified (Matches student budget &amp; local rates)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPhotosChecked(!photosChecked)}
                  className="w-full flex items-center gap-3 text-xs font-medium text-zinc-800 dark:text-zinc-200 text-left p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700/70 transition-colors cursor-pointer"
                >
                  {photosChecked ? <CheckSquare className="w-5 h-5 text-[#800000] dark:text-amber-400 shrink-0" /> : <Square className="w-5 h-5 text-zinc-400 shrink-0" />}
                  <span>Photos Inspected (Matches actual rooms on visit)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAvailabilityChecked(!availabilityChecked)}
                  className="w-full flex items-center gap-3 text-xs font-medium text-zinc-800 dark:text-zinc-200 text-left p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700/70 transition-colors cursor-pointer"
                >
                  {availabilityChecked ? <CheckSquare className="w-5 h-5 text-[#800000] dark:text-amber-400 shrink-0" /> : <Square className="w-5 h-5 text-zinc-400 shrink-0" />}
                  <span>Availability Confirmed (Beds/rooms currently open)</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Inspection Notes (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Enter inspection observations..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
                ></textarea>
              </div>

              <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span>Badge Award Preview:</span>
                  <VerifiedBySSUBadge
                    status={priceChecked && photosChecked && availabilityChecked ? 'VERIFIED' : 'AWAITING_VERIFICATION'}
                    checklist={{
                      price_checked: priceChecked,
                      photos_checked: photosChecked,
                      availability_checked: availabilityChecked,
                      notes,
                      verifier_name: verifierName,
                      created_at: new Date().toISOString()
                    }}
                    variant="badge"
                  />
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleApprove}
                  className="w-full py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 border border-amber-400/40 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-amber-300" />
                  Approve &amp; Publish Listing
                </button>

                {!showRejectBox ? (
                  <button
                    type="button"
                    onClick={() => setShowRejectBox(true)}
                    className="w-full py-3 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-400 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 border border-rose-200 dark:border-rose-900/60 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject Listing...
                  </button>
                ) : (
                  <div className="space-y-3 p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
                    <label className="text-xs font-bold text-rose-900 dark:text-rose-300 block">Rejection Reason Required *</label>
                    <textarea
                      rows={3}
                      placeholder="Specify why this listing is being rejected..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="w-full p-3 bg-white dark:bg-zinc-900 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-rose-500"
                    ></textarea>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleReject}
                        className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        Confirm Rejection
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowRejectBox(false)}
                        className="px-3 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-medium rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
};
