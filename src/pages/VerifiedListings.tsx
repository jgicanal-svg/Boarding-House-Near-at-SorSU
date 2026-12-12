import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Filter, AlertCircle, Heart, Map, LayoutGrid, CheckCircle2, LogOut, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Listing } from '../types';
import { fetchListings } from '../services/api';
import { ListingCard } from '../components/ListingCard';
import { AllListingsMap } from '../components/AllListingsMap';
import { RecentSearches } from '../components/RecentSearches';
import { VerifiedBySSUBadge } from '../components/VerifiedBySSUBadge';
import { ListingSearchFilters, ListingFilterValues } from '../components/ListingSearchFilters';
import { useAuth } from '../hooks/useAuth';
import { SSU_BULAN_CAMPUS, ensureInlandBulanCoordinate } from '../utils/bulanLocations';

export const VerifiedListings: React.FC = () => {
  const navigate = useNavigate();
  const { token, role, logout } = useAuth();
  const isLoggedIn = Boolean(
    token ||
    role ||
    localStorage.getItem('ssu_student_token') ||
    localStorage.getItem('ssu_owner_token') ||
    localStorage.getItem('ssu_verifier_token') ||
    localStorage.getItem('ssu_user_role')
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [compareList, setCompareList] = useState<string[]>([]);
  const [compareLimitNotice, setCompareLimitNotice] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('ssu_recent_searches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  const saveRecentSearch = (query: string) => {
    if (!query.trim()) return;
    const existing: string[] = JSON.parse(localStorage.getItem('ssu_recent_searches') || '[]');
    const updated = [query, ...existing.filter(q => q !== query)].slice(0, 5);
    localStorage.setItem('ssu_recent_searches', JSON.stringify(updated));
    setRecentSearches(updated);
  };

  const search = searchParams.get('search') || '';
  const zone = searchParams.get('zone') || '';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const facilityParam = searchParams.get('facility') || '';
  const amenitiesParam = searchParams.get('amenities') || '';
  const sortBy = searchParams.get('sort') || 'newest';
  const onlyFavorites = searchParams.get('favorites') === 'true';
  const radius = searchParams.get('radius') || 'all';

  const selectedAmenities = useMemo(
    () => (amenitiesParam ? amenitiesParam.split(',').filter(Boolean) : facilityParam ? [facilityParam] : []),
    [amenitiesParam, facilityParam]
  );

  // Verified SSU Bulan Campus Gate coordinates
  const ssuLat = SSU_BULAN_CAMPUS.lat;
  const ssuLng = SSU_BULAN_CAMPUS.lng;

  const calculateDistanceMeters = (lat: number, lon: number) => {
    const R = 6371e3;
    const φ1 = (ssuLat * Math.PI) / 180;
    const φ2 = (lat * Math.PI) / 180;
    const Δφ = ((lat - ssuLat) * Math.PI) / 180;
    const Δλ = ((lon - ssuLng) * Math.PI) / 180;
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchListings({
      search: search || undefined,
      zone: zone || undefined,
      min_price: minPrice ? Number(minPrice) : undefined,
      max_price: maxPrice ? Number(maxPrice) : undefined,
    })
      .then(data => {
        let filtered = data.map(l => {
          const safe = ensureInlandBulanCoordinate(l.latitude, l.longitude, l.address, l.id);
          return { ...l, latitude: safe.lat, longitude: safe.lng };
        });

        // Distance from campus radius filter
        if (radius && radius !== 'all') {
          const maxMeters = Number(radius);
          filtered = filtered.filter(l => calculateDistanceMeters(l.latitude, l.longitude) <= maxMeters);
        }

        // Available amenities multi-filter (case-insensitive & partial match support, e.g. Laundry)
        if (selectedAmenities.length > 0) {
          filtered = filtered.filter(l => {
            const listingFacilities = (l.facilities || []).map(f => f.toLowerCase());
            return selectedAmenities.every(req => {
              const needle = req.toLowerCase();
              return listingFacilities.some(fac => fac === needle || fac.includes(needle) || needle.includes(fac));
            });
          });
        }

        if (onlyFavorites) {
          const favs: string[] = JSON.parse(localStorage.getItem('ssu_favorite_listings') || '[]');
          filtered = filtered.filter(l => favs.includes(l.id));
        }

        if (sortBy === 'price_asc') {
          filtered.sort((a, b) => a.monthly_price - b.monthly_price);
        } else if (sortBy === 'price_desc') {
          filtered.sort((a, b) => b.monthly_price - a.monthly_price);
        } else if (sortBy === 'distance_asc') {
          filtered.sort(
            (a, b) =>
              calculateDistanceMeters(a.latitude, a.longitude) -
              calculateDistanceMeters(b.latitude, b.longitude)
          );
        } else {
          filtered.sort((a, b) => new Date(b.verified_at || b.submitted_at).getTime() - new Date(a.verified_at || a.submitted_at).getTime());
        }

        setListings(filtered);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load listings');
        setLoading(false);
      });
  }, [search, zone, minPrice, maxPrice, selectedAmenities, sortBy, onlyFavorites, radius]);

  const filterValues: ListingFilterValues = {
    search,
    zone,
    minPrice,
    maxPrice,
    radius,
    amenities: selectedAmenities,
    sortBy
  };

  const handleFiltersChange = (updated: Partial<ListingFilterValues>, saveSearchTerm = false) => {
    const next: ListingFilterValues = { ...filterValues, ...updated };
    if (saveSearchTerm && next.search.trim()) {
      saveRecentSearch(next.search.trim());
    }
    const params: Record<string, string> = {};
    if (next.search) params.search = next.search;
    if (next.zone) params.zone = next.zone;
    if (next.minPrice) params.min_price = next.minPrice;
    if (next.maxPrice) params.max_price = next.maxPrice;
    if (next.amenities.length > 0) params.amenities = next.amenities.join(',');
    if (next.radius && next.radius !== 'all') params.radius = next.radius;
    if (next.sortBy && next.sortBy !== 'newest') params.sort = next.sortBy;
    if (onlyFavorites) params.favorites = 'true';
    setSearchParams(params);
  };

  const handleReset = () => {
    setSearchParams(onlyFavorites ? { favorites: 'true' } : {});
  };

  const toggleFavoritesFilter = () => {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (zone) params.zone = zone;
    if (minPrice) params.min_price = minPrice;
    if (maxPrice) params.max_price = maxPrice;
    if (selectedAmenities.length > 0) params.amenities = selectedAmenities.join(',');
    if (radius && radius !== 'all') params.radius = radius;
    if (sortBy && sortBy !== 'newest') params.sort = sortBy;
    if (!onlyFavorites) params.favorites = 'true';
    setSearchParams(params);
  };

  const handleToggleCompare = (id: string) => {
    if (compareList.includes(id)) {
      setCompareList(compareList.filter(item => item !== id));
      setCompareLimitNotice(false);
    } else {
      if (compareList.length >= 3) {
        setCompareLimitNotice(true);
        setTimeout(() => setCompareLimitNotice(false), 3000);
        return;
      }
      setCompareLimitNotice(false);
      setCompareList([...compareList, id]);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-8 sm:py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Header & View Mode Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">Verified Boarding Houses</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">Browse personally inspected and approved student accommodations in Bulan, Sorsogon.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="bg-zinc-200 dark:bg-zinc-800 p-1 rounded-xl flex gap-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${viewMode === 'grid' ? 'bg-[#800000] text-amber-300 shadow-sm' : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'}`}
              >
                <LayoutGrid className="w-4 h-4" />
                Grid View
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${viewMode === 'map' ? 'bg-[#800000] text-amber-300 shadow-sm' : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'}`}
              >
                <Map className="w-4 h-4" />
                Map View
              </button>
            </div>
            <button
              onClick={toggleFavoritesFilter}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${onlyFavorites ? 'bg-rose-600 text-white border-rose-600 shadow-md' : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700'}`}
            >
              <Heart className={`w-4 h-4 ${onlyFavorites ? 'fill-white' : ''}`} />
              {onlyFavorites ? 'Saved Favorites' : 'Favorites'}
            </button>
            {isLoggedIn && (
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-zinc-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 border border-rose-200 dark:border-zinc-700 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Search Filter Component Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <RecentSearches
              onSelectSearch={(term) => {
                saveRecentSearch(term);
                handleFiltersChange({ search: term });
              }}
            />

            <ListingSearchFilters
              values={filterValues}
              onChange={handleFiltersChange}
              onReset={handleReset}
              totalResults={listings.length}
            />
          </div>

          {/* Listings Grid / Map View */}
          <div className="lg:col-span-3 space-y-6">
            
            <div className="bg-white dark:bg-zinc-900 px-6 py-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-300 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>Showing <strong className="text-zinc-900 dark:text-zinc-100">{listings.length}</strong> {onlyFavorites ? 'saved favorite' : 'verified'} boarding houses</span>
                <span>Sorsogon State University – Bulan Campus Area</span>
              </div>

              {(search || zone || minPrice || maxPrice || (radius && radius !== 'all') || selectedAmenities.length > 0) && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <span className="text-[11px] font-semibold text-zinc-400">Active filters:</span>
                  {search && (
                    <button
                      type="button"
                      onClick={() => handleFiltersChange({ search: '' })}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                    >
                      Search: &ldquo;{search}&rdquo; <X className="w-3 h-3" />
                    </button>
                  )}
                  {(minPrice || maxPrice) && (
                    <button
                      type="button"
                      onClick={() => handleFiltersChange({ minPrice: '', maxPrice: '' })}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                    >
                      Price: ₱{minPrice || '0'}–{maxPrice ? `₱${maxPrice}` : 'Any'} <X className="w-3 h-3" />
                    </button>
                  )}
                  {radius && radius !== 'all' && (
                    <button
                      type="button"
                      onClick={() => handleFiltersChange({ radius: 'all' })}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                    >
                      Within {Number(radius) >= 1000 ? `${Number(radius) / 1000}km` : `${radius}m`} <X className="w-3 h-3" />
                    </button>
                  )}
                  {zone && (
                    <button
                      type="button"
                      onClick={() => handleFiltersChange({ zone: '' })}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                    >
                      Area: {zone} <X className="w-3 h-3" />
                    </button>
                  )}
                  {selectedAmenities.map((amenity) => (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => handleFiltersChange({ amenities: selectedAmenities.filter(a => a !== amenity) })}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#800000]/10 dark:bg-amber-400/10 text-[11px] font-semibold text-[#800000] dark:text-amber-300 hover:bg-[#800000]/20 cursor-pointer"
                    >
                      {amenity} <X className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[1, 2, 4].map(n => (
                  <div key={n} className="bg-white dark:bg-zinc-900 rounded-2xl p-4 h-80 animate-pulse border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between">
                    <div className="bg-zinc-200 dark:bg-zinc-800 h-48 rounded-xl w-full"></div>
                    <div className="space-y-2">
                      <div className="bg-zinc-200 dark:bg-zinc-800 h-4 rounded w-3/4"></div>
                      <div className="bg-zinc-200 dark:bg-zinc-800 h-3 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-rose-50 dark:bg-zinc-900 border border-rose-200 dark:border-zinc-800 text-rose-700 dark:text-rose-400 p-6 rounded-2xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-xs font-medium">{error}</p>
              </div>
            ) : listings.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-12 text-center space-y-4 shadow-sm">
                <div className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
                  <Filter className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">{onlyFavorites ? 'No saved favorites yet' : 'No boarding houses match your filters'}</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                  {onlyFavorites ? 'Click the heart icon on any listing card or detail page to save your favorite boarding houses.' : 'Try adjusting your price range, campus distance radius, or selected amenities in the filter panel.'}
                </p>
                <button
                  onClick={handleReset}
                  className="px-4 py-2.5 bg-[#800000] text-amber-300 text-xs font-bold rounded-xl hover:bg-[#660000] transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === 'map' ? (
              <AllListingsMap listings={listings} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {listings.map((listing, index) => (
                  <motion.div
                    key={listing.id}
                    initial={{ opacity: 0, y: 25, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.4, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -4 }}
                  >
                    <ListingCard
                      listing={listing}
                      distanceMeters={calculateDistanceMeters(listing.latitude, listing.longitude)}
                      isCompared={compareList.includes(listing.id)}
                      onToggleCompare={handleToggleCompare}
                    />
                  </motion.div>
                ))}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Floating Compare Action Bar */}
      <AnimatePresence>
        {compareList.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] sm:w-auto max-w-xl bg-zinc-900/95 dark:bg-zinc-900 backdrop-blur-md text-white px-4 sm:px-6 py-3 sm:py-3.5 rounded-2xl shadow-2xl border border-zinc-700 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4"
          >
            <div className="text-xs font-bold text-center sm:text-left">
              Comparing <span className="text-amber-400">{compareList.length}</span> / 3 Boarding Houses
              {compareLimitNotice && (
                <span className="block text-[11px] font-medium text-amber-300 mt-0.5">
                  Maximum of 3 properties can be compared side-by-side.
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
              <button
                onClick={() => setShowCompareModal(true)}
                className="flex-1 sm:flex-initial px-4 py-2 bg-amber-400 hover:bg-amber-300 text-[#800000] text-xs font-extrabold rounded-xl shadow transition-colors cursor-pointer"
              >
                View Comparison
              </button>
              <button
                onClick={() => {
                  setCompareList([]);
                  setCompareLimitNotice(false);
                }}
                className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      {showCompareModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">Side-by-Side Boarding House Comparison</h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Comparing {compareList.length} selected SSU Bulan Campus properties</p>
              </div>
              <button
                onClick={() => setShowCompareModal(false)}
                className="p-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full text-zinc-600 dark:text-zinc-300 font-bold text-xs cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {compareList.map(id => {
                const l = listings.find(item => item.id === id) || ({} as Listing);
                return (
                  <div key={id} className="bg-zinc-50 dark:bg-zinc-800 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-700 space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="aspect-[16/10] bg-zinc-200 dark:bg-zinc-700 rounded-xl overflow-hidden relative">
                        <img
                          src={(l.photos?.[0] || '/assets/images/student_room_interior_1793166105502.jpg').replace('/src/assets/images/', '/assets/images/')}
                          alt={l.name}
                          onError={(e) => {
                            const fallback = '/assets/images/student_room_interior_1793166105502.jpg';
                            if (!e.currentTarget.src.endsWith(fallback)) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-2 left-2 bg-[#800000] text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded shadow">
                          ₱{l.monthly_price?.toLocaleString()}/mo
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{l.name}</h3>
                        {l.status && (
                          <VerifiedBySSUBadge
                            status={l.status}
                            verifiedBy={l.verified_by}
                            verifiedAt={l.verified_at}
                            checklist={l.verification_checklist}
                            variant="badge"
                            showOnlyWhenVerified
                          />
                        )}
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                        <Map className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400 shrink-0" />
                        {l.address}
                      </p>
                      <div className="space-y-1.5 pt-2 border-t border-zinc-200 dark:border-zinc-700 text-xs">
                        <div className="flex justify-between">
                          <span className="text-zinc-500 dark:text-zinc-400">Monthly Rent:</span>
                          <strong className="text-[#800000] dark:text-amber-400">₱{l.monthly_price?.toLocaleString()}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500 dark:text-zinc-400">Status:</span>
                          <strong className="text-emerald-700 dark:text-emerald-400">{l.status}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500 dark:text-zinc-400">Owner:</span>
                          <strong className="text-zinc-800 dark:text-zinc-200">{l.owner?.name}</strong>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">Facilities ({l.facilities?.length}):</span>
                        <div className="flex flex-wrap gap-1">
                          {l.facilities?.map((f, i) => (
                            <span key={i} className="text-[10px] bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-amber-600" />
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-zinc-200 dark:border-zinc-700 flex gap-2">
                      <Link
                        to={`/listings/${l.id}`}
                        onClick={() => setShowCompareModal(false)}
                        className="flex-1 py-2 bg-[#800000] text-amber-300 text-xs font-bold rounded-lg text-center hover:bg-[#660000] transition-colors cursor-pointer"
                      >
                        View Details
                      </Link>
                      <button
                        onClick={() => handleToggleCompare(l.id)}
                        className="px-3 py-2 bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-700 dark:text-zinc-200 text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
