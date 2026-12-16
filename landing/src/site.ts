/**
 * Single source of truth for details shown across the site.
 * Set `contactEmail` once a mailbox exists; until then pages point to the Contact page.
 */
export const site = {
  brand: "Unlockd",
  contactEmail: "cristianvalimdasilva@gmail.com",
  responseTime: "2 business days",
  billing: {
    processor: "CCBill",
    processorSupportUrl: "https://support.ccbill.com",
    currency: "EUR",
  },
  lastUpdated: "16 December 2026",
} as const;

export const nav = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refunds", label: "Refunds & Chargebacks" },
  { href: "/adult-notice", label: "18+ Notice & 2257" },
  { href: "/moderation", label: "Moderation & Reports" },
  { href: "/contact", label: "Contact" },
] as const;
