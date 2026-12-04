# AdSense Re-Review & Launch Readiness Checklist — MyPincodes.in

This checklist tracks all remaining manual actions you must complete before re-applying for Google AdSense, along with the final automated self-check results.

---

## 1. Manual Actions Required Before Re-Applying

### A. Fill Ownership & Contact Placeholders
Replace these placeholders across `src/pages/about.astro`, `src/pages/contact.astro`, `src/pages/privacy-policy.astro`, `src/pages/terms.astro`, and `src/pages/disclaimer.astro`:

- [ ] `{{OWNER_NAME}}` — Your real legal name or registered business entity name.
- [ ] `{{CONTACT_EMAIL}}` — A real monitored email address (e.g., `contact@mypincodes.in` with active forwarding/inbox).
- [ ] `{{BUSINESS_ADDRESS_OPTIONAL}}` — Optional city/state or registered mailing address (or remove line cleanly if not applicable).

### B. Verify All `TODO` Numbers in Guides
Cross-check the numbers flagged with `{/* TODO: ... */}` against primary Ministry of Finance (`dea.gov.in`), India Post (`indiapost.gov.in`), RBI (`rbi.org.in`), and UPU circulars:

- [ ] `src/pages/guides/sukanya-samriddhi-yojana-ssy-guide-2026.astro` — SSY quarterly interest rate (8.2%), ₹1.5L annual limit, ₹50 default fee.
- [ ] `src/pages/guides/post-office-monthly-income-scheme-pomis-guide.astro` — POMIS quarterly rate (7.4%), ₹9L/₹15L deposit limits, premature closure deductions.
- [ ] `src/pages/guides/senior-citizen-savings-scheme-scss-guide-2026.astro` — SCSS quarterly rate (8.2%), ₹30L limit, TDS / Section 80TTB / basic exemption limits.
- [ ] `src/pages/guides/public-provident-fund-vs-national-savings-certificate.astro` — PPF (7.1%) and NSC (7.7%) rates, Section 80C Old vs New Tax Regime rules.
- [ ] `src/pages/guides/india-post-international-shipping-customs-guide.astro` — 300 SDR INR equivalent (~₹33,000–₹35,000), max country weight limits (20–35 kg), ITPS eligible countries count.
- [ ] `src/pages/guides/india-post-payments-bank-ippb-doorstep-banking.astro` — Doorstep facilitation fee (₹20 + GST), AePS transaction cap (₹10,000), IPPB EOD limit (₹2,00,000).
- [ ] `src/pages/guides/speed-post-lost-parcel-compensation-claims-process.astro` — Citizen's Charter SLA days, 30-day domestic claim window, ₹1,000 loss cap, 30 SDR international cap.
- [ ] `src/pages/guides/india-post-speed-post-tracking-guide.astro` — SMS tracking shortcodes (`51969` / `166`) and latest Citizen's Charter delay refund terms.
- [ ] `src/pages/guides/courier-address-packaging-guidelines.astro` — Speed Post dimension limits (60 cm / 1.5 m) and Post Office Act, 2023 statutory references.
- [ ] `src/pages/guides/speed-post-vs-registered-post-courier.astro` — Registered Post current status/registration fees, POD fee (₹10), private courier base rates & PIN coverage.
- [ ] `src/pages/guides/india-post-complaints-customer-care-guide.astro` — Helpline hours (`1800 266 6868`), IVRS `1924`, SMS tracking shortcodes (`51969` / `166`).

### C. Write Original Editorial Guides (`CONTENT_PLAN.md`)
- [ ] Author and publish the **26 original guides** planned in `CONTENT_PLAN.md` using the reusable `src/components/GuideLayout.astro` component.
- [ ] Aim to publish at least 10–15 completed, original guides before submitting your next AdSense re-review.

