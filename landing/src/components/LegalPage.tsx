import { site } from "@/site";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article>
      <h1>{title}</h1>
      <p className="muted">Last updated: {site.lastUpdated}</p>
      {children}
    </article>
  );
}
