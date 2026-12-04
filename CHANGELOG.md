# Changelog

All notable changes to **MyPincodes.in** are documented in this file.

## [Unreleased] - 2026-12-05

### Added
- Created `AUDIT.md` documenting dataset structure, route inventory, near-duplicate template risks, and exact data quality defect metrics across 19,300 PINs and 157,126 offices.
- Created `scripts/build_postal_metadata.py` generating `src/data/district_medians.json` and `src/data/pin_index_enriched.json`.
- Created `src/pages/404.astro` and proper HTTP `404` status responses on invalid `/pincode/[pincode]` and `/us/zip/[zipcode]` requests.

### Fixed
- **Task 2 (Data Errors):** Normalized Sub Office (`S.O` / `PO`) categories cleanly; fixed singular/plural network summary formatting; validated coordinates against India bounds (`6.5–37.5`, `68–98`) and 50 km district median distance threshold; replaced `"Verified Geographic Grid"` placeholder with `"Location not available"`; eliminated hardcoded Bengaluru address sample and auto-displayed Speed Post result on PIN pages.
- **Task 3 (Unique PIN Pages):** Added localized data-driven narrative summaries, computed distances to District HQ and State Capital, 6–8 coordinate-nearest nearby PINs with area names & distances, district peer PINs with area names, dynamic data-driven FAQs, `Home > State > District > PIN` breadcrumbs + `BreadcrumbList` & `FAQPage` JSON-LD, data.gov.in source attribution, and "Report a data error" link.
- **Task 4 (Indexing Control):** Added deterministic quality score gating (`MIN_INDEXABLE_QUALITY_SCORE = 75`) marking `16,097` high-value PIN pages indexable and `3,203` thin PIN pages `noindex, follow`; updated `sitemap.xml.ts` with `lastmod` and 50k auto-split support; enforced unique self-referencing canonicals and 150–160 char meta descriptions.
- **Task 5 (Affiliation Clarity):** Removed misleading `"Official ..."` claims across navbar, footer, calculators, rate charts, and directories; added explicit site-wide non-affiliation disclaimer in `Footer.astro`; added `indiapost.gov.in` source links and `Last verified: October 2026` labels beside tariff and rate schedules.
- **Task 6 (Calculator Utility & Transparency):** Fixed `DistanceCalculator.astro` to query `/api/v1/pincode` with validated coordinates and wired `SpeedPostCalculator.astro` PIN inputs to real Haversine auto-tiering; added input validation/error banners, `"How this is calculated"` formulas/assumptions, 4 code-computed worked examples, `Last verified` + `indiapost.gov.in` sources, and 300+ word usage/pitfall guides across all 4 calculators (Speed Post, International EMS, PIN-to-PIN Distance, Small Savings Schemes).
- **Task 7 (Guides, Template & Content Plan):** Reviewed all 12 existing `/guides/*` articles, added visible `Last updated` badges and Ministry of Finance / India Post / UPU / RBI source citations, marked unverified quarterly rates/thresholds/statistics with explicit `TODO` verification comments, created reusable `src/components/GuideLayout.astro` (with author byline box, last updated date, TOC, related guides, and sources list), and created `CONTENT_PLAN.md` outlining 26 original planned guides.
- **Task 8 (Trust & Legal Pages):** Rewrote `/about`, `/contact`, `/privacy-policy`, `/terms`, and `/disclaimer` with real E-E-A-T structure, `{{OWNER_NAME}}`, `{{CONTACT_EMAIL}}`, and `{{BUSINESS_ADDRESS_OPTIONAL}}` placeholders; added query-param prefilling on `/contact` linked from every PIN page's `"Report a data error"` link; updated Privacy Policy with GA4, AdSense opt-out (`https://adssettings.google.com`), and Indian IT Act / DPDP Act 2023 disclosures.
- **Task 9 (Technical Quality & AdSense Prep):** Compressed `hero-banner.jpg` (493.5 KB -> 68.1 KB) and `logo.png` (56.5 KB -> 13.8 KB); added explicit `width`, `height`, `loading="lazy"`, and `decoding="async"` image attributes to prevent CLS; added `Organization` + `WebSite` (`SearchAction`) JSON-LD to homepage; verified zero broken internal links or interstitial/popup patterns; replaced `/ads.txt` with `# placeholder`, gated AdSense script on `PUBLIC_ADSENSE_CLIENT`/`NEXT_PUBLIC_ADSENSE_CLIENT` (plus `!noindex`), created reusable inactive `AdSlot.astro`, and added `README.md`.

