# Site & Data Quality Audit — MyPincodes.in

**Audit Date:** December 5, 2026  
**Framework & Stack:** Astro 4.16 (`output: 'hybrid'`, `@astrojs/vercel/serverless` adapter) + Tailwind CSS 3.4, deployed on Vercel (`https://www.mypincodes.in`).  
**Primary Dataset:** `data/pincodes_raw.csv` (sourced from India Post Open Government Data, file mtime `2026-10-23`, columns: `CircleName`, `RegionName`, `DivisionName`, `OfficeName`, `Pincode`, `OfficeType`, `Delivery`, `District`, `StateName`, `Latitude`, `Longitude` — **Note:** no `Taluk` column exists in the raw CSV), pre-sharded into 71 prefix JSON files (`src/data/pincodes/11.json`–`85.json`), plus `src/data/states.json` (36) and `src/data/districts.json` (737).  
**Secondary Dataset (US):** `src/data/us/zipcodes/*.json` (100 prefix files, `41,488` ZIP codes) and `src/data/us/states.json` (`53` states/territories).

---

## 1. Page Inventory by Type

| Page Type / Route | Render Mode | Count | Notes / Status |
| :--- | :--- | ---: | :--- |
| Homepage (`/`) | Static (`prerender = true`) | 1 | Search hero, calculator highlights, featured guides, state grid, FAQ |
| India PIN Detail (`/pincode/[pincode]`) | SSR (`prerender = false`) | 19,300 | On-demand SSR; covers 157,126 post offices |
| India State Directory (`/state/[slug]`) | Static | 36 | Districts list + regional postal overview + FAQs |
| India District Directory (`/district/[stateSlug]/[districtSlug]`) | Static | 737 | PIN list + transit norms + addressing guidelines + FAQs |
| Guides (`/guides` + `/guides/[slug]`) | Static | 14 | 1 index + 13 postal/savings/logistics guides |
| Calculators & Tools | Static | 5 | `/speed-post-calculator`, `/international-postage-calculator`, `/post-office-schemes-calculator`, `/distance-calculator`, `/address-formatter` |
| Tariff Reference (`/speed-post-rates-chart`) | Static | 1 | Domestic Speed Post tariff tables + FAQs |
| National States Index (`/states`) | Static | 1 | 36 States/UTs + 9 postal zones table |
| Trust & Legal Pages | Static | 5 | `/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer` |
| US Portal (`/us`, `/us/states`, `/us/postage-calculator`, `/us/address-formatter`) | Static | 4 | Secondary USPS utility tools |
| US State Pages (`/us/state/[slug]`) | Static | 53 | Marked `noindex, follow` |
| US ZIP Pages (`/us/zip/[zipcode]`) | SSR (`prerender = false`) | 41,488 | Marked `noindex, follow` |
| JSON API Endpoints (`/api/v1/*`) | SSR | 4 | `pincode`, `search`, `states`, `verify` |

---

## 2. Near-Duplicate & Thin Template Risks

1. **`/pincode/[pincode]` (19,300 pages):** Uses a shared Astro template. While data values vary, `1,944` PINs contain only 1 office (`238` of which also have zero valid coordinates), and previously every PIN page injected identical boilerplate phrases, Bengaluru-hardcoded sample labels, and an auto-executed `₹47.20` calculator output.
2. **`/district/[stateSlug]/[districtSlug]` (737 pages) & `/state/[slug]` (36 pages):** Templated editorial blocks parameterized by district/state name and counts; acceptable when backed by rich district/state tables, but requires strict data accuracy.
3. **`/us/state/[slug]` (53 pages) & `/us/zip/[zipcode]` (41,488 pages):** Near-duplicate templates outside the core `.in` India focus. Already flagged `noindex, follow` to prevent index dilution; kept functional for users.
4. **Calculators (`/distance-calculator`, `/speed-post-calculator`):** Previously relied heavily on client-side JS widgets with thin static methodology/example blocks and broken `/src/data/pincodes/...` fetch paths.

---

## 3. Data Quality & Engineering Defects Identified

| Severity | Finding | Exact Metric / Impact |
| :---: | :--- | :--- |
| **Critical** | **Sub Offices mislabeled as Branch Offices** | `24,616` Sub Offices (`S.O`) have `type: "PO"` in JSON; template only checked `type === 'SO'`, labeling all `24,616` SOs as `"Branch Office (BO)"` and reporting `0` SOs. |
| **Critical** | **Malformed summary sentence** | Template produced `"Network includes 1 Head Office(s), ."` when intermediate office counts were zero. |
| **Critical** | **Corrupted / Out-of-District Coordinates** | Across `157,126` offices: `13,515` missing coords, `2` outside India bounds (`lat 6.5–37.5, lon 68–98`), and `28,099` offices **`> 50 km`** from their district median coordinate (e.g., Delhi `110073` pointing `1,421 km` away). Only `17,808` PINs have `>= 1` valid coordinate; `1,492` PINs have zero valid coordinates. |
| **High** | **Fake coordinate placeholder text** | Offices missing coordinates displayed `"Verified Geographic Grid"` instead of `"Location not available"`. |
| **High** | **Hardcoded Bengaluru label & Speed Post output** | `AddressFormatter.astro` defaulted SSR label preview to Bengaluru (`560038`) / `"Rahul Sharma"` even on other PIN pages; `SpeedPostCalculator.astro` auto-displayed `₹47.20` on page load. |
| **High** | **Misleading `"Official"` claims** | Multiple headings/badges used `"Official India Post..."` / `"Official Tariff"` without independent disclaimers or `indiapost.gov.in` links. |
| **High** | **Broken DistanceCalculator production fetch** | `DistanceCalculator.astro` fetched `/src/data/pincodes/${prefix}.json`, which 404s in production and falls back to coarse zone centroids. `SpeedPostCalculator.astro` ignored Origin/Destination PIN inputs. |
| **High** | **Soft-404 Redirects for invalid PINs/ZIPs** | Invalid `/pincode/...` and `/us/zip/...` returned `302` redirects to `/` or `/us` instead of proper HTTP `404` status codes (`404.astro` missing). |

---

## 4. Indexing Allocation (Task 4 Quality Gate)

Quality score gate (`MIN_INDEXABLE_QUALITY_SCORE = 75` out of 100, evaluated from office count, validated India coordinates within 50 km of district median, nearby coordinate PINs, metadata completeness, and unique generated prose length):

| Category | Indexable | Noindex (`noindex, follow`) | Total |
| :--- | ---: | ---: | ---: |
| **India PIN Pages (`/pincode/[pin]`)** | **16,097** | **3,203** | **19,300** |
| **India Districts (`/district/...`)** | 737 | 0 | 737 |
| **India States (`/state/...`)** | 36 | 0 | 36 |
| **Static Hubs, Tools, Guides & Legal** | 26 | 0 | 26 |
| **US State Pages (`/us/state/...`)** | 0 | 53 | 53 |
| **US ZIP Pages (`/us/zip/...`)** | 0 | 41,488 | 41,488 |
| **404 Error / Invalid PIN Pages** | 0 | All | Dynamic |
| **Total Sitemap (`sitemap.xml`) URLs** | **16,896** | Excluded | `< 50,000` (single valid `<urlset>`) |
