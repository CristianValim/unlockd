import { ReportForm } from "./ReportForm";

export const metadata = { title: "Report content · unlockd" };

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const { url } = await searchParams;
  const defaultUrl = url?.startsWith("/") ? `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${url}` : "";
  return (
    <main>
      <h1>Report content</h1>
      <p className="muted">Tell us about content you believe is illegal or breaks our rules. Reports can be anonymous.</p>
      <ReportForm defaultUrl={defaultUrl} />
    </main>
  );
}
