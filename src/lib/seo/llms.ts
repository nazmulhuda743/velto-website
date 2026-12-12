import "server-only";

import { dictionary } from "@/content/i18n";
import { pageText } from "@/content/i18n/pages";
import { SERVICE_PAGES } from "@/content/services";
import { FREE_DELIVERY_THRESHOLD, REGULAR_FREE_DELIVERY_THRESHOLD, SERVICE_AREA, SOCIAL_PROFILES } from "@/content/site";
import { openDaysText } from "@/lib/opening-hours";
import { phoneDisplay } from "@/lib/contact-phone";
import { formatAmount } from "@/lib/format-price";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/site";
import { getServicePrices } from "@/lib/service-prices";
import { getLocations, getSiteContent } from "@/lib/site-content";

/**
 * /llms.txt and /llms-full.txt (llmstxt.org): plain-text summaries of Velto for AI assistants, so what
 * they say about Velto comes from the site. Built from the same content the pages show (services,
 * outlets with their owner-confirmed open days, the approved FAQ), never a separate copy: nothing here
 * that isn't already on the site. The full version adds the price tables the service pages show, read
 * live from the Velto Ops price list like those pages, with the time they were read.
 */

const plain = (s: string) => s.replace(/⁠/g, "");

/** "Blazer ৳280", "Curtain Heavy ৳12 per sqft", "Wedding Gown after assessment" — as the service page's table reads. */
async function priceSections(): Promise<string[]> {
  const t = pageText("en").priceTable;
  const names = dictionary("en").serviceNames as Record<string, string>;
  const units = dictionary("en").priceUnits;
  const out: string[] = [];
  for (const service of SERVICE_PAGES) {
    for (const block of service.blocks) {
      if (block.type !== "prices") continue;
      const prices = await getServicePrices(block.groups.flatMap((g) => g.names));
      if (prices.state !== "live") continue;
      const byName = new Map(prices.items.map((item) => [item.name, item]));
      const multi = block.columns.length > 1;
      const lines: string[] = [];
      for (const group of block.groups) {
        const cells = group.names.flatMap((name) => {
          const item = byName.get(name);
          if (!item) return [];
          const bySlug = new Map(item.services.map((s) => [s.slug, s]));
          const parts = block.columns.flatMap((col) => {
            const s = bySlug.get(col);
            if (!s) return [];
            const amount = s.amountMinor === null ? t.afterAssessment.toLowerCase() : `${formatAmount(s.amountMinor)}${s.unitLabel ? ` ${units[s.unitLabel] ?? s.unitLabel}` : ""}`;
            return [multi ? `${names[col] ?? col} ${amount}` : amount];
          });
          return parts.length ? [`${name.replace(/\s*\(per sq ?ft\)$/i, "")} ${multi ? `(${parts.join(", ")})` : parts[0]}`] : [];
        });
        if (cells.length) lines.push(`- ${group.label}: ${cells.join("; ")}`);
      }
      if (lines.length) out.push(`### [${service.name}](${absoluteUrl(`/services/${service.slug}`)})`, "", ...lines, "");
    }
  }
  return out;
}

export async function buildLlmsText({ full }: { full: boolean }): Promise<string> {
  const faqs = dictionary("en").faqs;
  const phone = phoneDisplay((await getSiteContent()).settings.whatsappNumber);
  const locations = await getLocations();
  const prices = full ? await priceSections() : [];
  const checked = new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  return [
    `# ${SITE_NAME}`,
    "",
    `> Laundry, dry cleaning and ironing in Uttara, Dhaka, Bangladesh. Pickup and delivery across ${plain(SERVICE_AREA)}, and outlets in Uttara Sector 11 and Sector 18. Free pickup and delivery on orders of ${FREE_DELIVERY_THRESHOLD} or more.`,
    "",
    "Velto collects from the customer's door, checks in, tags and looks over every item before cleaning, checks it again before packing, and returns it packed. Final prices are confirmed after items are counted; curtains, carpets and blankets are quoted.",
    "",
    "## Book or ask",
    "",
    `- Phone and WhatsApp: ${phone} (calls and WhatsApp, both outlets)`,
    `- [Book a pickup](${absoluteUrl("/book")}): choose a day and time window; nothing to pay online.`,
    `- [Request a quote](${absoluteUrl("/quote")}): for curtains, carpets, blankets and comforters.`,
    `- [WhatsApp Velto](${absoluteUrl("/go/whatsapp")})`,
    `- [Price list](${absoluteUrl("/pricing")})`,
    `- [Blanket cleaning, 3 regular blankets ৳999](${absoluteUrl("/blanket-cleaning-uttara")}): pickup and delivery in Uttara Sectors 1 to 18, pay at delivery.`,
    `- [Track an order](${absoluteUrl("/track")})`,
    "",
    "## Services",
    "",
    ...SERVICE_PAGES.map((s) => `- [${s.name}](${absoluteUrl(`/services/${s.slug}`)}): ${s.whenToChoose} ${plain(s.overviewFact).replace(/ · /g, "; ")}.`),
    `- [Regular laundry](${absoluteUrl("/regular-laundry")}): a weekly or fortnightly laundry and ironing pickup; regular orders of ${REGULAR_FREE_DELIVERY_THRESHOLD} or more get free pickup and delivery.`,
    "",
    ...(prices.length
      ? [`## Prices (Velto's current price list, read ${checked}, Dhaka time)`, "", `Amounts in Bangladeshi taka (৳). Final prices are confirmed after items are counted. The live list: ${absoluteUrl("/pricing")}`, "", ...prices]
      : []),
    "## Outlets (drop-off)",
    "",
    ...locations.map((l) => `- [Velto ${l.name}](${absoluteUrl(`/locations/${l.id}`)}): ${l.address}. Open ${openDaysText(l.openDays)}, ${l.hours}. Phone ${phone}.`),
    "",
    "## Common questions",
    "",
    ...faqs.flatMap((f) => [`### ${f.q}`, "", f.a.map(plain).join(" "), ""]),
    "## More",
    "",
    ...(full ? [] : [`- [Full version with current prices](${absoluteUrl("/llms-full.txt")})`]),
    `- [How it works](${absoluteUrl("/how-it-works")})`,
    `- [About Velto](${absoluteUrl("/about")})`,
    ...SOCIAL_PROFILES.map((p) => `- [${p.name}](${p.href})`),
    "",
  ].join("\n");
}

export const llmsResponse = (text: string) =>
  new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
