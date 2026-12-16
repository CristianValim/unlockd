import type { Metadata } from "next";
import { site } from "@/site";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  const c = site.company;
  const k = site.contact;
  return (
    <article>
      <h1>Contact</h1>
      <p>We reply to all messages within {k.responseTime}, in English or Portuguese.</p>

      <div className="grid">
        <div className="card">
          <h3>Customer support</h3>
          <p className="muted">Account, access, purchases and refunds</p>
          <p><a href={`mailto:${k.supportEmail}`}>{k.supportEmail}</a></p>
          <p>{k.phone}</p>
        </div>
        <div className="card">
          <h3>Report content</h3>
          <p className="muted">Illegal content, non-consent, takedowns</p>
          <p><a href={`mailto:${k.abuseEmail}`}>{k.abuseEmail}</a></p>
        </div>
        <div className="card">
          <h3>Privacy</h3>
          <p className="muted">GDPR requests</p>
          <p><a href={`mailto:${k.privacyEmail}`}>{k.privacyEmail}</a></p>
        </div>
        <div className="card">
          <h3>Legal and authorities</h3>
          <p className="muted">Copyright, DSA point of contact</p>
          <p><a href={`mailto:${k.legalEmail}`}>{k.legalEmail}</a></p>
        </div>
      </div>

      <h2>Billing questions</h2>
      <p>
        Charges appear on your statement as <strong>{site.billing.descriptor}</strong>. For help with a charge you can
        also contact {site.billing.processor}, our payment processor, at{" "}
        <a href={site.billing.processorSupportUrl} rel="noopener noreferrer">
          {site.billing.processorSupportUrl.replace("https://", "")}
        </a>
        .
      </p>

      <h2>Company details</h2>
      <table>
        <tbody>
          <tr><th>Company</th><td>{c.legalName}</td></tr>
          <tr><th>Tax number (NIF)</th><td>{c.nif}</td></tr>
          <tr><th>Registered address</th><td>{c.address}</td></tr>
          <tr><th>Registry</th><td>{c.registry}</td></tr>
          <tr><th>Email</th><td><a href={`mailto:${k.supportEmail}`}>{k.supportEmail}</a></td></tr>
          <tr><th>Phone</th><td>{k.phone}</td></tr>
        </tbody>
      </table>
      <p>
        Complaints Book (Livro de Reclamações):{" "}
        <a href="https://www.livroreclamacoes.pt" rel="noopener noreferrer">livroreclamacoes.pt</a>
      </p>
    </article>
  );
}
