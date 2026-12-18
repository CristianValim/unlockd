import Link from "next/link";
import { FileWarning } from "lucide-react";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/** Shared layout for the Terms and the Privacy Policy: title, version, contents, sections. */
export function LegalPage({
  title,
  intro,
  version,
  sections,
  other,
}: {
  title: string;
  intro: React.ReactNode;
  version: string;
  sections: LegalSection[];
  other: { href: string; label: string };
}) {
  return (
    <main className="legal">
      <header className="legal-head">
        <h1>{title}</h1>
        <p className="legal-version">Version {version}</p>
        <div className="legal-intro">{intro}</div>
      </header>

      {/* The wording is not final; say so on the page rather than presenting a draft as binding text. */}
      <div className="callout" role="note">
        <FileWarning size={20} aria-hidden="true" />
        <div>
          <h2>Draft under legal review</h2>
          <p>This text describes how unlockd works today. It is being reviewed by a lawyer and may change before launch.</p>
        </div>
      </div>

      <nav className="legal-toc" aria-label="Contents">
        <h2>Contents</h2>
        <ol>
          {sections.map((s) => (
            <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>
          ))}
        </ol>
      </nav>

      {sections.map((s, i) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
          <h2 id={`${s.id}-h`}><span className="n num">{i + 1}.</span> {s.title}</h2>
          {s.body}
        </section>
      ))}

      <p className="legal-other">See also: <Link href={other.href}>{other.label}</Link></p>
    </main>
  );
}
