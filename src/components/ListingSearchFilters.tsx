import React, { useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Wallet,
  Wifi,
  WashingMachine,
  Check,
  X,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ArrowUpDown
} from 'lucide-react';

export interface ListingFilterValues {
  search: string;
  zone: string;
  minPrice: string;
  maxPrice: string;
  radius: string;
  amenities: string[];
  sortBy: string;
}

interface ListingSearchFiltersProps {
  values: ListingFilterValues;
  onChange: (updated: Partial<ListingFilterValues>, saveSearchTerm?: boolean) => void;
  onReset: () => void;
  totalResults: number;
}

export const AVAILABLE_AMENITIES = [
  'Wi-Fi',
  'Laundry Area',
  'Water Included',
  'Kitchen Access',
  'Study Area',
  'Aircon',
  'Private Bathroom',
  'CCTV Security',
  'Security Guard',
  'Bicycle Parking',
  'Parking'
];

const DISTANCE_OPTIONS = [
  { value: 'all', label: 'Any Distance', hint: 'All Bulan' },
  { value: '300', label: '≤ 300m', hint: '~3 min walk' },
  { value: '500', label: '≤ 500m', hint: '~6 min walk' },
  { value: '1000', label: '≤ 1 km', hint: '~12 min walk' },
  { value: '2000', label: '≤ 2 km', hint: '~25 min walk' }
];

const BUDGET_PRESETS = [
  { label: 'Any Price', min: '', max: '' },
  { label: '< ₱1,500', min: '', max: '1500' },
  { label: '₱1.5k – ₱2.5k', min: '1500', max: '2500' },
  { label: '₱2.5k – ₱4k', min: '2500', max: '4000' },
  { label: '₱4k+', min: '4000', max: '' }
];

