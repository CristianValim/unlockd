import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { cookies } from "next/headers";
import { AppShell } from "@/components/shell/AppShell";
import { AgeGate } from "@/components/shell/AgeGate";
import { getViewer } from "@/lib/data";
import "./globals.css";

const onest = Onest({ subsets: ["latin", "latin-ext"], variable: "--font-onest", display: "swap" });

export const metadata: Metadata = {
  title: "unlockd",
  description: "Adults-only creator packs. Pay once per pack.",
  manifest: "/manifest.webmanifest",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#17121f" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [viewer, store] = await Promise.all([getViewer(), cookies()]);
  const showGate = !viewer.signedIn && store.get("ul_adult")?.value !== "1";
  return (
    <html lang="en" className={onest.variable}>
      <body>
        <AppShell>{children}</AppShell>
        {showGate && <AgeGate />}
      </body>
    </html>
  );
}
