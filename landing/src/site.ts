/**
 * Single source of truth for business details shown across the site.
 *
 * Every value in [SQUARE BRACKETS] is a placeholder and MUST be replaced with
 * the real, registered details before submitting the site to CCBill or going live.
 * CCBill checks that these match the merchant application.
 */
export const site = {
  brand: "Unlockd",
  domain: "[DOMAIN, e.g. unlockd.example]",
  url: "https://[DOMAIN]",

  company: {
    legalName: "[COMPANY LEGAL NAME]",
    /** Portuguese tax number (NIF / NIPC). */
    nif: "[NIF / NIPC]",
    address: "[REGISTERED ADDRESS, POSTCODE, CITY], Portugal",
    country: "Portugal",
    /** Commercial registry details, if applicable. */
    registry: "[COMMERCIAL REGISTRY OFFICE AND NUMBER]",
  },

  contact: {
    supportEmail: "[support@DOMAIN]",
    privacyEmail: "[privacy@DOMAIN]",
    abuseEmail: "[abuse@DOMAIN]",
    legalEmail: "[legal@DOMAIN]",
    phone: "[PHONE NUMBER, with +351]",
    /** Response target promised to customers. */
    responseTime: "2 business days",
  },

  billing: {
    /** How the charge appears on the cardholder's statement. Confirm with CCBill. */
    descriptor: "CCBill.com *[DESCRIPTOR]",
    processor: "CCBill",
    processorSupportUrl: "https://support.ccbill.com",
    currency: "EUR",
  },

  /** Custodian of records for the 18 U.S.C. 2257 statement. */
  custodian: {
    name: "[CUSTODIAN OF RECORDS NAME]",
    address: "[CUSTODIAN ADDRESS]",
  },

  /** Date shown as "Last updated" on legal pages. */
  lastUpdated: "[DATE]",
} as const;

export const nav = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refunds", label: "Refunds & Chargebacks" },
  { href: "/adult-notice", label: "18+ Notice & 2257" },
  { href: "/moderation", label: "Moderation & Reports" },
  { href: "/contact", label: "Contact" },
] as const;
