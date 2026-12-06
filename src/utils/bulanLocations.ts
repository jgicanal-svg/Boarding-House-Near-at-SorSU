export interface GeoPoint {
  lat: number;
  lng: number;
}

// Verified OpenStreetMap coordinates for Sorsogon State University – Bulan Campus (T. de Castro St, Zone 8)
export const SSU_BULAN_CAMPUS = {
  lat: 12.66737,
  lng: 123.88159,
  name: 'Sorsogon State University – Bulan Campus',
  address: 'T. de Castro St, Zone VIII (Poblacion), Bulan, 4706 Sorsogon'
} as const;

export const BULAN_LAND_BOUNDS = {
  minLat: 12.645,
  maxLat: 12.71,
  minLng: 123.865,
  maxLng: 123.92
} as const;

// Verified boarding house coordinates in Bulan, Sorsogon
export const BULAN_BOARDING_HOUSE_PINS = [
  {
    id: 'sj5-boarding-house',
    name: 'Sj5 Boarding House',
    barangay: 'Barangay Obrero',
    address: 'Gillego Street, Barangay Obrero, Bulan, 4706 Sorsogon',
    contact: '0995 934 5667',
    lat: 12.66916,
    lng: 123.87919
  },
  {
    id: 'gutierrez-boarding-houses',
    name: 'Gutierrez Boarding Houses',
    barangay: 'Barangay Managa-naga',
    address: 'Purok 2, Barangay Managa-naga, Bulan, 4706 Sorsogon',
    contact: '',
    lat: 12.6724,
    lng: 123.8782
  },
  {
    id: 'valmariz-boarding-house',
    name: 'Valmariz Boarding House',
    barangay: 'Zone VIII Poblacion (Barangay 8 - Loyo)',
    address: 'Zone 8, Bulan, 4706 Sorsogon (walking distance to SorSU Bulan Campus)',
    contact: '0917 348 9832',
    lat: 12.66578,
    lng: 123.88175
  }
] as const;

// Verified inland coordinates for Bulan, Sorsogon barangays / student housing zones
export const BULAN_ZONE_COORDINATES: Array<{
  key: string;
  label: string;
  aliases: string[];
  lat: number;
  lng: number;
}> = [
  {
    key: 'obrero',
    label: 'Barangay Obrero',
    aliases: ['obrero', 'gillego', 'sj5'],
    lat: 12.66916,
    lng: 123.87919
  },
  {
    key: 'managanaga',
    label: 'Barangay Managa-naga',
    aliases: ['managa-naga', 'managanaga', 'managa naga', 'purok 2', 'gutierrez'],
    lat: 12.6724,
    lng: 123.8782
  },
  {
    key: 'zone_viii',
    label: 'Zone VIII Poblacion (Barangay 8 - Loyo)',
    aliases: ['zone viii', 'zone 8', 'loyo', 'barangay 8', 't. de castro', 'valmariz'],
    lat: 12.66578,
    lng: 123.88175
  },
  {
    key: 'santa_remedios',
    label: 'Santa Remedios',
    aliases: ['santa remedios', 'sta. remedios', 'sta remedios'],
    lat: 12.67205,
    lng: 123.88765
  },
  {
    key: 'libertad',
    label: 'Libertad',
    aliases: ['libertad'],
    lat: 12.6637,
    lng: 123.8772
  },
  {
    key: 'san_vicente',
    label: 'San Vicente',
    aliases: ['san vicente', 'bliss'],
    lat: 12.6642,
    lng: 123.8808
  },
  {
    key: 'aquino',
    label: 'Benigno S. Aquino',
    aliases: ['aquino', 'benigno'],
    lat: 12.67852,
    lng: 123.8725
  },
  {
    key: 'zone_vii',
    label: 'Zone VII Poblacion',
    aliases: ['zone vii', 'zone 7', 'barangay 7'],
    lat: 12.67531,
    lng: 123.8732
  },
  {
    key: 'poblacion',
    label: 'Poblacion Town Proper',
    aliases: ['poblacion', 'zone 1', 'zone 2', 'zone 3', 'zone 4', 'zone 5', 'zone 6'],
    lat: 12.6689,
    lng: 123.8775
  }
];

// Piecewise-linear approximation of Bulan's western Ticao Pass shoreline (water lies west of this longitude)
const BULAN_WESTERN_SHORELINE: Array<{ lat: number; coastLng: number }> = [
  { lat: 12.645, coastLng: 123.8795 },
  { lat: 12.658, coastLng: 123.8768 },
  { lat: 12.6635, coastLng: 123.8752 },
  { lat: 12.6684, coastLng: 123.8744 },
  { lat: 12.6715, coastLng: 123.8725 },
  { lat: 12.6753, coastLng: 123.8714 },
  { lat: 12.679, coastLng: 123.8698 },
  { lat: 12.6845, coastLng: 123.8675 },
  { lat: 12.692, coastLng: 123.8645 },
  { lat: 12.71, coastLng: 123.862 }
];

