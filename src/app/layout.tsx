import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Unlockd",
  description: "Adults-only creator packs. Pay once per pack.",
  manifest: "/manifest.webmanifest",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0b0b0f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
        <footer className="site-footer">
          <p>18+ only. Unlockd does not allow content involving minors or non-consenting people.</p>
          <Link href="/report">Report content</Link>
        </footer>
      </body>
    </html>
  );
}
