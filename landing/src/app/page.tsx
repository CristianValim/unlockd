import Link from "next/link";
import { Email } from "@/components/Email";
import { site } from "@/site";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Creator packs for adults. Pay once, keep them for life.</h1>
        <p className="lead">
          {site.brand} is an adults-only (18+) marketplace where verified independent creators sell
          content packs. Buy a pack with a single payment and get lifetime access to it in your
          library. No subscriptions, no recurring charges.
        </p>
        <div className="notice">
          <strong>18+ only.</strong> Access is restricted to adults who are 18 or older and for whom
          adult content is legal where they live. No explicit content is shown on this public page.
        </div>
      </section>

      <section id="how-it-works">
        <h2>How it works</h2>
        <div className="grid">
          <div className="card">
            <h3>1. Create an account</h3>
            <p className="muted">Sign up with your email and confirm you are at least 18. Age verification is required before you can buy.</p>
          </div>
          <div className="card">
            <h3>2. Choose a pack</h3>
            <p className="muted">Each pack has a clear description, the number of items it contains and a fixed price in {site.billing.currency}, shown before checkout.</p>
          </div>
          <div className="card">
            <h3>3. Pay once</h3>
            <p className="muted">Checkout is handled securely by {site.billing.processor}. One-time payment only. We never store your card details.</p>
          </div>
          <div className="card">
            <h3>4. Lifetime access</h3>
            <p className="muted">The pack is added to your private library and stays available for as long as your account and the service exist.</p>
          </div>
        </div>
      </section>

      <section>
        <h2>For creators</h2>
        <p>
          Creators must pass identity and age verification before publishing. Every person who appears in
          a pack must be a verified adult who has given documented consent to the recording and to its
          publication. Every pack is reviewed before it goes on sale.
        </p>
      </section>

      <section>
        <h2>Safety and trust</h2>
        <ul>
          <li>Verified, consenting adults only. Zero tolerance for illegal or non-consensual content.</li>
          <li>Content is reviewed before publication and can be reported at any time.</li>
          <li>Complaints are handled within 7 business days. Read our <Link href="/moderation">moderation and reporting policy</Link>.</li>
          <li>Your data is processed under the GDPR and stored in the EU. See the <Link href="/privacy">Privacy Policy</Link>.</li>
          <li>Clear <Link href="/refunds">refund and chargeback policy</Link>.</li>
        </ul>
      </section>

      <section>
        <h2>Billing</h2>
        <p>
          All payments are one-time charges processed by {site.billing.processor}. The charge appears on your
          card statement under {site.billing.processor}&apos;s name together with &quot;{site.brand}&quot;. For help with a charge, contact us through{" "}
          <Email /> or {site.billing.processor} at{" "}
          <a href={site.billing.processorSupportUrl} rel="noopener noreferrer">{site.billing.processorSupportUrl.replace("https://", "")}</a>.
        </p>
      </section>
    </>
  );
}
