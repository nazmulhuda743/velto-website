import type { Metadata } from "next";
import Link from "@/components/i18n/Link";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { LegalContact, LegalDocument, type LegalSection } from "@/components/legal/LegalDocument";
import { LEGAL } from "@/content/legal";
import { alternatesFor, shareCardMetadata } from "@/lib/seo/page-metadata";

const baseMetadata: Metadata = {
  title: "Cookie Policy | Velto Premium Laundry",
  description: "Which cookies and browser storage the Velto website uses, what each one does, how long it lasts and how to change your choice.",
  robots: { index: false, follow: true },
};

export async function generateMetadata(): Promise<Metadata> {
  return { ...baseMetadata, alternates: await alternatesFor("/cookies"), ...(await shareCardMetadata("/cookies", String(baseMetadata.title), baseMetadata.description ?? undefined)) };
}

type Row = { name: string; purpose: string; duration: string; setBy: string };

/* The account and language rows were approved by the owner on 13 Nov 2026 (#137).
 * Keep in step with src/lib/consent.ts, src/lib/analytics/client.ts, src/lib/attribution-client.ts, src/lib/booking-recovery.ts and src/lib/admin. */
const ESSENTIAL: Row[] = [
  {
    name: "velto_consent_v1",
    purpose:
      "Remembers your cookie choice (Analytics on or off, Marketing on or off, and when you chose) so the banner doesn't appear on every page. Holds no identifier and no personal information.",
    duration: "6 months",
    setBy: "Velto",
  },
  {
    name: "velto_attribution (tab storage)",
    purpose:
      "Keeps the campaign details of the link you arrived from (for example utm_campaign) and the name of the website that sent you, for this browser tab, so a booking or quote can say which campaign led to it. Advertising click identifiers are only sent onward if you allow Marketing.",
    duration: "Until the tab is closed",
    setBy: "Velto",
  },
  {
    name: "velto_promo (browser or tab storage)",
    purpose:
      "When you close an offer popup, remembers which offer you closed and when, so the same offer isn't shown again straight away. Holds no identifier and no personal information.",
    duration: "Until the offer changes or you clear your browser data; for some offers, until the tab is closed",
    setBy: "Velto",
  },
  {
    name: "velto_notify_snooze (browser storage)",
    purpose:
      "When you tap \u201cNot now\u201d on the offer to get order updates on your phone, remembers when, so it isn't shown again for 14 days. Holds no identifier and no personal information.",
    duration: "14 days, or until you clear your browser data",
    setBy: "Velto",
  },
  {
    name: "velto_notify_not_now (browser storage)",
    purpose:
      "When you tap “Not now” on the offer to turn on notifications after a booking, remembers that booking's reference so the offer isn't shown again for it. Your next booking offers it again. Holds no personal information.",
    duration: "Until your next booking or until you clear your browser data",
    setBy: "Velto",
  },
  {
    name: "velto.booking.draft.v1 (browser storage)",
    purpose:
      "While you fill in the booking form, keeps what you have typed on this device so you can continue later if you leave before sending. It stays in your browser and is never sent to Velto unless you send the booking (or tap \u201cGet a call back\u201d). No photos or pickup window are kept. Removed when you send the booking or tap Start over.",
    duration: "7 days, or until you send the booking or clear your browser data",
    setBy: "Velto",
  },
  {
    name: "Velto app files (service worker and Cache Storage)",
    purpose:
      "If your browser supports it, the website keeps copies of its own design files, photos and recently opened public pages on your device, so it opens quickly, can be installed as an app and shows an offline page without a connection. Account, booking and sign-in pages are never stored. No identifier or personal information.",
    duration: "Replaced with each website update; cleared with your browser data",
    setBy: "Velto",
  },
  {
    name: "sb-…-auth-token, velto_account, velto_link_code",
    purpose:
      "Only if you sign in to a Velto account: keep you signed in, remember that this browser has an account, and, for a few minutes, check the code we text when you add a phone number. Sign-in with Google also sets a short check cookie while you sign in.",
    duration: "Up to 400 days (until you sign out) / 30 days / 10 minutes",
    setBy: "Velto (with Supabase)",
  },
  {
    name: "velto_lang",
    purpose: "Remembers whether you chose English or বাংলা, so pages open in that language.",
    duration: "1 year",
    setBy: "Velto",
  },
  {
    name: "velto_admin, velto_admin_seen, velto_admin_requests_seen, velto_staff",
    purpose: "Sign Velto staff into the website dashboard, remember which dashboard notifications and new bookings they have seen, and keep staff browsers out of website measurement. Never set for customers.",
    duration: "12 hours / 90 days / 13 months",
    setBy: "Velto",
  },
];

