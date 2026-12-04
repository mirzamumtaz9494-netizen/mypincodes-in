import json
import math
import os
import statistics

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDIR = os.path.join(BASE, 'src', 'data', 'pincodes')
OUT_DIR = os.path.join(BASE, 'src', 'data')

def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2) ** 2
    )
    return 2.0 * R * math.asin(math.sqrt(a))

def is_in_india_bounds(lat: float, lng: float) -> bool:
    return 6.5 <= lat <= 37.5 and 68.0 <= lng <= 98.0

def normalize_office_type(raw_type: str, name: str) -> str:
    """Derive HO, SO, or BO accurately from type field or office name suffix."""
    t = (raw_type or '').strip().upper()
    nl = (name or '').strip().lower()
    if nl.endswith('h.o') or nl.endswith('h.o.') or nl.endswith('g.p.o') or nl.endswith('g.p.o.') or ' h.o' in nl[-6:] or nl.endswith(' ho') or nl.endswith(' gpo'):
        return 'HO'
    if nl.endswith('s.o') or nl.endswith('s.o.') or ' s.o' in nl[-6:] or nl.endswith(' so'):
        return 'SO'
    if nl.endswith('b.o') or nl.endswith('b.o.') or ' b.o' in nl[-6:] or nl.endswith(' bo'):
        return 'BO'
    if t == 'HO':
        return 'HO'
    if t in ('SO', 'PO'):
        return 'SO'
    if t == 'BO':
        return 'BO'
    return 'BO'

def clean_area_name(office_name: str) -> str:
    """Extract clean locality name from an office name."""
    s = (office_name or '').strip()
    for suffix in [' G.P.O.', ' G.P.O', ' H.O.', ' H.O', ' S.O.', ' S.O', ' B.O.', ' B.O', ' GPO', ' HO', ' SO', ' BO']:
        if s.lower().endswith(suffix.lower()):
            s = s[: -len(suffix)].strip()
            break
    return s or (office_name or '').strip()

