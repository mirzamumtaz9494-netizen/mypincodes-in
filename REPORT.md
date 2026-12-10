# MyPincodes.in Remediation & Indexing Report

Generated: 2026-12-10

---

## 1. PIN & Directory Indexing Status

Dynamic `/pincode/[pincode]` pages are now strictly gated by the manual whitelist file [`data/indexable_pins.json`](file:///d:/other/myworks/passive/Websites/pincode-in/data/indexable_pins.json). Only PIN codes explicitly added to that whitelist file are indexable and included in `sitemap.xml`; every other PIN renders `<meta name="robots" content="noindex, follow">`.

| Route / Group | Total Pages | Indexable Count | `noindex, follow` Count | Included in `sitemap.xml` | Reason / Policy |
|---|---:|---:|---:|---|---|
| `/pincode/[pincode]` | 19,300 | **6** *(manual whitelist: `110001`, `400001`, `500001`, `560001`, `600001`, `700001`)* | **19,294** | Whitelisted PINs only (`6`) | Prevent thin/templated mass indexing; only curated PINs in `data/indexable_pins.json` are indexable |
| `/state/[slug]` | 36 | 0 | 36 | Excluded | Boilerplate shared across all 36 states; `< 150` unique intro words per state |
| `/district/[stateSlug]/[districtSlug]` | 737 | 0 | 737 | Excluded | Boilerplate shared across all 737 districts; `< 150` unique intro words per district |
| Finance Guides (`SSY`, `POMIS`, `SCSS`, `PPF vs NSC`) | 4 | 0 | 4 | Excluded | Marked `noindex` until owner verifies rates, limits, tax rules, and fills author placeholders |
| Postal / Logistics Guides (`/guides/*`) | 8 | 8 | 0 | Included (`8`) | Indexable with `<AuthorByline />` (`Teqdeepseek Management`) and source links |
| Core Tools, Calculators, Directory Hubs & Trust Pages | 14 | 14 | 0 | Included (`14`) | Homepage, `/states`, `/guides`, 6 calculators/tools, 5 trust pages (`/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`) |
| US Directory (`/us/state/[slug]`, `/us/zip/[zipcode]`) | Dynamic / 51 states | 0 | All | Excluded | Programmatic US templates kept `noindex, follow` |

**Current `sitemap.xml` URL total:** **28** URLs (verified from built `.vercel/output/static/sitemap.xml`).

---

## 2. Coordinate Validation & Invalid Offices Removed

Validation script [`scripts/build_postal_metadata.py`](file:///d:/other/myworks/passive/Websites/pincode-in/scripts/build_postal_metadata.py) and runtime utility [`src/utils/postalData.ts`](file:///d:/other/myworks/passive/Websites/pincode-in/src/utils/postalData.ts) apply per-PIN median clustering:
- Reject coordinates outside India bounds (`6.5°–37.5° N`, `68.0°–98.0° E`) or `> 50 km` from the district median.
- Compute the PIN's median latitude/longitude (resolving even-count dual-cluster splits such as `500001` against the validated cluster/district median).
- Mark any office `> 10 km` from the PIN median (urban PINs with at least one `HO` or `SO`) or `> 25 km` from the PIN median (rural `BO`-only PINs) as invalid.
- Exclude invalid coordinates from table map links (`Location not available`), PIN centroids, Nearby PIN calculations, District HQ distances, State Capital distances, and `/api/v1/pincode`.

| Coordinate Metric | Count |
|---|---:|
| Total post offices in dataset | 157,126 |
| Offices missing raw coordinates | 13,515 |
| Offices with raw coordinates | 143,611 |
| **Valid office coordinates kept** | **95,465** |
| **Offices with invalid coordinates removed** | **48,146** |
| — Removed: `> 50 km` from district median | 28,099 |
| — Removed: `> 10 km` from per-PIN median (initial pass) | 19,245 |
| — Removed: `> 10 km` from per-PIN median (final pass) | 800 |
| — Removed: outside India geographic bounds | 2 |

### Nearby PIN Eligibility (`>= 2` Valid Office Coordinates Required)
- PINs with `>= 2` valid office coordinates (Nearby PINs section shown): **13,687**
- PINs with `< 2` valid office coordinates (Nearby PINs section hidden): **5,613**

### Verification Case: `500001` (Hyderabad G.P.O.)
- Kept valid offices (`<= 10 km` urban threshold around cluster median `17.38745, 78.47075`):
  - `Seetharampet S.O` (`17.3818, 78.4652`)
  - `Hyderabad G.P.O.` (`17.3931, 78.4763`)
- Flagged & excluded invalid coordinates:
  - `Moazzampura S.O` (`17.6556, 78.752` — `gt_10km_pin_median`)
  - `State Bank Of Hyderabad S.O` (`17.6623, 78.7988` — `gt_10km_pin_median`)
- Heading deduplicated: `Hyderabad, Telangana` (previously rendered `Hyderabad, Hyderabad, Telangana`).
- Distance summary updated: shows `Located in the state capital` (`Hyderabad`) instead of `20.7 km from Khairatabad H.O (District HQ)` and `20.6 km from state capital Hyderabad`.

---

## 3. List of Pages Where Text Still Looks Duplicated

1. **`/pincode/[pincode]` (`19,300` programmatic routes)** — Now protected by `noindex, follow` (outside `data/indexable_pins.json`). While office breakdowns, locality badges, coordinates, Nearby PINs, and FAQs are data-driven, every PIN page still shares the same overall page layout, PIN architecture breakdown prose, Speed Post estimator prompt, address formatter shell, and boilerplate sentence templates across thousands of PINs—especially single-office (`oc = 1`) or zero-coordinate (`vc = 0`) rural PINs.
2. **`/district/[stateSlug]/[districtSlug]` (`737` prerendered routes, now `noindex`)** — All 737 pages share the exact same introductory summary sentences, Speed Post delivery norm copy, and FAQ phrasing with only `{district.name}`, `{district.state}`, and counts swapped in.
3. **`/state/[slug]` (`36` prerendered routes, now `noindex`)** — All 36 state/UT pages share the identical overview copy and 3 FAQ templates with only state names and aggregate counts substituted.
4. **`/us/state/[slug]` (`51` states) and `/us/zip/[zipcode]` (dynamic US ZIP routes, `noindex`)** — Programmatic US directory pages sharing boilerplate headings and postal intro copy.
5. **Guides & Rate Reference Overlap (4 Finance Guides Marked `noindex`)** —
   - `/guides/sukanya-samriddhi-yojana-ssy-guide-2026`, `/guides/post-office-monthly-income-scheme-pomis-guide`, `/guides/senior-citizen-savings-scheme-scss-guide-2026`, and `/guides/public-provident-fund-vs-national-savings-certificate` currently share uniform section scaffolding and have been marked `noindex` until quarterly interest rates and tax rules are manually verified.
   - `/speed-post-calculator`, `/speed-post-rates-chart`, and the Speed Post section on `/pincode/[pincode]` share overlapping tariff slab and weight-bracket explanation text.
