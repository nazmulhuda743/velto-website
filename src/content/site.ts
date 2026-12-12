import { WEEKDAYS, type Weekday } from "@/lib/opening-hours";
/**
 * Business facts confirmed in docs/PROJECT-BUILD-SPEC.md (§4, §20, §36).
 * Anything that still needs live verification before launch is marked
 * TODO_VERIFY. Do not add facts here that are not in the specification.
 */

/** Confirmed core pickup sectors (§4). Word joiners keep "1–18" on one line. */
export const SERVICE_SECTORS = "1\u2060–\u206018";
export const SERVICE_AREA = `Uttara Sectors ${SERVICE_SECTORS}`;

/** Dry Cleaning and Wash & Iron are usually around 72 hours (§4). A planning figure, never a promise. */
export const USUAL_TURNAROUND_HOURS = 72;

/** Free pickup & delivery threshold (§4). */
export const FREE_DELIVERY_THRESHOLD = "৳499";

/** Owner-confirmed: on a fixed weekly or fortnightly pickup, regular orders qualify from this amount. */
export const REGULAR_FREE_DELIVERY_THRESHOLD = "৳300";

/**
 * Homepage durable Google proof (§21). Refers to the Sector 11 profile only.
 * Fallback is used if live rating data is unavailable (§20 hero).
 */
export const GOOGLE_PROOF = {
  label: "5.0 on Google · 100+ reviews",
  fallback: "100+ Google reviews",
  rating: 5,
};

/**
 * All WhatsApp actions go through this redirect, which opens the number set in
 * the admin dashboard (default: the owner-confirmed +880 1605-162788).
 */
export const WHATSAPP_URL = "/go/whatsapp";

/** Both outlets: every day except Tuesday (owner, 12 Dec 2026). */
const OUTLET_DAYS: readonly Weekday[] = WEEKDAYS.filter((d) => d !== "Tuesday");

export type Location = {
  id: "sector-11" | "sector-18";
  name: string;
  /** TODO_VERIFY: review counts must be re-checked immediately before launch (§20, §36). */
  rating: string;
  reviewCount: number;
  address: string;
  hours: string;
  /** Days the outlet is open, at `hours` (owner-confirmed 12 Dec 2026: every day except Tuesday). */
  openDays: readonly Weekday[];
  /** Google Maps directions to the outlet's verified pin (not a text search). */
  directionsUrl: string;
  /** The outlet's own Google Business Profile, where its reviews are. */
  reviewsUrl: string;
  /**
   * Google Maps place id (CID) of this outlet's own Business Profile, verified
   * 2026-09-25 against the listing's address and review count. The embedded map
   * uses it so the pin is the real listing, never a text-search guess.
   */
  mapCid: string;
  /** The listing's pin and postcode, read from the same Business Profile (2026-09-25). */
  geo: { latitude: number; longitude: number };
  postalCode: string;
};

/** Link that opens the outlet's own Google Business Profile (not a text search). */
export const mapListingUrl = (cid: string) => `https://maps.google.com/?cid=${cid}`;

/** Google Maps embed for an outlet's Business Profile, in the page language. */
export const mapEmbedUrl = (cid: string, lang: "en" | "bn" = "en") =>
  `https://maps.google.com/maps?cid=${cid}&hl=${lang}&output=embed`;

