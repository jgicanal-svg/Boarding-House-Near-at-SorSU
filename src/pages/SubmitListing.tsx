import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, PlusCircle, CheckCircle2, ArrowLeft, AlertCircle, LogOut, Lock, LogIn, UserPlus } from 'lucide-react';
import { motion } from 'motion/react';
import { submitListing } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useAuditLogger } from '../hooks/useAuditLogger';
import { LocationPickerMap } from '../components/LocationPickerMap';
import { LoginRequiredModal } from '../components/LoginRequiredModal';
import { resolveBulanZoneFromAddress, ensureInlandBulanCoordinate } from '../utils/bulanLocations';

export const SubmitListing: React.FC = () => {
  const navigate = useNavigate();
  const { user, token, role, logout } = useAuth();
  const { logAction } = useAuditLogger();
  const isLoggedIn = Boolean(
    user ||
    token ||
    role ||
    localStorage.getItem('ssu_owner_token') ||
    localStorage.getItem('ssu_student_token') ||
    localStorage.getItem('ssu_verifier_token') ||
    localStorage.getItem('ssu_user_role')
  );
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
    } else {
      setShowLoginModal(false);
    }
  }, [isLoggedIn]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [ownerName, setOwnerName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [monthlyPrice, setMonthlyPrice] = useState('');
  const [address, setAddress] = useState('Zone 8, Bulan, 4706 Sorsogon');
  const [latitude, setLatitude] = useState(12.66578);
  const [longitude, setLongitude] = useState(123.88175);
  const [hasCustomPin, setHasCustomPin] = useState(false);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>(['Wi-Fi', 'Water Included']);
  const [photoUrl, setPhotoUrl] = useState('');

  const allFacilities = [
    'Wi-Fi', 'Water Included', 'Kitchen Access', 'Study Area',
    'Aircon', 'Private Bathroom', 'Laundry Area', 'CCTV Security', 'Parking', 'Bicycle Parking'
  ];

  const handleFacilityToggle = (fac: string) => {
    if (selectedFacilities.includes(fac)) {
      setSelectedFacilities(selectedFacilities.filter(f => f !== fac));
    } else {
      setSelectedFacilities([...selectedFacilities, fac]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }

    if (!ownerName || !contactInfo || !name || !monthlyPrice || !address) {
      setError('Please fill in all required owner and listing details.');
      return;
    }

    setSubmitting(true);
    try {
      const safeCoords = ensureInlandBulanCoordinate(latitude, longitude, address);
      const created = await submitListing({
        owner_name: ownerName,
        contact_information: contactInfo,
        name,
        description,
        monthly_price: Number(monthlyPrice),
        address,
        latitude: safeCoords.lat,
        longitude: safeCoords.lng,
        facilities: selectedFacilities,
        photos: photoUrl ? [photoUrl, '/src/assets/images/student_room_interior_1793166105502.jpg'] : ['/src/assets/images/student_room_interior_1793166105502.jpg']
      });
      await logAction({
        action: 'LISTING_CREATED',
        entityType: 'listing',
        entityId: created.id,
        details: {
          listing_name: created.name,
          monthly_price: created.monthly_price,
          address: created.address
        },
        actorOverride: {
          name: ownerName,
          email: created.owner?.email,
          role: 'OWNER'
        }
      });
      setSuccess(true);
      setSubmitting(false);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || 'Failed to submit listing');
      } else {
        setError('Failed to submit listing');
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-8 sm:py-12 transition-colors">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8"
      >
        
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          {isLoggedIn && (
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-zinc-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 border border-rose-200 dark:border-zinc-700 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm p-5 sm:p-8 space-y-6 sm:space-y-8">
          
          <div className="space-y-2 border-b border-zinc-100 dark:border-zinc-700 pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-50 dark:bg-zinc-900 text-[#800000] dark:text-amber-300 text-xs font-bold border border-amber-300 dark:border-zinc-700">
              <ShieldCheck className="w-4 h-4 text-[#800000] dark:text-amber-400" />
              SSU Bulan Campus Verifier Submission
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">Submit Boarding House Listing</h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              New submissions are assigned <strong className="text-zinc-900 dark:text-zinc-100">AWAITING_VERIFICATION</strong> status and remain hidden from public feed until personally verified by our campus team.
            </p>
          </div>

          {!isLoggedIn ? (
            <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 rounded-2xl text-center space-y-5">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-[#800000] dark:text-amber-400 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h2 className="text-lg sm:text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  Sign In Required to Submit a Boarding House
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Please log in first to verify your account before submitting a boarding house listing for SSU Bulan inspection.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <Link
                  to="/owner/login?redirect=%2Fsubmit"
                  className="w-full sm:w-auto px-6 py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl shadow-sm transition-colors inline-flex items-center justify-center gap-2 border border-amber-400/30 whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  Sign In as Owner
                </Link>
                <Link
                  to="/owner/login?mode=register&redirect=%2Fsubmit"
                  className="w-full sm:w-auto px-6 py-3 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-semibold text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  Create Owner Account
                </Link>
              </div>
            </div>
          ) : success ? (
            <div className="bg-amber-50 dark:bg-zinc-900 border border-amber-300 dark:border-zinc-700 p-8 rounded-2xl text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#800000] dark:text-amber-400 mx-auto" />
              <h3 className="text-lg font-bold text-amber-950 dark:text-amber-300">Listing Submitted Successfully!</h3>
              <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 max-w-md mx-auto leading-relaxed">
                Thank you, {ownerName}. Your boarding house <strong>{name}</strong> is now awaiting physical verification by our Technologia team verifiers in Bulan.
              </p>
              <div className="pt-4 flex justify-center gap-4">
                <Link
                  to="/"
                  className="px-6 py-2.5 bg-[#800000] text-amber-300 text-xs font-bold rounded-xl hover:bg-[#660000] transition-colors"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {error && (
                <div className="bg-rose-50 dark:bg-zinc-900 border border-rose-200 dark:border-zinc-700 p-4 rounded-xl flex items-center gap-3 text-rose-700 dark:text-rose-400 text-xs">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              {/* Owner Information */}
              <div className="space-y-4 bg-zinc-50 dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/60 dark:border-zinc-700">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">1. Owner / Agent Information</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Owner / Manager Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aling Maria Gicanal"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Contact Number (Mobile) *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 09123456789"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                    />
                  </div>
                </div>
              </div>

              {/* Listing Details */}
              <div className="space-y-4 bg-zinc-50 dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/60 dark:border-zinc-700">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">2. Boarding House Details</h3>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Boarding House / Dormitory Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Valmariz Boarding House"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Monthly Rental Price (PHP) *</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 1500"
                      value={monthlyPrice}
                      onChange={(e) => setMonthlyPrice(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Complete Address / Zone in Bulan *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Zone VIII Poblacion (Barangay 8 - Loyo), Bulan, Sorsogon"
                      value={address}
                      onChange={(e) => {
                        const nextAddr = e.target.value;
                        setAddress(nextAddr);
                        if (!hasCustomPin) {
                          const resolved = resolveBulanZoneFromAddress(nextAddr);
                          setLatitude(resolved.lat);
                          setLongitude(resolved.lng);
                        }
                      }}
                      className="w-full px-3 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                    />
                  </div>
                </div>

                <LocationPickerMap
                  latitude={latitude}
                  longitude={longitude}
                  address={address}
                  onChange={(lat, lng) => {
                    setLatitude(lat);
                    setLongitude(lng);
                    setHasCustomPin(true);
                  }}
                />

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Description & Rules</label>
                  <textarea
                    rows={4}
                    placeholder="Describe rooms, capacity, curfew rules, distance to SSU Bulan campus..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-3 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                  ></textarea>
                </div>
              </div>

              {/* Facilities */}
              <div className="space-y-4 bg-zinc-50 dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/60 dark:border-zinc-700">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">3. Facilities & Amenities</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {allFacilities.map(fac => {
                    const isChecked = selectedFacilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        type="button"
                        onClick={() => handleFacilityToggle(fac)}
                        className={`p-3 rounded-xl border text-xs font-medium text-left flex items-center justify-between transition-colors ${isChecked ? 'bg-[#800000]/10 border-[#800000] text-[#800000] dark:text-amber-300 font-bold' : 'bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'}`}
                      >
                        <span>{fac}</span>
                        {isChecked && <CheckCircle2 className="w-4 h-4 text-[#800000] dark:text-amber-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Photo URL */}
              <div className="space-y-4 bg-zinc-50 dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/60 dark:border-zinc-700">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">4. Photo URL (Optional)</h3>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Photo Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/... or leave blank for default student room photo"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
                  />
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Our verifier will also take official inspection photos during the campus visit.</p>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-sm rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 border border-amber-400/40"
              >
                <PlusCircle className="w-5 h-5 text-amber-300" />
                {submitting ? 'Submitting Listing...' : 'Submit Listing for Verification'}
              </button>

            </form>
          )}

        </div>

      </motion.div>

      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        actionType="submit"
      />
    </div>
  );
};
