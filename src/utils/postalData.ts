import statesList from '../data/states.json';
import districtsList from '../data/districts.json';
import districtMediansRaw from '../data/district_medians.json';
import pinIndexEnrichedRaw from '../data/pin_index_enriched.json';

export interface PostOffice {
  name: string;
  type: string;
  delivery: string;
  lat?: number | null;
  lng?: number | null;
}

export interface PincodeDetails {
  pincode: string;
  district: string;
  state: string;
  circle: string;
  division: string;
  region: string;
  offices: PostOffice[];
}

export interface StateSummary {
  name: string;
  slug: string;
  districtsCount: number;
  pincodesCount: number;
  officesCount: number;
}

export interface DistrictSummary {
  name: string;
  state: string;
  stateSlug: string;
  slug: string;
  pincodes: string[];
  officesCount: number;
}

export interface DistrictMedianInfo {
  lat: number;
  lng: number;
  hqLat: number;
  hqLng: number;
  hqName: string | null;
  hqPin: string | null;
}

export interface PinEnrichedEntry {
  a: string;       // primary area name
  lat: number | null;
  lng: number | null;
  vc: number;      // valid coordinate count
  oc: number;      // total office count
  q: number;       // baseline data quality score
}

export interface NearbyPincodeItem {
  pincode: string;
  area: string;
  distanceKm: number;
}

export interface DistrictPincodeItem {
  pincode: string;
  area: string;
}

export const MIN_INDEXABLE_QUALITY_SCORE = 75;
export const DATASET_SOURCE_LABEL = 'Department of Posts Open Government Data (data.gov.in)';
export const DATASET_LAST_UPDATED = 'October 2026';

const districtMedians = districtMediansRaw as Record<string, DistrictMedianInfo>;
const pinIndexEnriched = pinIndexEnrichedRaw as Record<string, PinEnrichedEntry>;

