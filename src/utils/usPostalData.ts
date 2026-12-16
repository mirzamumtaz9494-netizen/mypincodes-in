import usStatesList from '../data/us/states.json';

export interface USPlace {
  name: string;
  county: string;
  lat?: number;
  lng?: number;
}

export interface USZipDetails {
  zip: string;
  city: string;
  state: string;
  stateCode: string;
  county: string;
  places: USPlace[];
}

export interface USStateSummary {
  name: string;
  code: string;
  slug: string;
  countiesCount: number;
  zipcodesCount: number;
}

export function getAllUSStates(): USStateSummary[] {
  return usStatesList as USStateSummary[];
}

export function getUSStateBySlug(slug: string): USStateSummary | undefined {
  return (usStatesList as USStateSummary[]).find((s) => s.slug === slug);
}

export function getUSStateByCode(code: string): USStateSummary | undefined {
  return (usStatesList as USStateSummary[]).find((s) => s.code.toUpperCase() === code.toUpperCase());
}

function cleanUSField(val: string | null | undefined, fallback = ''): string {
  const s = (val || '').trim();
  if (!s || /^(na|n\/a|null|undefined|none)$/i.test(s)) return fallback;
  return s;
}

function sanitizeUSZipDetails(raw: USZipDetails): USZipDetails {
  const city = cleanUSField(raw.city, `ZIP ${raw.zip}`);
  const stateCode = cleanUSField(raw.stateCode, '');
  const stateFallback = stateCode ? getUSStateByCode(stateCode)?.name || stateCode : 'United States';
  const state = cleanUSField(raw.state, stateFallback);
  const county = cleanUSField(raw.county, '');
  return {
    zip: raw.zip,
    city,
    state,
    stateCode,
    county,
    places: (raw.places || []).map((pl) => ({
      ...pl,
      name: cleanUSField(pl.name, city),
      county: cleanUSField(pl.county, county)
    }))
  };
}

// In-memory cache for loaded US prefix files
const usPrefixCache: Map<string, Record<string, USZipDetails>> = new Map();

export async function getUSZipData(zip: string): Promise<USZipDetails | null> {
  if (!zip || zip.length !== 5 || !/^\d{5}$/.test(zip)) {
    return null;
  }

  const prefix = zip.substring(0, 2);

  if (usPrefixCache.has(prefix)) {
    const chunk = usPrefixCache.get(prefix)!;
    return chunk[zip] ? sanitizeUSZipDetails(chunk[zip]) : null;
  }

  try {
    const data = await import(`../data/us/zipcodes/${prefix}.json`);
    const chunk = (data.default || data) as Record<string, USZipDetails>;
    usPrefixCache.set(prefix, chunk);
    return chunk[zip] ? sanitizeUSZipDetails(chunk[zip]) : null;
  } catch (error) {
    console.error(`Failed to load US prefix chunk for ${prefix}`, error);
    return null;
  }
}