/** Google Maps directions to a verified pin (the outlet's Business Profile coordinates). */
const directionsTo = (latitude: number, longitude: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

export const LOCATIONS: Location[] = [
  {
    id: "sector-11",
    name: "Sector 11",
    rating: "5.0",
    reviewCount: 102,
    address: "House 2, Road 14, Sector 11, Uttara, Dhaka",
    hours: "9:00 AM–10:00 PM",
    openDays: OUTLET_DAYS,
    directionsUrl: directionsTo(23.8773552, 90.3899795),
    reviewsUrl: mapListingUrl("2437782877757474605"),
    // "Velto, House 2 Road No 14, Dhaka 1230", 5.0 (102)
    mapCid: "2437782877757474605",
    geo: { latitude: 23.8773552, longitude: 90.3899795 },
    postalCode: "1230",
  },
  {
    id: "sector-18",
    name: "Sector 18",
    rating: "4.9",
    reviewCount: 8,
    address: "RUAP, North Side of Gate 1, Poncoboti Bazar, Sector 18, Uttara, Dhaka",
    hours: "10:00 AM–9:00 PM",
    openDays: OUTLET_DAYS,
    directionsUrl: directionsTo(23.856438, 90.3559709),
    reviewsUrl: mapListingUrl("17437996881917531211"),
    // "Velto, RUAP, North Side of Gate 1, Poncoboti Bazar, Dhaka 1230", 4.9 (8)
    mapCid: "17437996881917531211",
    geo: { latitude: 23.856438, longitude: 90.3559709 },
    postalCode: "1230",
  },
];

/** Booking entry point with source attribution (§22). */
export const bookHref = (source: string, service?: string) => {
  const params = new URLSearchParams();
  if (service) params.set("service", service);
  params.set("source", source);
  return `/book?${params.toString()}`;
};

/** Household quote entry point, preserving the selected service (§7, §22). */
export const quoteHref = (service: string | undefined, source: string) => {
  const params = new URLSearchParams();
  if (service) params.set("service", service);
  params.set("source", source);
  return `/quote?${params.toString()}`;
};

export const SERVICES = {
  dryCleaning: { slug: "dry-cleaning", href: "/services/dry-cleaning" },
  washAndIron: { slug: "wash-and-iron", href: "/services/wash-and-iron" },
  ironing: { slug: "ironing", href: "/services/ironing" },
  curtains: { slug: "curtain-cleaning", href: "/services/curtain-cleaning" },
  carpets: { slug: "carpet-cleaning", href: "/services/carpet-cleaning" },
  blankets: { slug: "blanket-comforter-cleaning", href: "/services/blanket-comforter-cleaning" },
  express: { slug: "express", href: "/services/express" },
} as const;

/**
 * Customer Portal hand-off. The portal team owns /account and auth; when it
 * lands, flip `enabled` (or replace it with the signed-in state) and "My
 * Account" appears in the header utility links, mobile menu and footer.
 * Nothing here checks a session or builds auth.
 */
export const CUSTOMER_PORTAL = { enabled: false, href: "/account", label: "My Account" } as const;

const ACCOUNT_LINK = CUSTOMER_PORTAL.enabled ? [{ key: "myAccount", label: CUSTOMER_PORTAL.label, href: CUSTOMER_PORTAL.href }] : [];

/** `key` names the label in the UI dictionary (content/i18n) so menus follow the page language. */
export type NavItem = { key: "services" | "howItWorks" | "pricing" | "locations" | "regularLaundry" | "trackAnOrder" | "trackOrder" | "myAccount"; label: string; href: string };

export const NAV: { desktop: NavItem[]; mobile: NavItem[]; utility: NavItem[] } = {
  desktop: [
    { key: "services", label: "Services", href: "/services" },
    { key: "howItWorks", label: "How It Works", href: "/how-it-works" },
    { key: "pricing", label: "Pricing", href: "/pricing" },
    { key: "locations", label: "Locations", href: "/locations" },
  ],
  mobile: [
    { key: "services", label: "Services", href: "/services" },
    { key: "howItWorks", label: "How It Works", href: "/how-it-works" },
    { key: "pricing", label: "Pricing", href: "/pricing" },
    { key: "regularLaundry", label: "Regular Laundry", href: "/regular-laundry" },
    { key: "locations", label: "Locations", href: "/locations" },
    { key: "trackAnOrder", label: "Track an Order", href: "/track" },
    ...(ACCOUNT_LINK as NavItem[]),
  ],
  /** Quiet header links for returning customers (desktop, ≥1280px). */
  utility: [{ key: "trackOrder", label: "Track Order", href: "/track" }, ...(ACCOUNT_LINK as NavItem[])],
};

/**
 * Velto's own social profiles (given by the owner, 2026-09-29). Shown in the footer and listed as
 * the Organization's `sameAs` in structured data. Google is the Sector 11 Business Profile.
 */
export const SOCIAL_PROFILES = [
  { id: "facebook", name: "Facebook", href: "https://www.facebook.com/veltoofficial" },
  { id: "instagram", name: "Instagram", href: "https://www.instagram.com/velto.bd" },
  { id: "linkedin", name: "LinkedIn", href: "https://www.linkedin.com/company/veltoofficial/" },
] as const;

/** The Business Profile the footer's Google icon opens. */
export const GOOGLE_PROFILE_BRANCH = "sector-11";