### D. Google Search Console Indexing
- [ ] Open [Google Search Console](https://search.google.com/search-console) under the `https://www.mypincodes.in` (or Domain) property.
- [ ] Submit **`https://www.mypincodes.in/sitemap.xml`** (`16,896` indexable URLs; thin US pages and `3,203` low-score India PINs are excluded).
- [ ] Use **URL Inspection → Request Indexing** on the homepage, `/guides`, calculator pages, and your newly written guides.
- [ ] Confirm `/us/zip/*` and `/us/state/*` drop from indexed count as Googlebot picks up `<meta name="robots" content="noindex, follow">`.

### E. AdSense Re-Review & Post-Approval Activation
- [ ] Check the **AdSense → Sites → Review your application** panel for any updated site-level feedback.
- [ ] Wait **2 to 4 weeks** after pushing all filled placeholders, verified numbers, and newly written guides so Googlebot recrawls the updated pages and clears cached assessments before re-submitting.
- [ ] **Only after AdSense approval:**
  1. Update `public/ads.txt` by replacing `# placeholder` with:
     `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` *(using your real Publisher ID, e.g., `pub-7219477762283829`)*.
  2. Set `PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX` (or `NEXT_PUBLIC_ADSENSE_CLIENT`) in Vercel Environment Variables and place `<AdSlot slotId="..." />` only on rich content pages (never above main content, near navigation/buttons, or on `noindex`/404 pages).

---

## 2. Final Automated Self-Check Results

### A. Final Indexable Page Counts
- **Indexable India PIN pages (`/pincode/[pin]`):** **16,097** (quality score `>= 75`: valid India coordinates `<= 50 km` from district median, multiple offices, nearby PINs, complete metadata, and rich dynamic summary).
- **Noindex India PIN pages (`/pincode/[pin]`):** **3,203** (quality score `< 75`: marked `<meta name="robots" content="noindex, follow">` and excluded from `sitemap.xml`).
- **Indexable India Districts (`/district/[state]/[district]`):** **737** (enhanced with area names per PIN).
- **Indexable India States (`/state/[state]`):** **36**.
- **Indexable Static Hubs, Calculators, Guides & Trust Pages:** **26**.
- **Noindex US Pages (`/us/state/*` + `/us/zip/*`):** **41,541** (`53` state stubs + `41,488` ZIP pages marked `noindex, follow` and excluded from `sitemap.xml`).
- **Total URLs in `sitemap.xml`:** **16,896**.

### B. Remaining Templated / Near-Duplicate Content Disclosure
- **`/pincode/[pincode]` (`16,097` indexable pages):** Although significantly differentiated with localized locality lists, normalized office tables, computed district HQ & state capital distances, coordinate-nearest PIN links, and PIN-specific FAQs, the underlying section layout remains structured by template across 16k+ URLs. Keeping `/us/*` noindexed, removing thin single-office/coord-less PINs from the index (`3,203` noindexed), and expanding `CONTENT_PLAN.md` guides reduces directory-to-editorial ratio risk.
- **`/district/[stateSlug]/[districtSlug]` (`737` pages) & `/state/[slug]` (`36` pages):** Share templated narrative shells populated by state/district counts and PIN lists.
- **`/us/state/[slug]` & `/us/zip/[zipcode]`:** Explicitly tagged `noindex, follow` so they do not compete in search indexing.

### C. Audit of Remaining `"official"` / Placeholder Strings
- **Misleading site/tariff `"Official"` claims:** Removed across navbar, footer, calculators, rate charts, and district headers. Remaining uses of lowercase `"official"` inside guide body prose strictly refer to external government entities (`"the official portal www.indiapost.gov.in"`, `"official physical passbook"`, `"official passport"`, `"official guidelines"`).
- **Intentional Placeholders:** Only `{{OWNER_NAME}}`, `{{CONTACT_EMAIL}}`, and `{{BUSINESS_ADDRESS_OPTIONAL}}` in the 5 trust pages (Task 8), plus `# placeholder` in `public/ads.txt` (Task 9 #6) and `AddressFormatter.astro` generic form sample labels (`[Recipient Name]`, etc.) (Task 2 #5).
- **Broken Links / Auto-Redirects / Popups:** Zero broken internal links; zero `alert()` / `confirm()` / `<meta http-equiv="refresh">` stubs remain; invalid PINs/ZIPs return genuine HTTP `404`.
