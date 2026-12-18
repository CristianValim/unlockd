const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });

/** "4 min ago", "3 hr ago", "Dec 2". */
export function timeAgo(iso: string, now = Date.now()): string {
  const diff = (new Date(iso).getTime() - now) / 1000;
  const abs = Math.abs(diff);
  if (abs < 60) return "now";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 7 * 86400) return rtf.format(Math.round(diff / 86400), "day");
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/Lisbon" });
}

/** All dates and times in one zone, so the chat list and the thread agree around midnight. */
const TZ = "Europe/Lisbon";

/** "14:27" */
export function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
}

/** "2026-12-18": the calendar day a moment falls on, for grouping messages. */
export function dayKey(iso: string | number): string {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });
}

/** "Today", "Yesterday", "Mon 14 Dec", or "14 Dec 2025" in another year. */
export function dayLabel(iso: string, now = Date.now()): string {
  const key = dayKey(iso);
  if (key === dayKey(now)) return "Today";
  if (key === dayKey(now - 86_400_000)) return "Yesterday";
  const sameYear = key.slice(0, 4) === dayKey(now).slice(0, 4);
  return new Date(iso).toLocaleDateString("en-GB", {
    ...(sameYear ? { weekday: "short" } : { year: "numeric" }),
    day: "numeric",
    month: "short",
    timeZone: TZ,
  });
}

export function monthYear(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "Europe/Lisbon" });
}
