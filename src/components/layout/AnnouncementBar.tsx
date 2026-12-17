import { headers } from "next/headers";
import Link from "@/components/i18n/Link";
import { dictionary } from "@/content/i18n";
import { keepBanglaSuffixes, localDigits, type Locale } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";
import { PATH_HEADER } from "@/lib/app-routes";
import { barLink, barMessages, promoBarHidden, tickerCopies, tickerSeconds } from "@/lib/promo";
import { getSiteContent } from "@/lib/site-content";
import { getServicePage } from "@/content/services";
import { FREE_DELIVERY_THRESHOLD } from "@/content/site";
import { TickerControl } from "./TickerControl";

/**
 * Optional site-wide notice above the header, switched on and edited from the admin
 * (Promo & popup). Still: one centred line. Moving: a continuous ticker of the messages
 * (separated by "|" in the admin), which pauses on hover, focus, the pause button and for
 * readers who prefer reduced motion (they get the still line instead).
 */
/** A service page's own top bar (ServiceContent.topBar), linking to its booking form when it has one. */
function pageBar(pathname: string, locale: Locale): { messages: string[]; href: string } | null {
  const slug = /^\/(?:(?:en|bn)\/)?services\/([a-z0-9-]+)\/?$/.exec(pathname.split(/[?#]/, 1)[0])?.[1];
  const service = slug ? getServicePage(slug, locale) : undefined;
  if (!service?.topBar?.length) return null;
  const free = localDigits(FREE_DELIVERY_THRESHOLD, locale);
  return { messages: service.topBar.map((m) => m.replace("{free}", free)), href: service.inlineBooking ? "#book-pickup" : "" };
}

export async function AnnouncementBar() {
  const { announcement } = (await getSiteContent()).settings;
  const path = (await headers()).get(PATH_HEADER) ?? "";
  // Campaign pages with a locked price never show the site-wide offer (lib/promo.ts).
  if (promoBarHidden(path)) return null;
  const locale = await getLocale();
  const own = pageBar(path, locale);
  if (!own && (!announcement.enabled || !announcement.text.trim())) return null;
  const t = dictionary(locale).promo;
  const href = own ? own.href : barLink(announcement);
  const external = /^https?:\/\//.test(href);
  // Bangla pages show the Bangla text when there is one; otherwise the English, marked as English.
  const onBangla = locale === "bn";
  const bangla = onBangla && announcement.textBn.trim() ? keepBanglaSuffixes(announcement.textBn) : null;
  const english = !own && onBangla && !bangla;
  const lang = english ? "en" : undefined;
  const messages = own ? own.messages : barMessages(bangla ?? announcement.text);
  if (!messages.length) return null;

  const wrap = (content: React.ReactNode, className: string) =>
    href ? (
      external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
          {content}
        </a>
      ) : (
        <Link href={href} className={className}>
          {content}
        </Link>
      )
    ) : (
      <div className={className}>{content}</div>
    );

  if (announcement.still) {
    return (
      <div data-promo-bar className="bg-navy text-white">
        <div className="container-page flex min-h-10 items-center justify-center text-center t-small">
          {wrap(
            <span className="font-medium" lang={lang}>
              {messages.join(" · ")}
            </span>,
            href ? "inline-flex min-h-10 items-center py-2 underline decoration-cyan underline-offset-4" : "py-2",
          )}
        </div>
      </div>
    );
  }

  const copies = tickerCopies(messages);
  const seconds = tickerSeconds(messages, copies);
  const group = (hidden: boolean) => (
    <ul className={`promo-ticker-group flex shrink-0 items-center${hidden ? " promo-ticker-copy" : ""}`} aria-hidden={hidden || undefined} inert={hidden || undefined}>
      {Array.from({ length: copies }, (_, c) =>
        messages.map((m, i) => (
          <li key={`${c}-${i}`} className="flex items-center whitespace-nowrap pr-10 font-medium" lang={lang}>
            <span aria-hidden="true" className="mr-10 inline-block size-1.5 shrink-0 rounded-full bg-cyan" />
            {m}
          </li>
        )),
      )}
    </ul>
  );

  return (
    <TickerControl label={t.barLabel} pauseLabel={t.pause} playLabel={t.play}>
      <div className="promo-ticker-viewport min-h-10 flex-1 overflow-hidden t-small">
        {/* The link fills the bar's full height, so it is a comfortable tap target (not just the text line). */}
        {wrap(
          <div className="promo-ticker-track" style={{ ["--ticker-duration" as string]: `${seconds}s` }}>
            {group(false)}
            {group(true)}
          </div>,
          "flex min-h-10 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan",
        )}
        {/* Reduced motion: the same messages as one still, wrapping line. */}
        <div className="promo-ticker-still container-page py-2 text-center">
          {wrap(
            <span className="font-medium" lang={lang}>
              {messages.join(" · ")}
            </span>,
            href ? "underline decoration-cyan underline-offset-4" : "",
          )}
        </div>
      </div>
    </TickerControl>
  );
}
