import { IMAGES } from "@/content/mock";
import type { Location } from "@/content/site";
import { LOCATIONS, mapListingUrl, SOCIAL_PROFILES } from "@/content/site";
import { parseHours } from "@/lib/opening-hours";
import { phoneDisplay } from "@/lib/contact-phone";
import { absoluteUrl, SITE_NAME, SITE_URL } from "@/lib/seo/site";

/**
 * Structured data, one entity graph for the whole site:
 *
 *   #organization  Organization (the Velto brand)          site-wide
 *   #website       WebSite, published by #organization     site-wide
 *   /locations/x#business  DryCleaningOrLaundry per outlet  location pages (+ referenced elsewhere)
 *   Service        per service page, provided by #organization
 *   BreadcrumbList per page
 *   FAQPage        wherever an FAQ is shown (the same questions and answers, word for word)
 *
 * Only verified facts: no opening hours, prices or ratings (see
 * docs/seo/VELTO-SEO-MASTER-PLAN.md §Schema for what is deliberately left out
 * and why). Coordinates, postcode and map link come from each outlet's own
 * Google Business Profile, verified 2026-09-25. The telephone (calls and WhatsApp, the same number
 * on both Business Profiles, owner-confirmed 2026-11-25) comes from Admin → Site settings.
 */

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const locationId = (loc: Pick<Location, "id">) => `${absoluteUrl(`/locations/${loc.id}`)}#business`;

/** The confirmed pickup and delivery area (§4). */
export const SERVICE_AREA_SCHEMA = {
  "@type": "Place",
  name: "Uttara Sectors 1–18, Dhaka",
  address: { "@type": "PostalAddress", addressLocality: "Uttara", addressRegion: "Dhaka", addressCountry: "BD" },
};

export const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: "Velto",
  url: SITE_URL,
  inLanguage: "en-BD",
  publisher: { "@id": ORGANIZATION_ID },
};

/** The organization, with Velto's phone (digits, from Admin → Site settings). */
export const organizationSchema = (phone: string) => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: "Velto",
  url: SITE_URL,
  logo: absoluteUrl("/brand/velto-logo.png"),
  description:
    "Laundry, dry cleaning and ironing in Uttara, Dhaka, with pickup and delivery across Uttara Sectors 1–18 and outlets in Sector 11 and Sector 18.",
  areaServed: SERVICE_AREA_SCHEMA,
  telephone: phoneDisplay(phone),
  contactPoint: {
    "@type": "ContactPoint",
    telephone: phoneDisplay(phone),
    contactType: "customer service",
    areaServed: "BD",
    availableLanguage: ["en", "bn"],
  },
  location: LOCATIONS.map((l) => ({ "@id": locationId(l) })),
  sameAs: SOCIAL_PROFILES.map((p) => p.href),
});

/** One outlet as a local business. Street address is split so it isn't repeated in the locality. */
/** Opening hours for search engines and AI assistants: the outlet's days at its hours, when both are known. */
function openingHours(location: Location) {
  const time = parseHours(location.hours);
  if (!time || !location.openDays?.length) return {};
  return {
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: location.openDays.map((d) => `https://schema.org/${d}`), opens: time.opens, closes: time.closes },
    ],
  };
}

export function buildLaundryLocationSchema(location: Location, phone?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "DryCleaningOrLaundry",
    "@id": locationId(location),
    name: `${SITE_NAME}, ${location.name}`,
    url: absoluteUrl(`/locations/${location.id}`),
    // The real storefront photo where one exists, otherwise the logo.
    image: absoluteUrl(IMAGES.locations[location.id].src ?? "/brand/velto-logo.png"),
    logo: absoluteUrl("/brand/velto-logo.png"),
    ...(phone ? { telephone: phoneDisplay(phone) } : {}),
    parentOrganization: { "@id": ORGANIZATION_ID },
    address: {
      "@type": "PostalAddress",
      streetAddress: location.address.replace(/, Uttara, Dhaka$/, ""),
      addressLocality: "Uttara",
      addressRegion: "Dhaka",
      postalCode: location.postalCode,
      addressCountry: "BD",
    },
    geo: { "@type": "GeoCoordinates", latitude: location.geo.latitude, longitude: location.geo.longitude },
    hasMap: mapListingUrl(location.mapCid),
    areaServed: SERVICE_AREA_SCHEMA,
    ...openingHours(location),
  };
}

export function buildBreadcrumbSchema(crumbs: { label: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: absoluteUrl(c.path),
    })),
  };
}

/**
 * The FAQ a page shows, word for word (never questions that aren't on the page). Google limits FAQ
 * rich results to government and health sites; this is for AI assistants and search engines
 * reading the answers.
 */
export function buildFaqSchema(items: { q: string; text: string }[], locale: "en" | "bn" = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale === "bn" ? "bn-BD" : "en-BD",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.text },
    })),
  };
}

export function buildServiceSchema({ name, description, path }: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(path)}#service`,
    name,
    serviceType: name,
    description,
    url: absoluteUrl(path),
    provider: { "@id": ORGANIZATION_ID },
    areaServed: SERVICE_AREA_SCHEMA,
    // Pickup only: which services each outlet accepts over the counter isn't confirmed (red-team review, PR #34).
    availableChannel: { "@type": "ServiceChannel", name: "Pickup and delivery", serviceUrl: absoluteUrl("/book") },
  };
}