// Geographic coordinates of India's 36 State & Union Territory capitals
export const STATE_CAPITALS: Record<string, { capital: string; lat: number; lng: number }> = {
  'andaman-and-nicobar-islands': { capital: 'Sri Vijaya Puram (Port Blair)', lat: 11.6234, lng: 92.7265 },
  'andhra-pradesh': { capital: 'Amaravati', lat: 16.5062, lng: 80.6480 },
  'arunachal-pradesh': { capital: 'Itanagar', lat: 27.0844, lng: 93.6053 },
  'assam': { capital: 'Dispur', lat: 26.1433, lng: 91.7898 },
  'bihar': { capital: 'Patna', lat: 25.5941, lng: 85.1376 },
  'chandigarh': { capital: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
  'chhattisgarh': { capital: 'Raipur', lat: 21.2514, lng: 81.6296 },
  'delhi': { capital: 'New Delhi', lat: 28.6139, lng: 77.2090 },
  'goa': { capital: 'Panaji', lat: 15.4909, lng: 73.8278 },
  'gujarat': { capital: 'Gandhinagar', lat: 23.2156, lng: 72.6369 },
  'haryana': { capital: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
  'himachal-pradesh': { capital: 'Shimla', lat: 31.1048, lng: 77.1734 },
  'jammu-and-kashmir': { capital: 'Srinagar', lat: 34.0837, lng: 74.7973 },
  'jharkhand': { capital: 'Ranchi', lat: 23.3441, lng: 85.3096 },
  'karnataka': { capital: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  'kerala': { capital: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366 },
  'ladakh': { capital: 'Leh', lat: 34.1526, lng: 77.5771 },
  'lakshadweep': { capital: 'Kavaratti', lat: 10.5593, lng: 72.6358 },
  'madhya-pradesh': { capital: 'Bhopal', lat: 23.2599, lng: 77.4126 },
  'maharashtra': { capital: 'Mumbai', lat: 19.0760, lng: 72.8777 },
  'manipur': { capital: 'Imphal', lat: 24.8170, lng: 93.9368 },
  'meghalaya': { capital: 'Shillong', lat: 25.5788, lng: 91.8933 },
  'mizoram': { capital: 'Aizawl', lat: 23.7271, lng: 92.7176 },
  'nagaland': { capital: 'Kohima', lat: 25.6751, lng: 94.1086 },
  'odisha': { capital: 'Bhubaneswar', lat: 20.2961, lng: 85.8245 },
  'puducherry': { capital: 'Puducherry', lat: 11.9416, lng: 79.8083 },
  'punjab': { capital: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
  'rajasthan': { capital: 'Jaipur', lat: 26.9124, lng: 75.7873 },
  'sikkim': { capital: 'Gangtok', lat: 27.3314, lng: 88.6138 },
  'tamil-nadu': { capital: 'Chennai', lat: 13.0827, lng: 80.2707 },
  'telangana': { capital: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
  'the-dadra-and-nagar-haveli-and-daman-and-diu': { capital: 'Daman', lat: 20.3974, lng: 72.8328 },
  'tripura': { capital: 'Agartala', lat: 23.8315, lng: 91.2868 },
  'uttar-pradesh': { capital: 'Lucknow', lat: 26.8467, lng: 80.9462 },
  'uttarakhand': { capital: 'Dehradun', lat: 30.3165, lng: 78.0322 },
  'west-bengal': { capital: 'Kolkata', lat: 22.5726, lng: 88.3639 }
};

export function slugify(text: string): string {
  return (text || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371.0;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Derive accurate office category ('HO' | 'SO' | 'BO').
 * Handles dataset entries where Sub Offices ('S.O') carry raw type 'PO'.
 */
export function normalizeOfficeType(rawType: string, officeName: string): 'HO' | 'SO' | 'BO' {
  const t = (rawType || '').trim().toUpperCase();
  const nl = (officeName || '').trim().toLowerCase();

  if (
    nl.endsWith('h.o') ||
    nl.endsWith('h.o.') ||
    nl.endsWith('g.p.o') ||
    nl.endsWith('g.p.o.') ||
    nl.endsWith(' ho') ||
    nl.endsWith(' gpo')
  ) {
    return 'HO';
  }
  if (nl.endsWith('s.o') || nl.endsWith('s.o.') || nl.endsWith(' so')) {
    return 'SO';
  }
  if (nl.endsWith('b.o') || nl.endsWith('b.o.') || nl.endsWith(' bo')) {
    return 'BO';
  }

  if (t === 'HO') return 'HO';
  if (t === 'SO' || t === 'PO') return 'SO';
  return 'BO';
}

export function getOfficeTypeLabel(category: 'HO' | 'SO' | 'BO'): string {
  if (category === 'HO') return 'Head Office (HO)';
  if (category === 'SO') return 'Sub Office (SO)';
  return 'Branch Office (BO)';
}

/**
 * Formats e.g. "1 Head Office, 3 Sub Offices and 2 Branch Offices",
 * omitting zero-count categories and handling singular/plural cleanly.
 */
export function formatOfficeNetworkSummary(hoCount: number, soCount: number, boCount: number): string {
  const parts: string[] = [];
  if (hoCount > 0) parts.push(`${hoCount} ${hoCount === 1 ? 'Head Office' : 'Head Offices'}`);
  if (soCount > 0) parts.push(`${soCount} ${soCount === 1 ? 'Sub Office' : 'Sub Offices'}`);
  if (boCount > 0) parts.push(`${boCount} ${boCount === 1 ? 'Branch Office' : 'Branch Offices'}`);

  if (parts.length === 0) return 'No post offices listed';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts[0]}, ${parts[1]} and ${parts[2]}`;
}

export function cleanAreaName(officeName: string): string {
  let s = (officeName || '').trim();
  const suffixes = [' G.P.O.', ' G.P.O', ' H.O.', ' H.O', ' S.O.', ' S.O', ' B.O.', ' B.O', ' GPO', ' HO', ' SO', ' BO'];
  for (const suffix of suffixes) {
    if (s.toLowerCase().endsWith(suffix.toLowerCase())) {
      s = s.slice(0, -suffix.length).trim();
      break;
    }
  }
  return s || (officeName || '').trim();
}

export function getDistrictKey(state: string, district: string): string {
  return `${(state || '').trim().toLowerCase()}|${(district || '').trim().toLowerCase()}`;
}

/**
 * Validates coordinates against India geographic bounds (lat 6.5–37.5, lng 68–98)
 * and rejects outliers further than 50 km from the district's median coordinate.
 */
export function isValidOfficeCoordinate(
  lat: number | null | undefined,
  lng: number | null | undefined,
  state: string,
  district: string
): boolean {
  if (lat == null || lng == null || lat === 0 || lng === 0) return false;
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return false;
  if (latNum < 6.5 || latNum > 37.5 || lngNum < 68.0 || lngNum > 98.0) return false;

  const med = districtMedians[getDistrictKey(state, district)];
  if (med) {
    const dist = haversineKm(latNum, lngNum, med.lat, med.lng);
    if (dist > 50) return false;
  }
  return true;
}

export function hasReliableDeliveryData(offices: PostOffice[]): boolean {
  if (!offices || offices.length === 0) return false;
  const validValues = offices.filter(
    (o) => o.delivery === 'Delivery' || o.delivery === 'Non Delivery'
  );
  return validValues.length === offices.length;
}

export function getAllStates(): StateSummary[] {
  return statesList as StateSummary[];
}

export function getStateBySlug(slug: string): StateSummary | undefined {
  return (statesList as StateSummary[]).find((s) => s.slug === slug);
}

export function getStateByName(name: string): StateSummary | undefined {
  const nl = (name || '').trim().toLowerCase();
  return (statesList as StateSummary[]).find((s) => s.name.toLowerCase() === nl);
}

export function getAllDistricts(): DistrictSummary[] {
  return districtsList as DistrictSummary[];
}

export function getDistrictsByState(stateSlug: string): DistrictSummary[] {
  return (districtsList as DistrictSummary[]).filter((d) => d.stateSlug === stateSlug);
}

export function getDistrictBySlugs(stateSlug: string, districtSlug: string): DistrictSummary | undefined {
  return (districtsList as DistrictSummary[]).find(
    (d) => d.stateSlug === stateSlug && d.slug === districtSlug
  );
}

// In-memory cache for loaded prefix files
const prefixCache: Map<string, Record<string, PincodeDetails>> = new Map();

export async function getPincodeData(pin: string): Promise<PincodeDetails | null> {
  if (!pin || pin.length !== 6 || !/^\d{6}$/.test(pin)) {
    return null;
  }

  const prefix = pin.substring(0, 2);

  if (prefixCache.has(prefix)) {
    const chunk = prefixCache.get(prefix)!;
    return chunk[pin] || null;
  }

  try {
    const data = await import(`../data/pincodes/${prefix}.json`);
    const chunk = (data.default || data) as Record<string, PincodeDetails>;
    prefixCache.set(prefix, chunk);
    return chunk[pin] || null;
  } catch (error) {
    console.error(`Failed to load prefix chunk for ${prefix}`, error);
    return null;
  }
}

export function getPinEnrichedInfo(pin: string): PinEnrichedEntry | undefined {
  return pinIndexEnriched[pin];
}

/**
 * Returns the nearest N PIN codes across India ranked by coordinate Haversine distance.
 */
export function getNearestPincodes(
  targetPin: string,
  centroidLat: number | null,
  centroidLng: number | null,
  limit = 8
): NearbyPincodeItem[] {
  if (centroidLat == null || centroidLng == null) return [];

  const candidates: NearbyPincodeItem[] = [];
  for (const [pin, entry] of Object.entries(pinIndexEnriched)) {
    if (pin === targetPin || entry.lat == null || entry.lng == null) continue;
    // Quick bounding box filter (~1.5 deg ≈ 165 km) for speed before exact Haversine
    if (Math.abs(entry.lat - centroidLat) > 1.5 || Math.abs(entry.lng - centroidLng) > 1.5) continue;
    const dist = haversineKm(centroidLat, centroidLng, entry.lat, entry.lng);
    candidates.push({
      pincode: pin,
      area: entry.a || pin,
      distanceKm: Math.round(dist * 10) / 10
    });
  }

  candidates.sort((a, b) => a.distanceKm - b.distanceKm);
  return candidates.slice(0, limit);
}

/**
 * Returns other PIN codes in the same district along with their primary area names.
 */
export function getDistrictPincodesWithAreas(
  targetPin: string,
  district: string,
  stateSlug?: string,
  limit = 16
): DistrictPincodeItem[] {
  const dist = (districtsList as DistrictSummary[]).find(
    (d) =>
      d.name.toLowerCase() === district.toLowerCase() &&
      (!stateSlug || d.stateSlug === stateSlug)
  );
  if (!dist || !dist.pincodes) return [];
  return dist.pincodes
    .filter((p) => p !== targetPin)
    .slice(0, limit)
    .map((p) => ({
      pincode: p,
      area: pinIndexEnriched[p]?.a || dist.name
    }));
}

/**
 * Computes distance from a PIN's validated centroid to its District HQ (or District Postal Center)
 * and its State/UT Capital.
 */
export function getDistrictAndCapitalDistances(
  stateSlug: string,
  state: string,
  district: string,
  pinLat: number | null,
  pinLng: number | null
): {
  districtHqName: string;
  districtHqPin: string | null;
  distanceToDistrictKm: number | null;
  stateCapitalName: string | null;
  distanceToCapitalKm: number | null;
} {
  const med = districtMedians[getDistrictKey(state, district)];
  const cap = STATE_CAPITALS[stateSlug];

  const districtHqName = med?.hqName || `${district} District Postal Center`;
  const districtHqPin = med?.hqPin || null;

  let distanceToDistrictKm: number | null = null;
  if (pinLat != null && pinLng != null && med) {
    distanceToDistrictKm = Math.round(haversineKm(pinLat, pinLng, med.hqLat, med.hqLng) * 10) / 10;
  }

  let distanceToCapitalKm: number | null = null;
  if (pinLat != null && pinLng != null && cap) {
    distanceToCapitalKm = Math.round(haversineKm(pinLat, pinLng, cap.lat, cap.lng) * 10) / 10;
  }

  return {
    districtHqName,
    districtHqPin,
    distanceToDistrictKm,
    stateCapitalName: cap?.capital || null,
    distanceToCapitalKm
  };
}

/**
 * Quality score gate for PIN page indexing.
 * Factors: office count, valid coordinates, nearby coordinate PINs, metadata completeness, and unique prose length.
 */
export function computePincodeQualityScore(params: {
  officesCount: number;
  validCoordsCount: number;
  nearbyCount: number;
  hasCompleteMetadata: boolean;
  uniqueAreaCount: number;
  uniqueTextLength: number;
}): { score: number; indexable: boolean } {
  let score = 0;

  // 1. Offices count (max 30)
  if (params.officesCount >= 4) score += 30;
  else if (params.officesCount >= 2) score += 20;
  else score += 10;

  // 2. Validated coordinates (max 30)
  if (params.validCoordsCount >= 2) score += 30;
  else if (params.validCoordsCount === 1) score += 25;

  // 3. Nearby coordinate PINs available (max 20)
  if (params.validCoordsCount > 0 && params.nearbyCount >= 5) score += 20;
  else if (params.nearbyCount >= 1) score += 10;

  // 4. Metadata & unique text length (max 20)
  if (params.hasCompleteMetadata) score += 10;
  if (params.uniqueAreaCount >= 2 && params.uniqueTextLength >= 600) score += 10;
  else if (params.validCoordsCount >= 1 && params.uniqueTextLength >= 400) score += 5;

  return {
    score,
    indexable: score >= MIN_INDEXABLE_QUALITY_SCORE
  };
}

/**
 * Returns all indexable PIN codes from the enriched dataset for sitemap generation.
 */
export function getIndexablePincodes(): string[] {
  return Object.entries(pinIndexEnriched)
    .filter(([, entry]) => entry.q >= MIN_INDEXABLE_QUALITY_SCORE)
    .map(([pin]) => pin)
    .sort();
}