def main():
    all_pins = {}
    district_coords = {}

    for fn in sorted(os.listdir(PDIR)):
        if not fn.endswith('.json'):
            continue
        with open(os.path.join(PDIR, fn), 'r', encoding='utf-8') as f:
            chunk = json.load(f)
        for pin, pdata in chunk.items():
            all_pins[pin] = pdata
            dkey = f"{pdata.get('state', '').strip().lower()}|{pdata.get('district', '').strip().lower()}"
            for off in pdata.get('offices', []):
                lat, lng = off.get('lat'), off.get('lng')
                if lat is not None and lng is not None:
                    try:
                        latf, lngf = float(lat), float(lng)
                        if latf != 0 and lngf != 0 and is_in_india_bounds(latf, lngf):
                            district_coords.setdefault(dkey, []).append((latf, lngf))
                    except (ValueError, TypeError):
                        pass

    district_medians = {}
    for dkey, coords in district_coords.items():
        med_lat = round(statistics.median([c[0] for c in coords]), 6)
        med_lng = round(statistics.median([c[1] for c in coords]), 6)
        district_medians[dkey] = {
            'lat': med_lat,
            'lng': med_lng,
            'hqLat': med_lat,
            'hqLng': med_lng,
            'hqName': None,
            'hqPin': None,
        }

    # Find each district's Head Office (HO/GPO) with valid coordinate if available
    for pin, pdata in all_pins.items():
        dkey = f"{pdata.get('state', '').strip().lower()}|{pdata.get('district', '').strip().lower()}"
        med = district_medians.get(dkey)
        for off in pdata.get('offices', []):
            otype = normalize_office_type(off.get('type', ''), off.get('name', ''))
            if otype == 'HO':
                lat, lng = off.get('lat'), off.get('lng')
                if lat is not None and lng is not None:
                    try:
                        latf, lngf = float(lat), float(lng)
                        if is_in_india_bounds(latf, lngf) and (not med or haversine(latf, lngf, med['lat'], med['lng']) <= 50.0):
                            if dkey in district_medians and district_medians[dkey]['hqName'] is None:
                                district_medians[dkey]['hqLat'] = round(latf, 6)
                                district_medians[dkey]['hqLng'] = round(lngf, 6)
                                district_medians[dkey]['hqName'] = off.get('name', '').strip()
                                district_medians[dkey]['hqPin'] = pin
                    except (ValueError, TypeError):
                        pass

    # Pre-validate coordinates for every PIN and count district peers
    pin_valid_coords = {}
    valid_pins_per_dist = {}
    for pin, pdata in all_pins.items():
        dkey = f"{pdata.get('state', '').strip().lower()}|{pdata.get('district', '').strip().lower()}"
        med = district_medians.get(dkey)
        valid_list = []
        for off in pdata.get('offices', []):
            lat, lng = off.get('lat'), off.get('lng')
            if lat is not None and lng is not None:
                try:
                    latf, lngf = float(lat), float(lng)
                    if latf != 0 and lngf != 0 and is_in_india_bounds(latf, lngf):
                        if not med or haversine(latf, lngf, med['lat'], med['lng']) <= 50.0:
                            valid_list.append((latf, lngf))
                except (ValueError, TypeError):
                    pass
        pin_valid_coords[pin] = valid_list
        if valid_list:
            valid_pins_per_dist[dkey] = valid_pins_per_dist.get(dkey, 0) + 1

    # Compute enriched metadata + deterministic quality score matching TypeScript runtime logic
    pin_enriched = {}
    indexable_count = 0
    noindex_count = 0

    for pin, pdata in sorted(all_pins.items()):
        offs = pdata.get('offices', [])
        dkey = f"{pdata.get('state', '').strip().lower()}|{pdata.get('district', '').strip().lower()}"
        vlist = pin_valid_coords[pin]
        vc = len(vlist)

        centroid_lat = round(statistics.median([c[0] for c in vlist]), 5) if vc > 0 else None
        centroid_lng = round(statistics.median([c[1] for c in vlist]), 5) if vc > 0 else None

        # Primary locality name: prefer HO, then SO, then first office
        sorted_offs = sorted(
            offs,
            key=lambda o: {'HO': 0, 'SO': 1, 'BO': 2}.get(normalize_office_type(o.get('type', ''), o.get('name', '')), 3)
        )
        primary_area = clean_area_name(sorted_offs[0].get('name', '')) if sorted_offs else pdata.get('district', '')

        # Compute quality score (out of 100, threshold >= 75)
        n = len(offs)
        score = 0
        if n >= 4:
            score += 30
        elif n >= 2:
            score += 20
        else:
            score += 10

        if vc >= 2:
            score += 30
        elif vc == 1:
            score += 25

        peers = valid_pins_per_dist.get(dkey, 0)
        if vc > 0 and peers >= 6:
            score += 20
        elif peers >= 3:
            score += 10

        has_meta = bool(pdata.get('division') and pdata.get('region') and pdata.get('circle') and pdata.get('district'))
        if has_meta:
            score += 10

        unique_names = len(set(o.get('name', '').strip() for o in offs))
        if unique_names >= 2:
            score += 10
        elif vc >= 1:
            score += 5

        if score >= 75:
            indexable_count += 1
        else:
            noindex_count += 1

        pin_enriched[pin] = {
            'a': primary_area,
            'lat': centroid_lat,
            'lng': centroid_lng,
            'vc': vc,
            'oc': n,
            'q': score,
        }

    with open(os.path.join(OUT_DIR, 'district_medians.json'), 'w', encoding='utf-8') as f:
        json.dump(district_medians, f, ensure_ascii=False, separators=(',', ':'))

    with open(os.path.join(OUT_DIR, 'pin_index_enriched.json'), 'w', encoding='utf-8') as f:
        json.dump(pin_enriched, f, ensure_ascii=False, separators=(',', ':'))

    print(f"Generated district_medians.json ({len(district_medians)} districts)")
    print(f"Generated pin_index_enriched.json ({len(pin_enriched)} PINs)")
    print(f"Indexable (q >= 75): {indexable_count} | Noindex (q < 75): {noindex_count}")

if __name__ == '__main__':
    main()
