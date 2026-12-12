/**
 * Outlet opening days and hours, as plain helpers (no imports) shared by the site data, the
 * structured data for search engines and the AI-assistant summaries (llms.txt).
 */
export const WEEKDAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/** "every day", "every day except Tuesday", or the open days listed, for plain-text summaries. */
export function openDaysText(days: readonly Weekday[]): string {
  if (days.length === WEEKDAYS.length) return "every day";
  const closed = WEEKDAYS.filter((d) => !days.includes(d));
  if (closed.length === 1) return `every day except ${closed[0]}`;
  return WEEKDAYS.filter((d) => days.includes(d)).join(", ");
}

/** "9:00 AM–10:00 PM" → { opens: "09:00", closes: "22:00" }; null when the text can't be read (never guessed). */
export function parseHours(hours: string): { opens: string; closes: string } | null {
  const m = hours.match(/^\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*[–-]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*$/i);
  if (!m) return null;
  const at = (h: string, min: string | undefined, half: string) => {
    const hour = Number(h);
    const minute = Number(min ?? 0);
    if (hour < 1 || hour > 12 || minute > 59) return null;
    const h24 = (hour % 12) + (half.toUpperCase() === "PM" ? 12 : 0);
    return `${String(h24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  };
  const opens = at(m[1], m[2], m[3]);
  const closes = at(m[4], m[5], m[6]);
  return opens && closes ? { opens, closes } : null;
}