const ANALYTICS: Row[] = [
  {
    name: "velto_vid",
    purpose:
      "A random identifier that lets Velto count returning visitors in its own anonymous website measurement. If you later book or request a quote, the visit is connected to that request so Velto can see which campaigns bring customers.",
    duration: "13 months",
    setBy: "Velto",
  },
  {
    name: "velto_session (tab storage)",
    purpose: "Groups the pages viewed in one visit. A visit ends after 30 minutes without activity.",
    duration: "Until the tab is closed",
    setBy: "Velto",
  },
  {
    name: "_ga, _ga_*",
    purpose: "Google Analytics, when Velto has it switched on, to measure website use.",
    duration: "Up to 2 years, set by Google",
    setBy: "Google",
  },
];

const MARKETING: Row[] = [
  {
    name: "_fbp, _fbc",
    purpose: "Meta Pixel, when Velto has it switched on, to measure which Facebook and Instagram ads lead to bookings.",
    duration: "Up to 3 months, set by Meta",
    setBy: "Meta",
  },
  {
    name: "Google Maps (NID and similar)",
    purpose:
      "The outlet maps on the homepage and Locations page. The map loads from Google only when you choose Show map, or automatically if you allow Marketing.",
    duration: "Set by Google",
    setBy: "Google",
  },
];