export const ListingSearchFilters: React.FC<ListingSearchFiltersProps> = ({
  values,
  onChange,
  onReset,
  totalResults
}) => {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const activeFilterCount =
    (values.search.trim() ? 1 : 0) +
    (values.zone ? 1 : 0) +
    (values.minPrice || values.maxPrice ? 1 : 0) +
    (values.radius && values.radius !== 'all' ? 1 : 0) +
    values.amenities.length;

  const toggleAmenity = (amenity: string) => {
    const exists = values.amenities.includes(amenity);
    const next = exists
      ? values.amenities.filter((item) => item !== amenity)
      : [...values.amenities, amenity];
    onChange({ amenities: next });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onChange({ search: values.search }, true);
  };

  const sliderMaxValue = values.maxPrice ? Math.min(8000, Math.max(1000, Number(values.maxPrice))) : 8000;

  return (
    <aside
      aria-label="Search and filter verified boarding houses"
      className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden lg:sticky lg:top-24"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2 bg-zinc-50/70 dark:bg-zinc-900">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#800000] dark:text-amber-400" />
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Search & Filters
          </h2>
          {activeFilterCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-[#800000] text-amber-300 text-[11px] font-bold">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#800000] dark:text-amber-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
          >
            {mobileExpanded ? 'Hide' : 'Show'}
            {mobileExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className={`p-5 space-y-5 ${mobileExpanded ? 'block' : 'hidden lg:block'}`}
      >
        {/* Keyword Search */}
        <div className="space-y-1.5">
          <label htmlFor="listing-keyword-search" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
            Search Boarding House
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="listing-keyword-search"
              type="text"
              value={values.search}
              onChange={(e) => onChange({ search: e.target.value })}
              placeholder="Name, street, or barangay..."
              className="w-full pl-9 pr-8 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
            />
            {values.search && (
              <button
                type="button"
                aria-label="Clear search text"
                onClick={() => onChange({ search: '' })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Price Range */}
        <div className="space-y-3 pt-1 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center justify-between pt-2">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
              Monthly Price Range
            </label>
            <span className="text-[11px] font-bold text-[#800000] dark:text-amber-400 tabular-nums">
              {values.minPrice || values.maxPrice
                ? `₱${values.minPrice ? Number(values.minPrice).toLocaleString() : '0'} – ${
                    values.maxPrice ? `₱${Number(values.maxPrice).toLocaleString()}` : 'Any'
                  }`
                : 'Any budget'}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BUDGET_PRESETS.map((preset) => {
              const isActive = values.minPrice === preset.min && values.maxPrice === preset.max;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChange({ minPrice: preset.min, maxPrice: preset.max })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#800000] text-amber-300 border-[#800000]'
                      : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-[#800000]/50'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            <input
              type="range"
              aria-label="Maximum monthly rent slider"
              min={1000}
              max={8000}
              step={250}
              value={sliderMaxValue}
              onChange={(e) => {
                const val = Number(e.target.value);
                onChange({ maxPrice: val >= 8000 ? '' : String(val) });
              }}
              className="w-full accent-[#800000] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-400 tabular-nums">
              <span>₱1,000</span>
              <span>₱4,500</span>
              <span>₱8,000+</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="min-price-input" className="text-[10px] text-zinc-500 dark:text-zinc-400 block mb-1">
                Min (₱)
              </label>
              <input
                id="min-price-input"
                type="number"
                min={0}
                step={100}
                placeholder="0"
                value={values.minPrice}
                onChange={(e) => onChange({ minPrice: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
              />
            </div>
            <div>
              <label htmlFor="max-price-input" className="text-[10px] text-zinc-500 dark:text-zinc-400 block mb-1">
                Max (₱)
              </label>
              <input
                id="max-price-input"
                type="number"
                min={0}
                step={100}
                placeholder="Any"
                value={values.maxPrice}
                onChange={(e) => onChange({ maxPrice: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
              />
            </div>
          </div>
        </div>

        {/* Distance from SSU Bulan Campus */}
        <div className="space-y-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
            Distance from SSU Campus
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {DISTANCE_OPTIONS.map((opt) => {
              const isSelected = values.radius === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ radius: opt.value })}
                  className={`px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                    opt.value === 'all' ? 'col-span-2' : ''
                  } ${
                    isSelected
                      ? 'bg-[#800000] text-amber-300 border-[#800000] shadow-xs'
                      : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-[#800000]/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{opt.label}</span>
                    <span
                      className={`text-[10px] ${
                        isSelected ? 'text-amber-200/90' : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      {opt.hint}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Barangay / Zone */}
        <div className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <label htmlFor="zone-select" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
            Barangay / Area
          </label>
          <select
            id="zone-select"
            value={values.zone}
            onChange={(e) => onChange({ zone: e.target.value })}
            className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
          >
            <option value="">All Barangays (Bulan, Sorsogon)</option>
            <option value="Obrero">Barangay Obrero</option>
            <option value="Managa-naga">Barangay Managa-naga</option>
            <option value="Zone 8">Zone VIII Poblacion (Barangay 8 - Loyo)</option>
            <option value="Santa Remedios">Santa Remedios</option>
            <option value="Libertad">Libertad</option>
          </select>
        </div>

        {/* Available Amenities */}
        <div className="space-y-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
              Available Amenities
            </label>
            {values.amenities.length > 0 && (
              <button
                type="button"
                onClick={() => onChange({ amenities: [] })}
                className="text-[11px] font-medium text-[#800000] dark:text-amber-400 hover:underline cursor-pointer"
              >
                Clear ({values.amenities.length})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 max-h-60 overflow-y-auto pr-1">
            {AVAILABLE_AMENITIES.map((amenity) => {
              const isChecked = values.amenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  onClick={() => toggleAmenity(amenity)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs font-medium transition-all border cursor-pointer ${
                    isChecked
                      ? 'bg-[#800000]/10 dark:bg-amber-400/10 border-[#800000] dark:border-amber-400 text-[#800000] dark:text-amber-300'
                      : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {amenity === 'Wi-Fi' && <Wifi className="w-3.5 h-3.5 shrink-0 opacity-75" />}
                    {amenity === 'Laundry Area' && <WashingMachine className="w-3.5 h-3.5 shrink-0 opacity-75" />}
                    <span className="truncate">{amenity}</span>
                  </span>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                      isChecked
                        ? 'bg-[#800000] dark:bg-amber-400 border-[#800000] dark:border-amber-400 text-white dark:text-zinc-900'
                        : 'border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900'
                    }`}
                  >
                    {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sort By */}
        <div className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <label htmlFor="sort-by-select" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
            Sort Results
          </label>
          <select
            id="sort-by-select"
            value={values.sortBy}
            onChange={(e) => onChange({ sortBy: e.target.value })}
            className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000]"
          >
            <option value="newest">Recently Verified</option>
            <option value="distance_asc">Nearest to SSU Campus</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex flex-col gap-2">
          <div className="text-[11px] text-center text-zinc-500 dark:text-zinc-400">
            <strong className="text-zinc-900 dark:text-zinc-100">{totalResults}</strong> matching boarding houses
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="w-full py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>
      </form>
    </aside>
  );
};