// Minimum safe longitude inland (~150m east of the Ticao Pass shoreline) for any latitude
export function getMinInlandLongitude(lat: number): number {
  const pts = BULAN_WESTERN_SHORELINE;
  const safetyBufferLng = 0.0014;

  if (lat <= pts[0].lat) return pts[0].coastLng + safetyBufferLng;
  if (lat >= pts[pts.length - 1].lat) return pts[pts.length - 1].coastLng + safetyBufferLng;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (lat >= a.lat && lat <= b.lat) {
      const t = (lat - a.lat) / (b.lat - a.lat);
      const interpolatedCoastLng = a.coastLng + t * (b.coastLng - a.coastLng);
      return interpolatedCoastLng + safetyBufferLng;
    }
  }

  return 123.876;
}

/**
 * Returns true if coordinates fall outside Bulan land bounds or west of Bulan's coastline (Ticao Pass / ocean).
 */
export function isCoordinateInWaterOrOcean(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return true;
  if (
    lat < BULAN_LAND_BOUNDS.minLat ||
    lat > BULAN_LAND_BOUNDS.maxLat ||
    lng > BULAN_LAND_BOUNDS.maxLng
  ) {
    return true;
  }
  return lng < getMinInlandLongitude(lat);
}

/**
 * Finds the best verified inland coordinate for a Bulan street/barangay address.
 */
export function resolveBulanZoneFromAddress(address?: string): GeoPoint {
  const normalized = (address || '').toLowerCase();
  for (const zone of BULAN_ZONE_COORDINATES) {
    if (zone.aliases.some((alias) => normalized.includes(alias))) {
      return { lat: zone.lat, lng: zone.lng };
    }
  }
  return { lat: SSU_BULAN_CAMPUS.lat, lng: SSU_BULAN_CAMPUS.lng };
}

function deterministicJitter(seed?: string): { dLat: number; dLng: number } {
  if (!seed) return { dLat: 0, dLng: 0 };
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const normA = ((Math.abs(hash) % 100) / 100 - 0.5) * 0.0014;
  const normB = ((Math.abs(hash >> 4) % 100) / 100 - 0.5) * 0.0014;
  return { dLat: normA, dLng: Math.max(0, normB) };
}

/**
 * Guarantees a boarding house coordinate sits solidly on dry inland ground in Bulan, Sorsogon.
 * If missing, outside Bulan bounds, or inside Ticao Pass ocean/water, resolves or snaps inland.
 */
export function ensureInlandBulanCoordinate(
  lat?: number | null,
  lng?: number | null,
  address?: string,
  seedId?: string
): GeoPoint & { adjustedFromWater: boolean } {
  const hasValidNumbers =
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat !== 0 &&
    lng !== 0;

  if (!hasValidNumbers) {
    const base = resolveBulanZoneFromAddress(address);
    const jitter = deterministicJitter(seedId || address);
    const candidateLat = Number((base.lat + jitter.dLat).toFixed(5));
    const candidateLng = Number(
      Math.max(getMinInlandLongitude(candidateLat) + 0.0005, base.lng + jitter.dLng).toFixed(5)
    );
    return { lat: candidateLat, lng: candidateLng, adjustedFromWater: false };
  }

  // Known erroneous legacy coordinates near coastal/ocean areas from earlier app versions
  const isLegacyCoastalDefault =
    Math.abs(lat - 12.6712) < 0.0008 && Math.abs(lng - 123.8721) < 0.0012;

  if (isCoordinateInWaterOrOcean(lat, lng) || isLegacyCoastalDefault) {
    if (address && address.trim().length > 0) {
      const zonePoint = resolveBulanZoneFromAddress(address);
      const jitter = deterministicJitter(seedId || address);
      const snappedLat = Number((zonePoint.lat + jitter.dLat).toFixed(5));
      const snappedLng = Number(
        Math.max(getMinInlandLongitude(snappedLat) + 0.0005, zonePoint.lng + jitter.dLng).toFixed(5)
      );
      return { lat: snappedLat, lng: snappedLng, adjustedFromWater: true };
    }

    const clampedLat = Number(
      Math.min(BULAN_LAND_BOUNDS.maxLat, Math.max(BULAN_LAND_BOUNDS.minLat, lat)).toFixed(5)
    );
    const minLng = getMinInlandLongitude(clampedLat) + 0.0006;
    const clampedLng = Number(
      Math.min(BULAN_LAND_BOUNDS.maxLng, Math.max(minLng, lng)).toFixed(5)
    );
    return { lat: clampedLat, lng: clampedLng, adjustedFromWater: true };
  }

  return { lat, lng, adjustedFromWater: false };
}
