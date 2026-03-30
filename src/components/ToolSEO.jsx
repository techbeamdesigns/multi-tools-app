/**
 * ToolSEO — Reusable SEO head injector for every BulkWizards tool page.
 *
 * Injects:
 *  1. <title> with Bulk + Free + Offline emphasis
 *  2. <meta description>  — concise, keyword-rich
 *  3. SoftwareApplication JSON-LD schema (tells Google it's a free web app)
 *  4. FAQPage JSON-LD (optional)
 *  5. Open Graph / Twitter card tags
 *  6. Canonical link
 *
 * Props:
 *  toolName        — display name, e.g. "JPG to PNG Converter"
 *  slug            — URL path without leading slash, e.g. "jpg-to-png"
 *  title           — <title> tag value (auto-generated if omitted)
 *  description     — <meta description> value (auto-generated if omitted)
 *  keywords        — comma-separated string of extra keywords
 *  category        — "Image Tools" | "PDF Tools" | "Generators" | "Privacy Tools"
 *  faqs            — array of { q, a } objects for FAQPage schema (optional)
 */
import { Helmet } from 'react-helmet-async';

const BASE_URL = 'https://bulkwizards.com';

const ToolSEO = ({
  toolName,
  slug,
  title,
  description,
  keywords = '',
  category = 'Online Tools',
  faqs = [],
}) => {
  const seoTitle =
    title ||
    `Free Bulk ${toolName} — 100% Private, Works Offline | BulkWizards`;

  const seoDescription =
    description ||
    `Use BulkWizards free ${toolName} tool in your browser. No uploads, no sign-up, completely private — all processing happens on your device. Bulk-process multiple files instantly for free.`;

  const canonicalUrl = `${BASE_URL}/${slug}`;

  /* ── SoftwareApplication Schema ─────────────────────────────── */
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `BulkWizards ${toolName}`,
    description: seoDescription,
    url: canonicalUrl,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (runs in web browser)',
    browserRequirements: 'Requires a modern web browser (Chrome, Firefox, Edge, Safari)',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    isAccessibleForFree: true,
    featureList: [
      'Bulk / batch processing',
      '100% free with no watermarks',
      'No server upload — files stay on your device',
      'Works offline after initial page load',
      'No account or sign-up required',
    ],
    creator: {
      '@type': 'Organization',
      name: 'BulkWizards',
      url: BASE_URL,
    },
    inLanguage: 'en',
    genre: category,
  };

  /* ── FAQPage Schema (only if faqs provided) ──────────────────── */
  const faqSchema =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map(({ q, a }) => ({
            '@type': 'Question',
            name: q,
            acceptedAnswer: { '@type': 'Answer', text: a },
          })),
        }
      : null;

  /* ── WebPage / BreadcrumbList ────────────────────────────────── */
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: category, item: `${BASE_URL}/#${slug}` },
      { '@type': 'ListItem', position: 3, name: toolName, item: canonicalUrl },
    ],
  };

  const combinedKeywords = [
    `free ${toolName.toLowerCase()}`,
    `bulk ${toolName.toLowerCase()}`,
    `offline ${toolName.toLowerCase()}`,
    `private ${toolName.toLowerCase()}`,
    `no upload ${toolName.toLowerCase()}`,
    `browser ${toolName.toLowerCase()}`,
    keywords,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Helmet>
      <title>{seoTitle}</title>
      <meta name="description" content={seoDescription} />
      <meta name="keywords" content={combinedKeywords} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Robots */}
      <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />

      {/* Open Graph */}
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content="BulkWizards" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={seoTitle} />
      <meta name="twitter:description" content={seoDescription} />

      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">{JSON.stringify(appSchema)}</script>
      {faqSchema && (
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      )}
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
    </Helmet>
  );
};

export default ToolSEO;
