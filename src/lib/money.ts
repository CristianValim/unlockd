export function formatPrice(cents: number, currency = "EUR"): string {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(cents / 100);
}

/** "9.99" / "9,99" -> 999. Returns undefined when not a valid amount. */
export function parsePriceToCents(input: string): number | undefined {
  const normalized = input.trim().replace(",", ".");
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(normalized)) return undefined;
  return Math.round(Number(normalized) * 100);
}