function CookieTable({ rows, caption }: { rows: Row[]; caption: string }) {
  return (
    <table className="mt-5 w-full border-collapse text-left">
      <caption className="sr-only">{caption}</caption>
      <thead className="hidden md:table-header-group">
        <tr className="border-b border-navy">
          <th scope="col" className="w-[260px] pb-3 pr-6 t-label uppercase text-navy">
            Name
          </th>
          <th scope="col" className="pb-3 t-label uppercase text-navy">
            Purpose, duration and provider
          </th>
        </tr>
      </thead>
      <tbody className="border-t border-line md:border-t-0">
        {rows.map((r) => (
          <tr key={r.name} className="block border-b border-line py-4 md:table-row md:py-0">
            {/* One name per line, broken only when a single name can't fit (never mid-word otherwise). */}
            <th scope="row" className="block pb-1 text-left font-semibold text-navy [overflow-wrap:break-word] md:table-cell md:py-4 md:pr-6 md:align-top">
              {r.name.split(", ").map((n, i, all) => (
                <span key={n} className="block">
                  {n}
                  {i < all.length - 1 ? "," : null}
                </span>
              ))}
            </th>
            <td className="block md:table-cell md:py-4 md:align-top">
              <p>{r.purpose}</p>
              <p className="mt-1 t-small text-secondary">
                {r.duration} · {r.setBy}
              </p>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const SECTIONS: LegalSection[] = [
  {
    id: "what",
    title: "What cookies are",
    body: (
      <>
        <p>
          Cookies are small text files that a website stores in your browser. &ldquo;Tab storage&rdquo; (session storage)
          is similar, but is kept only for the browser tab you are using and is removed when you close it. In this policy,
          &ldquo;cookies&rdquo; covers both.
        </p>
        <p>
          Cookies set by Velto are <strong>first-party</strong> cookies. Cookies set by Google or Meta are{" "}
          <strong>third-party</strong> cookies. Google&apos;s are used only in the categories you allow. Meta&apos;s are
          used unless you turn Marketing off.
        </p>
      </>
    ),
  },
  {
    id: "choice",
    title: "Your choice",
    body: (
      <>
        <p>
          On your first visit the website asks for your cookie choice. Until you choose, Google Tag Manager and Google
          Analytics are not loaded, and Velto&apos;s own website measurement records nothing about your visit. Meta Pixel
          is the exception: it runs from your first visit unless you reject it or turn Marketing off.
        </p>
        <p>
          You can accept all, reject everything that isn&apos;t essential, or choose Analytics and Marketing separately in
          Manage preferences. Rejecting is as easy as accepting, and rejecting doesn&apos;t stop you using any part of the
          website.
        </p>
        <p>
          Your choice is kept for six months, or until we change what the categories cover. After that, you are asked
          again.
        </p>
      </>
    ),
  },
  {
    id: "essential",
    title: "Essential cookies",
    body: (
      <>
        <p>
          Always on. The website needs these for security, for its forms and to remember your choice. They are not used to
          track you.
        </p>
        <CookieTable rows={ESSENTIAL} caption="Essential cookies" />
      </>
    ),
  },
  {
    id: "analytics",
    title: "Analytics cookies",
    body: (
      <>
        <p>
          Only with your permission. Velto measures which pages and services are viewed, price searches, where visits
          start and end, and whether a booking or quote was completed. This measurement uses random identifiers. It does
          not record your name, phone number, address, what you type into forms, or your IP address. Raw measurement
          events are deleted after 90 days.
        </p>
        <CookieTable rows={ANALYTICS} caption="Analytics cookies" />
      </>
    ),
  },
  {
    id: "marketing",
    title: "Marketing cookies",
    body: (
      <>
        <p>
          On unless you turn it off. Advertising measurement shows Velto which Facebook and Instagram ads lead to real
          enquiries, and may be used to show you relevant Velto ads. With Marketing allowed, an advertising click
          identifier from the ad you clicked can also travel with your booking or quote. Meta handles this information under
          its own terms.
        </p>
        <CookieTable rows={MARKETING} caption="Marketing cookies" />
      </>
    ),
  },
  {
    id: "consent-mode",
    title: "How Google and Meta tools respect your choice",
    body: (
      <>
        <p>
          Velto uses Google Tag Manager to manage Google Analytics. Tag Manager itself is loaded only after you allow
          Analytics or Marketing. Meta Pixel runs unless you turn Marketing off. Once you reject it, it stops sending anything.
        </p>
        <p>
          The website also sends Google Consent Mode signals: before you choose, analytics and advertising storage are set
          to &ldquo;denied&rdquo;, and they change to &ldquo;granted&rdquo; only for the categories you allow. For example,
          if you allow Analytics but not Marketing, advertising storage stays denied.
        </p>
        <p>
          How Google and Meta use information is set out in their own policies:{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Google Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener noreferrer">
            Meta Privacy Policy
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "change",
    title: "Changing your mind",
    body: (
      <>
        <p>
          Use <strong>Cookie settings</strong> in the website footer, or the button at the top of this page, at any time.
          If you switch Analytics or Marketing off, the website stops using them straight away and removes the cookies it
          can remove from this site.
        </p>
        <p>
          You can also block or delete cookies in your browser settings. Blocking essential cookies may stop the forms
          from working properly, and the website will ask for your choice again.
        </p>
      </>
    ),
  },
  {
    id: "records",
    title: "Records of your choice",
    body: (
      <p>
        To show that the banner works fairly, Velto counts how many visitors accept, reject or save custom choices. These
        counts are anonymous, with no visitor identifier attached, and are kept for 13 months.
      </p>
    ),
  },
  {
    id: "updates",
    title: "Changes to this policy",
    body: (
      <p>
        We update this policy when the website starts or stops using a cookie. If we change what a category covers, we ask
        for your choice again. The &ldquo;Last updated&rdquo; date at the top shows the latest version. For how booking and
        quote details are handled, see our <Link href="/privacy">Privacy Policy</Link>.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: <LegalContact />,
  },
];

export default function CookiesPage() {
  return (
    <LegalDocument
      updated={LEGAL.cookiesUpdated}
      label="Legal"
      title="Cookie Policy"
      intro={
        <p>
          This policy lists every cookie and similar storage the Velto website uses, what each one does and how long it
          lasts, and how to change your choice at any time.
        </p>
      }
      summary={[
        <>Until you make a choice, only essential cookies and Meta Pixel run. Rejecting turns Meta Pixel off.</>,
        <>Analytics and Marketing are separate choices, and rejecting them never limits what you can do on the site.</>,
        <>Velto&apos;s own measurement never records your name, phone number, form answers or IP address.</>,
        <>You can change your choice at any time from Cookie settings in the footer.</>,
      ]}
      sections={SECTIONS}
    >
      <CookieSettingsButton className="inline-flex h-12 items-center justify-center rounded-md border border-navy bg-white px-6 font-semibold text-navy hover:bg-soft">
        Change cookie settings
      </CookieSettingsButton>
    </LegalDocument>
  );
}
