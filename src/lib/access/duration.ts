export const MAX_ACCESS_DAYS = 3650;

/** null = unlimited (until the buyer's account is deleted). */
export type AccessDays = number | null;

export function formatAccessDuration(days: AccessDays): string {
  if (days === null) return "Unlimited access (until you delete your account)";
  return days === 1 ? "1 day of access" : `${days} days of access`;
}

export type PurchaseAccess = {
  status: string;
  access_expires_at: string | null;
};

export function isAccessActive(p: PurchaseAccess, now = new Date()): boolean {
  if (p.status !== "paid") return false;
  return p.access_expires_at === null || new Date(p.access_expires_at) > now;
}

/** Parses the creator's form input: empty/"unlimited" -> null, otherwise 1..MAX_ACCESS_DAYS. */
export function parseAccessDays(input: string | null | undefined): AccessDays | undefined {
  const value = (input ?? "").trim().toLowerCase();
  if (value === "" || value === "unlimited") return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > MAX_ACCESS_DAYS) return undefined;
  return n;
}

/** Compact label for cards and lists. */
export function formatAccessShort(days: AccessDays): string {
  if (days === null) return "Unlimited access";
  return days === 1 ? "1-day access" : `${days}-day access`;
}
