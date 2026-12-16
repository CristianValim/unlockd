import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { AgeGate } from "@/components/AgeGate";
import { nav, site } from "@/site";

export const metadata: Metadata = {
  title: { default: "Unlockd: creator packs for adults (18+)", template: "%s | Unlockd" },
  description:
    "Unlockd is an adults-only (18+) marketplace where verified creators sell content packs. Pay once, keep lifetime access.",
  other: { rating: "RTA-5042-1996-1400-1577-RTA" },
};

export const viewport: Viewport = { themeColor: "#0b0b0f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AgeGate />
        <header className="site">
          <div className="wrap">
            <Link href="/" className="logo">
              {site.brand}
              <span className="badge">18+</span>
            </Link>
            <nav aria-label="Main">
              <Link href="/#how-it-works">How it works</Link>
              <Link href="/moderation">Safety</Link>
              <Link href="/contact">Contact</Link>
            </nav>
          </div>
        </header>
        <main>
          <div className="wrap">{children}</div>
        </main>
        <footer className="site">
          <div className="wrap">
            <nav aria-label="Legal">
              {nav.map((n) => (
                <Link key={n.href} href={n.href}>
                  {n.label}
                </Link>
              ))}
            </nav>
            <p>
              {site.brand} is operated by {site.company.legalName}, NIF {site.company.nif},{" "}
              {site.company.address}.
            </p>
            <p>
              Support: <a href={`mailto:${site.contact.supportEmail}`}>{site.contact.supportEmail}</a> ·{" "}
              {site.contact.phone}
            </p>
            <p>
              Payments are processed by {site.billing.processor}. Charges appear on your statement as{" "}
              <strong>{site.billing.descriptor}</strong>. Billing support:{" "}
              <a href={site.billing.processorSupportUrl} rel="noopener noreferrer">
                {site.billing.processorSupportUrl.replace("https://", "")}
              </a>
              .
            </p>
            <p>
              This website is for adults only (18+). All persons depicted in content sold on {site.brand} were
              at least 18 years old at the time of creation. <Link href="/adult-notice">18 U.S.C. 2257 statement</Link>.
            </p>
            <p>© {new Date().getFullYear()} {site.company.legalName}. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
