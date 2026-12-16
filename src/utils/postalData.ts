import statesList from '../data/states.json';
import districtsList from '../data/districts.json';
import districtMediansRaw from '../data/district_medians.json';
import pinIndexEnrichedRaw from '../data/pin_index_enriched.json';
import indexablePinsRaw from '../../data/indexable_pins.json';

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
  hqCity?: string | null;
  hqPin: string | null;
}

export interface PinEnrichedEntry {
  a: string;       // primary area name
  lat: number | null;
  lng: number | null;
  vc: number;      // valid coordinate count
  oc: number;      // total office count
  r?: number;      // 1 = rural (all BOs, 25km threshold), 0 = urban (10km threshold)
  inv?: number;    // invalid office coordinates removed
}

export interface ValidatedOfficeEntry {
  office: PostOffice;
  normalizedType: 'HO' | 'SO' | 'BO';
  validCoord: boolean;
  invalidReason?: string;
}

export interface ValidatedPinResult {
  offices: ValidatedOfficeEntry[];
  validCoordsCount: number;
  invalidCoordsCount: number;
  medianLat: number | null;
  medianLng: number | null;
  isRural: boolean;
  thresholdKm: number;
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

export const DATASET_SOURCE_LABEL = 'Department of Posts Open Government Data (data.gov.in)';
export const DATASET_LAST_UPDATED = 'October 2026';

const districtMedians = districtMediansRaw as Record<string, DistrictMedianInfo>;
const pinIndexEnriched = pinIndexEnrichedRaw as Record<string, PinEnrichedEntry>;

const whitelistedPinsSet = new Set<string>(
  (Array.isArray(indexablePinsRaw) ? indexablePinsRaw : [])
    .map((p) => String(p).trim())
    .filter((p) => /^\d{6}$/.test(p))
);

export function isWhitelistedPincode(pin: string): boolean {
  return whitelistedPinsSet.has(pin);
}

// Geographic coordinates of India's 36 State & Union Territory capitals
export const STATE_CAPITALS: Record<
  string,
  { capital: string; lat: number; lng: number; cityDistricts?: string[] }
> = {
  'andaman-and-nicobar-islands': { capital: 'Sri Vijaya Puram (Port Blair)', lat: 11.6234, lng: 92.7265 },
  'andhra-pradesh': { capital: 'Amaravati', lat: 16.5062, lng: 80.648 },
  'arunachal-pradesh': { capital: 'Itanagar', lat: 27.0844, lng: 93.6053 },
  'assam': { capital: 'Dispur', lat: 26.1433, lng: 91.7898 },
  'bihar': { capital: 'Patna', lat: 25.5941, lng: 85.1376 },
  'chandigarh': { capital: 'Chandigarh', lat: 30.7333, lng: 76.7794, cityDistricts: ['chandigarh'] },
  'chhattisgarh': { capital: 'Raipur', lat: 21.2514, lng: 81.6296 },
  'delhi': {
    capital: 'New Delhi',
    lat: 28.6139,
    lng: 77.209,
    cityDistricts: [
      'new delhi',
      'central delhi',
      'east delhi',
      'north delhi',
      'north east delhi',
      'north west delhi',
      'shahdara',
      'south delhi',
      'south east delhi',
      'south west delhi',
      'west delhi',
      'delhi',
    ],
  },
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
  'maharashtra': {
    capital: 'Mumbai',
    lat: 19.076,
    lng: 72.8777,
    cityDistricts: ['mumbai', 'mumbai suburban'],
  },
  'manipur': { capital: 'Imphal', lat: 24.817, lng: 93.9368 },
  'meghalaya': { capital: 'Shillong', lat: 25.5788, lng: 91.8933 },
  'mizoram': { capital: 'Aizawl', lat: 23.7271, lng: 92.7176 },
  'nagaland': { capital: 'Kohima', lat: 25.6751, lng: 94.1086 },
  'odisha': { capital: 'Bhubaneswar', lat: 20.2961, lng: 85.8245 },
  'puducherry': { capital: 'Puducherry', lat: 11.9416, lng: 79.8083 },
  'punjab': { capital: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
  'rajasthan': { capital: 'Jaipur', lat: 26.9124, lng: 75.7873 },
  'sikkim': { capital: 'Gangtok', lat: 27.3314, lng: 88.6138 },
  'tamil-nadu': { capital: 'Chennai', lat: 13.0827, lng: 80.2707, cityDistricts: ['chennai'] },
  'telangana': { capital: 'Hyderabad', lat: 17.385, lng: 78.4867, cityDistricts: ['hyderabad'] },
  'the-dadra-and-nagar-haveli-and-daman-and-diu': { capital: 'Daman', lat: 20.3974, lng: 72.8328 },
  'tripura': { capital: 'Agartala', lat: 23.8315, lng: 91.2868 },
  'uttar-pradesh': { capital: 'Lucknow', lat: 26.8467, lng: 80.9462 },
  'uttarakhand': { capital: 'Dehradun', lat: 30.3165, lng: 78.0322 },
  'west-bengal': { capital: 'Kolkata', lat: 22.5726, lng: 88.3639, cityDistricts: ['kolkata'] },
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

function medianOf(nums: number[]): number {
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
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

export function formatOfficeNetworkSummary(hoCount: number, soCount: number, boCount: number): string {
  const parts: string[] = [];
  if (hoCount > 0) parts.push(`${hoCount} Head Office${hoCount === 1 ? '' : 's'}`);
  if (soCount > 0) parts.push(`${soCount} Sub Office${soCount === 1 ? '' : 's'}`);
  if (boCount > 0) parts.push(`${boCount} Branch Office${boCount === 1 ? '' : 's'}`);
  if (parts.length === 0) return 'registered postal facilities';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts[0]}, ${parts[1]} and ${parts[2]}`;
}

export function cleanAreaName(officeName: string): string {
  const suffixes = [' G.P.O.', ' G.P.O', ' H.O.', ' H.O', ' S.O.', ' S.O', ' B.O.', ' B.O', ' GPO', ' HO', ' SO', ' BO'];
  let s = (officeName || '').trim();
  const sl = s.toLowerCase();
  for (const suf of suffixes) {
    if (sl.endsWith(suf.toLowerCase())) {
      s = s.slice(0, -suf.length).trim();
      break;
    }
  }
  return s || (officeName || '').trim();
}

/**
 * Deduplicate adjacent/equal place parts case-insensitively (e.g. ["Hyderabad", "Hyderabad", "Telangana"] -> "Hyderabad, Telangana").
 */
export function formatUniqueLocationParts(parts: Array<string | undefined | null>): string {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const raw of parts) {
    const trimmed = (raw || '').trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(trimmed);
    }
  }
  return unique.join(', ');
}

export function getDistrictKey(state: string, district: string): string {
  return `${(state || '').trim().toLowerCase()}|${(district || '').trim().toLowerCase()}`;
}

export function isRuralPincode(offices: PostOffice[]): boolean {
  if (!offices || offices.length === 0) return true;
  return !offices.some((off) => {
    const t = normalizeOfficeType(off.type, off.name);
    return t === 'HO' || t === 'SO';
  });
}

/**
 * Validates individual office coordinates against:
 * 1) India geographic bounding box (lat 6.5–37.5, lng 68–98)
 * 2) District median distance (<= 50 km)
 * 3) Optional per-PIN median distance (<= maxPinKm: 10 km urban, 25 km rural)
 */
export function isValidOfficeCoordinate(
  lat: number | null | undefined,
  lng: number | null | undefined,
  state?: string,
  district?: string,
  pinMedianLat?: number | null,
  pinMedianLng?: number | null,
  maxPinKm = 10
): boolean {
  if (lat == null || lng == null) return false;
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return false;
  if (latNum === 0 || lngNum === 0) return false;
  if (latNum < 6.5 || latNum > 37.5 || lngNum < 68.0 || lngNum > 98.0) return false;

  if (state && district) {
    const med = districtMedians[getDistrictKey(state, district)];
    if (med && haversineKm(latNum, lngNum, med.lat, med.lng) > 50) {
      return false;
    }
  }

  if (pinMedianLat != null && pinMedianLng != null) {
    if (haversineKm(latNum, lngNum, pinMedianLat, pinMedianLng) > maxPinKm) {
      return false;
    }
  }

  return true;
}

/**
 * Validates all office coordinates on a single PIN code using per-PIN median clustering.
 * Uses 10 km radius for urban PINs and 25 km radius for rural (BO-only) PINs.
 * Mirrors scripts/build_postal_metadata.py deterministically.
 */
export function getValidatedPinOffices(data: PincodeDetails): ValidatedPinResult {
  const rawOffices = data.offices || [];
  const isRural = isRuralPincode(rawOffices);
  const thresholdKm = isRural ? 25 : 10;
  const dmed = districtMedians[getDistrictKey(data.state, data.district)];

  interface Cand {
    idx: number;
    lat: number;
    lng: number;
  }

  const inBounds: Cand[] = [];
  const reasonByIdx = new Map<number, string>();

  rawOffices.forEach((off, idx) => {
    if (off.lat == null || off.lng == null) return;
    const latf = Number(off.lat);
    const lngf = Number(off.lng);
    if (!Number.isFinite(latf) || !Number.isFinite(lngf)) {
      reasonByIdx.set(idx, 'non_numeric');
      return;
    }
    if (latf === 0 || lngf === 0 || latf < 6.5 || latf > 37.5 || lngf < 68.0 || lngf > 98.0) {
      reasonByIdx.set(idx, 'out_of_india_bounds');
      return;
    }
    if (dmed && haversineKm(latf, lngf, dmed.lat, dmed.lng) > 50) {
      reasonByIdx.set(idx, 'gt_50km_district_median');
      return;
    }
    inBounds.push({ idx, lat: latf, lng: lngf });
  });

  let validIdxSet = new Set<number>();
  let medianLat: number | null = null;
  let medianLng: number | null = null;

  if (inBounds.length > 0) {
    let anchorLat: number;
    let anchorLng: number;

    if (inBounds.length === 1) {
      anchorLat = inBounds[0].lat;
      anchorLng = inBounds[0].lng;
    } else {
      const rawMedLat = medianOf(inBounds.map((c) => c.lat));
      const rawMedLng = medianOf(inBounds.map((c) => c.lng));
      const withinRaw = inBounds.filter(
        (c) => haversineKm(c.lat, c.lng, rawMedLat, rawMedLng) <= thresholdKm
      );

      if (withinRaw.length > 0 && (withinRaw.length > inBounds.length / 2 || inBounds.length % 2 === 1)) {
        anchorLat = rawMedLat;
        anchorLng = rawMedLng;
      } else {
        let bestCand = inBounds[0];
        let bestNeighborCount = -1;
        let bestDist = Infinity;

        for (const c of inBounds) {
          const nCount = inBounds.filter(
            (o) => haversineKm(c.lat, c.lng, o.lat, o.lng) <= thresholdKm
          ).length;
          const distDmed = dmed ? haversineKm(c.lat, c.lng, dmed.lat, dmed.lng) : 0;
          if (
            nCount > bestNeighborCount ||
            (nCount === bestNeighborCount && distDmed < bestDist)
          ) {
            bestNeighborCount = nCount;
            bestDist = distDmed;
            bestCand = c;
          }
        }

        const cluster = inBounds.filter(
          (o) => haversineKm(bestCand.lat, bestCand.lng, o.lat, o.lng) <= thresholdKm
        );
        anchorLat = medianOf(cluster.map((o) => o.lat));
        anchorLng = medianOf(cluster.map((o) => o.lng));
      }
    }

    const firstPass: Cand[] = [];
    for (const c of inBounds) {
      if (haversineKm(c.lat, c.lng, anchorLat, anchorLng) <= thresholdKm) {
        firstPass.push(c);
      } else {
        reasonByIdx.set(c.idx, `gt_${thresholdKm}km_pin_median`);
      }
    }

    if (firstPass.length > 0) {
      const mLat = Math.round(medianOf(firstPass.map((c) => c.lat)) * 100000) / 100000;
      const mLng = Math.round(medianOf(firstPass.map((c) => c.lng)) * 100000) / 100000;
      const finalPass: Cand[] = [];

      for (const c of firstPass) {
        if (haversineKm(c.lat, c.lng, mLat, mLng) <= thresholdKm) {
          finalPass.push(c);
        } else {
          reasonByIdx.set(c.idx, `gt_${thresholdKm}km_pin_median_final`);
        }
      }

      if (finalPass.length > 0) {
        validIdxSet = new Set(finalPass.map((c) => c.idx));
        medianLat = Math.round(medianOf(finalPass.map((c) => c.lat)) * 100000) / 100000;
        medianLng = Math.round(medianOf(finalPass.map((c) => c.lng)) * 100000) / 100000;
      }
    }
  }

  const offices: ValidatedOfficeEntry[] = rawOffices.map((off, idx) => ({
    office: off,
    normalizedType: normalizeOfficeType(off.type, off.name),
    validCoord: validIdxSet.has(idx),
    invalidReason: reasonByIdx.get(idx),
  }));

  return {
    offices,
    validCoordsCount: validIdxSet.size,
    invalidCoordsCount: reasonByIdx.size,
    medianLat,
    medianLng,
    isRural,
    thresholdKm,
  };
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

export function cleanPostalAdminField(
  raw: string | null | undefined,
  fallback: string
): string {
  const s = (raw || '').trim();
  if (!s) return fallback;
  if (/^(na|n\/a|null|undefined|none|nil|-|divreportingcircle)$/i.test(s)) {
    return fallback;
  }
  return s;
}

function sanitizePincodeDetails(raw: PincodeDetails): PincodeDetails {
  const state = cleanPostalAdminField(raw.state, 'India');
  const district = cleanPostalAdminField(raw.district, state);
  const circle = cleanPostalAdminField(raw.circle, `${state} Circle`);
  const division = cleanPostalAdminField(raw.division, `${district} Division`);
  const rawRegion = (raw.region || '').trim();
  const region = /^divreportingcircle$/i.test(rawRegion)
    ? `${circle} (Direct Reporting)`
    : cleanPostalAdminField(rawRegion, circle);

  return {
    ...raw,
    state,
    district,
    circle,
    division,
    region,
    offices: (raw.offices || []).map((off) => ({
      ...off,
      name: cleanPostalAdminField(off.name, 'Post Office'),
      type: cleanPostalAdminField(off.type, 'BO'),
      delivery: cleanPostalAdminField(off.delivery, '')
    }))
  };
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
    return chunk[pin] ? sanitizePincodeDetails(chunk[pin]) : null;
  }

  try {
    const data = await import(`../data/pincodes/${prefix}.json`);
    const chunk = (data.default || data) as Record<string, PincodeDetails>;
    prefixCache.set(prefix, chunk);
    return chunk[pin] ? sanitizePincodeDetails(chunk[pin]) : null;
  } catch (error) {
    console.error(`Failed to load prefix chunk for ${prefix}`, error);
    return null;
  }
}

export function getPinEnrichedInfo(pin: string): PinEnrichedEntry | undefined {
  return pinIndexEnriched[pin];
}

/**
 * Returns the nearest N PIN codes ranked by validated coordinate Haversine distance.
 * Enforces a minimum of 2 valid office coordinates on BOTH the target PIN and neighbor PINs.
 */
export function getNearestPincodes(
  targetPin: string,
  centroidLat: number | null,
  centroidLng: number | null,
  validCoordsCount = 2,
  limit = 8
): NearbyPincodeItem[] {
  if (validCoordsCount < 2 || centroidLat == null || centroidLng == null) return [];

  const candidates: NearbyPincodeItem[] = [];
  for (const [pin, entry] of Object.entries(pinIndexEnriched)) {
    if (pin === targetPin) continue;
    if ((entry.vc ?? 0) < 2 || entry.lat == null || entry.lng == null) continue;
    if (Math.abs(entry.lat - centroidLat) > 1.5 || Math.abs(entry.lng - centroidLng) > 1.5) continue;
    const dist = haversineKm(centroidLat, centroidLng, entry.lat, entry.lng);
    candidates.push({
      pincode: pin,
      area: entry.a || pin,
      distanceKm: Math.round(dist * 10) / 10,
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
      area: pinIndexEnriched[p]?.a || dist.name,
    }));
}

/**
 * Computes location context & distances to District HQ and State Capital using ONLY validated coordinates.
 * Suppresses distance lines when the PIN is inside that city/town ("located in the state capital" / HQ town),
 * and avoids treating an arbitrary locality Head Office as the District HQ.
 */
export function getDistrictAndCapitalDistances(
  stateSlug: string,
  state: string,
  district: string,
  pinLat: number | null,
  pinLng: number | null,
  opts?: {
    pincode?: string;
    primaryArea?: string;
    isRural?: boolean;
    officeAreas?: string[];
  }
): {
  districtHqName: string | null;
  districtHqPin: string | null;
  distanceToDistrictKm: number | null;
  inDistrictHqTown: boolean;
  stateCapitalName: string | null;
  distanceToCapitalKm: number | null;
  inStateCapital: boolean;
} {
  const med = districtMedians[getDistrictKey(state, district)];
  const cap = STATE_CAPITALS[stateSlug];

  const distLower = (district || '').trim().toLowerCase();
  const areaLower = (opts?.primaryArea || '').trim().toLowerCase();
  const isRural = opts?.isRural ?? false;
  const officeAreasLower = (opts?.officeAreas || []).map((a) => a.trim().toLowerCase());

  // State Capital membership check
  let inStateCapital = false;
  let distanceToCapitalKm: number | null = null;
  const stateCapitalName = cap?.capital || null;

  if (cap) {
    const capLower = cap.capital.toLowerCase();
    const cityMatch = cap.cityDistricts?.includes(distLower) ?? false;
    const areaMatchesCap =
      !isRural &&
      (areaLower === capLower ||
        officeAreasLower.some((a) => a === capLower) ||
        (distLower === capLower && areaLower.includes(capLower)));

    if (pinLat != null && pinLng != null) {
      const rawCapDist = Math.round(haversineKm(pinLat, pinLng, cap.lat, cap.lng) * 10) / 10;
      if (cityMatch || areaMatchesCap || (!isRural && distLower === capLower && rawCapDist <= 15)) {
        inStateCapital = true;
      } else {
        distanceToCapitalKm = rawCapDist;
      }
    } else if (cityMatch || areaMatchesCap) {
      inStateCapital = true;
    }
  }

  // Verified District HQ check: only treat a district HO as HQ town if its cleaned name matches the district name
  const hqCityLower = (med?.hqCity || '').trim().toLowerCase();
  const hasVerifiedDistrictHq = Boolean(med?.hqName && hqCityLower && hqCityLower === distLower);

  const districtHqName = hasVerifiedDistrictHq ? med!.hqCity || district : null;
  const districtHqPin = hasVerifiedDistrictHq ? med!.hqPin : null;

  let inDistrictHqTown = false;
  let distanceToDistrictKm: number | null = null;

  if (hasVerifiedDistrictHq && med) {
    const sameTown =
      !isRural &&
      (opts?.pincode === med.hqPin ||
        areaLower === distLower ||
        officeAreasLower.some((a) => a === distLower));

    if (sameTown) {
      inDistrictHqTown = true;
    } else if (pinLat != null && pinLng != null) {
      const rawHqDist = Math.round(haversineKm(pinLat, pinLng, med.hqLat, med.hqLng) * 10) / 10;
      if (!isRural && rawHqDist <= 12 && inStateCapital) {
        inDistrictHqTown = true;
      } else {
        distanceToDistrictKm = rawHqDist;
      }
    }
  }

  return {
    districtHqName,
    districtHqPin,
    distanceToDistrictKm: inDistrictHqTown ? null : distanceToDistrictKm,
    inDistrictHqTown,
    stateCapitalName,
    distanceToCapitalKm: inStateCapital ? null : distanceToCapitalKm,
    inStateCapital,
  };
}

/**
 * Returns whitelisted indexable PIN codes from data/indexable_pins.json for sitemap generation.
 */
export function getIndexablePincodes(): string[] {
  return Array.from(whitelistedPinsSet)
    .filter((pin) => Boolean(pinIndexEnriched[pin]))
    .sort();
}
