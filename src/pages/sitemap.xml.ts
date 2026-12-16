import type { APIRoute } from 'astro';
import { getIndexablePincodes } from '../utils/postalData';

export const prerender = true;

const DATASET_LASTMOD = '2026-10-23';
const EDITORIAL_LASTMOD = '2026-12-16';
const MAX_URLS_PER_SITEMAP = 50000;

export const GET: APIRoute = async ({ url }) => {
  const baseUrl = 'https://www.mypincodes.in';
  const indexablePincodes = getIndexablePincodes();

  // Only verified, non-noindex editorial, calculator, postal guide, and whitelisted PIN pages belong in sitemap.xml.
  // Finance guides pending review (SSY, POMIS, SCSS, PPF vs NSC), state/district directories (<150 unique words), and non-whitelisted PINs are marked noindex and excluded.
  const staticPages = [
    { url: '/', priority: '1.0', changefreq: 'weekly', lastmod: EDITORIAL_LASTMOD },
    { url: '/speed-post-calculator', priority: '0.9', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/post-office-schemes-calculator', priority: '0.9', changefreq: 'weekly', lastmod: EDITORIAL_LASTMOD },
    { url: '/international-postage-calculator', priority: '0.9', changefreq: 'weekly', lastmod: EDITORIAL_LASTMOD },
    { url: '/speed-post-rates-chart', priority: '0.9', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/address-formatter', priority: '0.9', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/distance-calculator', priority: '0.9', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/guides', priority: '0.9', changefreq: 'weekly', lastmod: EDITORIAL_LASTMOD },
    { url: '/guides/public-provident-fund-ppf-india-post-guide', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/nsc-vs-kvp-post-office-schemes-comparison', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/post-office-recurring-deposit-rd-time-deposit-td-guide', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/how-to-change-address-redirect-mail-india-post', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/zip-codes-vs-pin-codes-global-postal-formats', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/india-post-international-shipping-customs-guide', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/india-post-payments-bank-ippb-doorstep-banking', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/speed-post-lost-parcel-compensation-claims-process', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/how-pincode-system-works-india', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/india-post-speed-post-tracking-guide', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/courier-address-packaging-guidelines', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/speed-post-vs-registered-post-courier', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/guides/india-post-complaints-customer-care-guide', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-16' },
    { url: '/states', priority: '0.8', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/us', priority: '0.8', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/us/states', priority: '0.7', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/us/postage-calculator', priority: '0.7', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/us/address-formatter', priority: '0.7', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/about', priority: '0.4', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/contact', priority: '0.4', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/privacy-policy', priority: '0.3', changefreq: 'monthly', lastmod: EDITORIAL_LASTMOD },
    { url: '/terms', priority: '0.3', changefreq: 'yearly', lastmod: EDITORIAL_LASTMOD },
    { url: '/disclaimer', priority: '0.3', changefreq: 'yearly', lastmod: EDITORIAL_LASTMOD }
  ];

  // Collect all indexable URLs cleanly
  const allEntries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [];

  for (const page of staticPages) {
    allEntries.push({
      loc: `${baseUrl}${page.url}`,
      lastmod: page.lastmod,
      changefreq: page.changefreq,
      priority: page.priority
    });
  }

  for (const pin of indexablePincodes) {
    allEntries.push({
      loc: `${baseUrl}/pincode/${pin}`,
      lastmod: DATASET_LASTMOD,
      changefreq: 'monthly',
      priority: '0.6'
    });
  }

  // Split automatically into sitemapindex if total exceeds 50,000 URLs
  const partParam = url.searchParams.get('part');
  if (allEntries.length > MAX_URLS_PER_SITEMAP && !partParam) {
    const numParts = Math.ceil(allEntries.length / MAX_URLS_PER_SITEMAP);
    let idxXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    idxXml += `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    for (let i = 1; i <= numParts; i++) {
      idxXml += `  <sitemap>\n`;
      idxXml += `    <loc>${baseUrl}/sitemap.xml?part=${i}</loc>\n`;
      idxXml += `    <lastmod>${EDITORIAL_LASTMOD}</lastmod>\n`;
      idxXml += `  </sitemap>\n`;
    }
    idxXml += `</sitemapindex>`;
    return new Response(idxXml, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=86400'
      }
    });
  }

  const sliceIndex = partParam ? Math.max(0, parseInt(partParam, 10) - 1) : 0;
  const chunk = allEntries.slice(
    sliceIndex * MAX_URLS_PER_SITEMAP,
    (sliceIndex + 1) * MAX_URLS_PER_SITEMAP
  );

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (const entry of chunk) {
    xml += `  <url>\n`;
    xml += `    <loc>${entry.loc}</loc>\n`;
    xml += `    <lastmod>${entry.lastmod}</lastmod>\n`;
    xml += `    <changefreq>${entry.changefreq}</changefreq>\n`;
    xml += `    <priority>${entry.priority}</priority>\n`;
    xml += `  </url>\n`;
  }
  xml += `</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400'
    }
  });
};
