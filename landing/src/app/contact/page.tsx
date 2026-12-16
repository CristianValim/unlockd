import type { Metadata } from "next";
import Link from "next/link";
import { Email } from "@/components/Email";
import { site } from "@/site";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <article>
      <h1>Contact</h1>
      <p>We reply to all messages within {site.responseTime}, in English or Portuguese.</p>

      <div className="card" style={{ margin: "24px 0" }}>
        <h3>Email</h3>
        {site.contactEmail ? (
          <p>
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </p>
        ) : (
          <p className="muted">Our contact email will be published here before launch.</p>
        )}
        <p className="muted">
          Use it for support, refunds, content reports and consent removal, privacy requests, copyright notices and
          requests from authorities. Please put the topic in the subject line.
        </p>
      </div>

      <h2>Billing questions</h2>
      <p>
        Charges appear on your statement under {site.billing.processor}&apos;s name together with &quot;{site.brand}
        &quot;. For help with a charge you can also contact {site.billing.processor}, our payment processor, at{" "}
        <a href={site.billing.processorSupportUrl} rel="noopener noreferrer">
          {site.billing.processorSupportUrl.replace("https://", "")}
        </a>
        .
      </p>

      <h2>Report illegal content</h2>
      <p>
        See the{" "}
        <Link href="/moderation">Moderation &amp; Reports</Link> page for how to report content.
      </p>
    </article>
  );
}
