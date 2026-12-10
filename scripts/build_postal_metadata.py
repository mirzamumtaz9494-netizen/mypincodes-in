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
    if (
        nl.endswith('h.o')
        or nl.endswith('h.o.')
        or nl.endswith('g.p.o')
        or nl.endswith('g.p.o.')
        or ' h.o' in nl[-6:]
        or nl.endswith(' ho')
        or nl.endswith(' gpo')
    ):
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
    for suffix in [
        ' G.P.O.',
        ' G.P.O',
        ' H.O.',
        ' H.O',
        ' S.O.',
        ' S.O',
        ' B.O.',
        ' B.O',
        ' GPO',
        ' HO',
        ' SO',
        ' BO',
    ]:
        if s.lower().endswith(suffix.lower()):
            s = s[: -len(suffix)].strip()
            break
    return s or (office_name or '').strip()


def is_rural_pin(offices: list) -> bool:
    """A PIN is treated as rural if all its offices are Branch Offices (BO)."""
    if not offices:
        return True
    for off in offices:
        otype = normalize_office_type(off.get('type', ''), off.get('name', ''))
        if otype in ('HO', 'SO'):
            return False
    return True


def validate_pin_coordinates(offices: list, district_med: dict | None):
    """
    Validate office coordinates for a single PIN:
    1) Reject zero/non-numeric/out-of-India bounds (lat 6.5-37.5, lng 68-98)
       or > 50 km from district median.
    2) Compute the PIN's median lat/long. When even counts split into two clusters
       (like 500001 having 2 valid offices ~17.39,78.47 and 2 outliers ~17.66,78.77),
       select the cluster supported by the largest coherent group / closest to district median.
    3) Mark any office > 10 km (urban) or > 25 km (rural) from the PIN median as invalid.
    Returns (valid_entries, invalid_entries, pin_med_lat, pin_med_lng, threshold_km, is_rural).
    """
    rural = is_rural_pin(offices)
    threshold_km = 25.0 if rural else 10.0

    # Collect candidates that pass basic bounds & gross district sanity check
    in_bounds = []
    invalid_records = []

    for idx, off in enumerate(offices):
        lat, lng = off.get('lat'), off.get('lng')
        if lat is None or lng is None:
            continue
        try:
            latf, lngf = float(lat), float(lng)
        except (ValueError, TypeError):
            invalid_records.append((idx, off, 'non_numeric'))
            continue

        if latf == 0 or lngf == 0 or not is_in_india_bounds(latf, lngf):
            invalid_records.append((idx, off, 'out_of_india_bounds'))
            continue

        if district_med and haversine(latf, lngf, district_med['lat'], district_med['lng']) > 50.0:
            invalid_records.append((idx, off, 'gt_50km_district_median'))
            continue

        in_bounds.append((idx, off, latf, lngf))

    if not in_bounds:
        return [], invalid_records, None, None, threshold_km, rural

    # Compute robust median anchor for the PIN
    if len(in_bounds) == 1:
        anchor_lat, anchor_lng = in_bounds[0][2], in_bounds[0][3]
    else:
        raw_med_lat = statistics.median([c[2] for c in in_bounds])
        raw_med_lng = statistics.median([c[3] for c in in_bounds])

        # Check if raw axis median has every candidate split > threshold (even split case)
        within_raw = [
            c for c in in_bounds if haversine(c[2], c[3], raw_med_lat, raw_med_lng) <= threshold_km
        ]
        if within_raw and (len(within_raw) > len(in_bounds) / 2 or len(in_bounds) % 2 == 1):
            anchor_lat, anchor_lng = raw_med_lat, raw_med_lng
        else:
            # Find the best cluster anchor: max neighbors within threshold,
            # breaking ties by distance to district median (or first office order).
            best_cand = None
            best_key = None
            for c in in_bounds:
                neighbors = [
                    o for o in in_bounds if haversine(c[2], c[3], o[2], o[3]) <= threshold_km
                ]
                dist_to_dmed = (
                    haversine(c[2], c[3], district_med['lat'], district_med['lng'])
                    if district_med
                    else 0.0
                )
                # Prefer larger coherent cluster, then smaller distance to district median
                score_key = (-len(neighbors), round(dist_to_dmed, 4))
                if best_key is None or score_key < best_key:
                    best_key = score_key
                    best_cand = c
            cluster = [
                o
                for o in in_bounds
                if haversine(best_cand[2], best_cand[3], o[2], o[3]) <= threshold_km
            ]
            anchor_lat = statistics.median([o[2] for o in cluster])
            anchor_lng = statistics.median([o[3] for o in cluster])

    valid_entries = []
    for idx, off, latf, lngf in in_bounds:
        d_pin = haversine(latf, lngf, anchor_lat, anchor_lng)
        if d_pin <= threshold_km:
            valid_entries.append((idx, off, latf, lngf))
        else:
            invalid_records.append((idx, off, f'gt_{int(threshold_km)}km_pin_median'))

    if not valid_entries:
        return [], invalid_records, None, None, threshold_km, rural

    # Final median strictly over valid entries only
    pin_med_lat = round(statistics.median([c[2] for c in valid_entries]), 5)
    pin_med_lng = round(statistics.median([c[3] for c in valid_entries]), 5)

    # Re-verify against final median so display and distance share exact same filter
    final_valid = []
    for idx, off, latf, lngf in valid_entries:
        if haversine(latf, lngf, pin_med_lat, pin_med_lng) <= threshold_km:
            final_valid.append((idx, off, latf, lngf))
        else:
            invalid_records.append((idx, off, f'gt_{int(threshold_km)}km_pin_median_final'))

    if not final_valid:
        return [], invalid_records, None, None, threshold_km, rural

    pin_med_lat = round(statistics.median([c[2] for c in final_valid]), 5)
    pin_med_lng = round(statistics.median([c[3] for c in final_valid]), 5)
    return final_valid, invalid_records, pin_med_lat, pin_med_lng, threshold_km, rural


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
            'hqCity': None,
            'hqPin': None,
        }

    # Validate every PIN's offices using per-PIN median rules
    pin_validations = {}
    valid_pins_per_dist = {}
    total_offices = 0
    total_with_raw_coords = 0
    total_valid_coords = 0
    invalid_breakdown = {}
    hq_candidates = {}

    for pin, pdata in sorted(all_pins.items()):
        offs = pdata.get('offices', [])
        total_offices += len(offs)
        for off in offs:
            if off.get('lat') is not None and off.get('lng') is not None:
                total_with_raw_coords += 1

        dkey = f"{pdata.get('state', '').strip().lower()}|{pdata.get('district', '').strip().lower()}"
        dmed = district_medians.get(dkey)
        district_name_lower = pdata.get('district', '').strip().lower()

        valid_entries, invalid_records, p_lat, p_lng, thresh_km, is_rural = validate_pin_coordinates(
            offs, dmed
        )
        pin_validations[pin] = (valid_entries, invalid_records, p_lat, p_lng, thresh_km, is_rural)
        total_valid_coords += len(valid_entries)

        for _, _, reason in invalid_records:
            invalid_breakdown[reason] = invalid_breakdown.get(reason, 0) + 1

        if valid_entries:
            valid_pins_per_dist[dkey] = valid_pins_per_dist.get(dkey, 0) + 1

        # Evaluate validated HO/GPO candidates for District HQ
        for _, off, latf, lngf in valid_entries:
            otype = normalize_office_type(off.get('type', ''), off.get('name', ''))
            if otype == 'HO':
                area_clean = clean_area_name(off.get('name', ''))
                area_lower = area_clean.lower()
                off_name_lower = off.get('name', '').strip().lower()
                # Higher priority if office area directly matches district name
                match_score = 0
                if area_lower == district_name_lower:
                    match_score += 100
                elif district_name_lower and (
                    district_name_lower in area_lower or area_lower in district_name_lower
                ):
                    match_score += 50
                if 'g.p.o' in off_name_lower or 'gpo' in off_name_lower:
                    match_score += 20
                dist_dmed = (
                    haversine(latf, lngf, dmed['lat'], dmed['lng']) if dmed else 9999.0
                )
                hq_candidates.setdefault(dkey, []).append(
                    (-match_score, round(dist_dmed, 4), pin, off.get('name', '').strip(), area_clean, latf, lngf)
                )

    for dkey, cands in hq_candidates.items():
        if dkey in district_medians and cands:
            cands.sort()
            _, _, best_pin, best_name, best_city, best_lat, best_lng = cands[0]
            district_medians[dkey]['hqLat'] = round(best_lat, 6)
            district_medians[dkey]['hqLng'] = round(best_lng, 6)
            district_medians[dkey]['hqName'] = best_name
            district_medians[dkey]['hqCity'] = best_city
            district_medians[dkey]['hqPin'] = best_pin

    # Load manual whitelist if present
    whitelist_path = os.path.join(BASE, 'data', 'indexable_pins.json')
    whitelisted_pins = set()
    if os.path.exists(whitelist_path):
        try:
            with open(whitelist_path, 'r', encoding='utf-8') as wf:
                wl = json.load(wf)
            if isinstance(wl, list):
                whitelisted_pins = {str(p).strip() for p in wl if str(p).strip().isdigit()}
        except Exception:
            pass

    pin_enriched = {}
    pins_with_2plus_valid = 0

    for pin, pdata in sorted(all_pins.items()):
        offs = pdata.get('offices', [])
        valid_entries, invalid_records, p_lat, p_lng, thresh_km, is_rural = pin_validations[pin]
        vc = len(valid_entries)
        if vc >= 2:
            pins_with_2plus_valid += 1

        # Primary locality name: prefer HO, then SO, then first office
        sorted_offs = sorted(
            offs,
            key=lambda o: {
                'HO': 0,
                'SO': 1,
                'BO': 2,
            }.get(normalize_office_type(o.get('type', ''), o.get('name', '')), 3),
        )
        primary_area = (
            clean_area_name(sorted_offs[0].get('name', ''))
            if sorted_offs
            else pdata.get('district', '')
        )

        pin_enriched[pin] = {
            'a': primary_area,
            'lat': p_lat,
            'lng': p_lng,
            'vc': vc,
            'oc': len(offs),
            'r': 1 if is_rural else 0,
            'inv': len(invalid_records),
        }

    with open(os.path.join(OUT_DIR, 'district_medians.json'), 'w', encoding='utf-8') as f:
        json.dump(district_medians, f, ensure_ascii=False, separators=(',', ':'))

    with open(os.path.join(OUT_DIR, 'pin_index_enriched.json'), 'w', encoding='utf-8') as f:
        json.dump(pin_enriched, f, ensure_ascii=False, separators=(',', ':'))

    total_invalid = sum(invalid_breakdown.values())
    print(f"Total PINs: {len(pin_enriched)}")
    print(f"Total Offices: {total_offices}")
    print(f"Offices with raw coordinates: {total_with_raw_coords}")
    print(f"Valid office coordinates kept: {total_valid_coords}")
    print(f"Invalid office coordinates flagged & excluded: {total_invalid}")
    print(f"Invalid breakdown: {json.dumps(invalid_breakdown)}")
    print(f"PINs with >=2 valid coordinates (eligible for Nearby PINs): {pins_with_2plus_valid}")
    print(f"PINs with <2 valid coordinates (Nearby PINs hidden): {len(pin_enriched) - pins_with_2plus_valid}")
    print(f"Whitelisted indexable PINs: {len(whitelisted_pins)}")

    # Print sample diagnostic for 500001
    if '500001' in pin_validations:
        ve, ir, plat, plng, tk, rur = pin_validations['500001']
        print("\nDiagnostic for 500001:")
        print(f"  is_rural={rur}, threshold={tk}km, median=({plat}, {plng}), valid={len(ve)}, invalid={len(ir)}")
        for _, off, latf, lngf in ve:
            print(f"  VALID: {off.get('name')} ({latf}, {lngf})")
        for _, off, reason in ir:
            print(f"  INVALID [{reason}]: {off.get('name')} ({off.get('lat')}, {off.get('lng')})")
        print(f"  Hyderabad HQ: {district_medians.get('telangana|hyderabad')}")


if __name__ == '__main__':
    main()
