import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { Email } from "@/components/Email";
import { site } from "@/site";

export const metadata: Metadata = { title: "Terms of Service" };

export default function Terms() {
  return (
    <LegalPage title="Terms of Service">
      <h2>1. Who we are</h2>
      <p>
        {site.brand} (&quot;{site.brand}&quot;, &quot;we&quot;, &quot;us&quot;) is an online service based in
        Portugal. You can contact us through <Email />.
      </p>

      <h2>2. Acceptance</h2>
      <p>
        By creating an account or using the service you agree to these Terms, our{" "}
        <Link href="/privacy">Privacy Policy</Link>, our <Link href="/refunds">Refund &amp; Chargeback Policy</Link>{" "}
        and our <Link href="/moderation">Content &amp; Moderation Policy</Link>. If you do not agree, do not use the
        service.
      </p>

      <h2>3. Eligibility: adults only</h2>
      <p>
        You must be at least 18 years old, or the age of majority in your jurisdiction if higher, and accessing adult
        content must be legal where you are. We verify age before any purchase. We will close accounts that we believe
        belong to minors. You must not let anyone under 18 access your account or purchased content.
      </p>

      <h2>4. The service</h2>
      <p>
        {site.brand} is a marketplace where independent creators (&quot;Creators&quot;) offer digital content packs
        (&quot;Packs&quot;) to adult buyers (&quot;Buyers&quot;). Each Pack is sold for a fixed price shown before
        checkout. A purchase is a <strong>one-time payment</strong>. There are no subscriptions and no recurring
        charges.
      </p>

      <h2>5. Access period and licence</h2>
      <p>
        Each Creator chooses how long buyers can access a Pack: a fixed period (for example, 15 days) or unlimited
        access. The access period is shown on the Pack page and at checkout, before you pay, and applies to that
        purchase even if the Creator later changes it for new buyers.
      </p>
      <p>
        When your payment is confirmed you receive a personal, non-exclusive, non-transferable, revocable licence to
        view the Pack through your {site.brand} account for personal, non-commercial use, for that access period. A
        fixed period starts when the payment is confirmed and ends automatically, with no renewal or further charge.
        &quot;Unlimited&quot; access means access for as long as your account exists and remains in good standing and
        the service is operated. If we ever stop operating the service, we will give at least 30 days&apos; notice.
      </p>
      <p>
        Content may be removed where required by law, following a valid report, or where a depicted person withdraws
        consent as described in our <Link href="/moderation">Moderation Policy</Link>. In that case we will offer a
        refund or credit as set out in the <Link href="/refunds">Refund Policy</Link>.
      </p>

      <h2>6. Prices and payment</h2>
      <p>
        Prices are shown in {site.billing.currency} and include VAT where applicable. Payments are processed by{" "}
        {site.billing.processor}, which acts as our payment processor and merchant of record for card transactions.
        The charge will appear on your statement under {site.billing.processor}&apos;s name together with &quot;{site.brand}&quot;. We do not receive or
        store your full card details.
      </p>

      <h2>7. Right of withdrawal for digital content</h2>
      <p>
        Under EU consumer law you normally have 14 days to withdraw from a distance contract. For digital content that
        is not supplied on a physical medium, this right is lost once supply begins with your prior express consent
        and your acknowledgement that you lose the right of withdrawal. At checkout we ask for this consent before
        giving you access. See our <Link href="/refunds">Refund Policy</Link> for the cases in which we still refund.
      </p>

      <h2>8. Your account</h2>
      <ul>
        <li>Provide accurate information and keep your login details secure.</li>
        <li>One person per account. Accounts may not be shared, sold or transferred.</li>
        <li>You are responsible for activity on your account.</li>
      </ul>

      <h2>9. Prohibited use</h2>
      <p>You must not:</p>
      <ul>
        <li>download, record, screenshot, copy, redistribute, resell or publicly share any content;</li>
        <li>use bots, scrapers or other automated means to access the service;</li>
        <li>attempt to bypass access controls, age verification or payment;</li>
        <li>harass, threaten or attempt to identify or locate Creators or other users;</li>
        <li>upload, request or promote any content prohibited by our <Link href="/moderation">Content Policy</Link>;</li>
        <li>use the service for any unlawful purpose or in breach of these Terms.</li>
      </ul>

      <h2>10. Creators</h2>
      <p>
        Creators are bound by separate Creator Terms. Among other obligations, Creators must pass identity and age
        verification, hold all rights to the content they upload, and keep documented proof of age, identity and
        consent (including consent to publication) for every person who appears in their content. Creators are
        responsible for their content. We review content before publication but do not endorse it.
      </p>

      <h2>11. Intellectual property</h2>
      <p>
        Creators keep ownership of their content. The {site.brand} name, logo, software and site design belong to{" "}
        {site.brand}. Copyright notices can be sent through <Email subject="Copyright notice" />.
      </p>

      <h2>12. Suspension and termination</h2>
      <p>
        You can close your account at any time from your settings or by contacting support. We may suspend or close an
        account that breaches these Terms, is involved in fraud or abusive chargebacks, or where required by law.
        Where we close an account without fault on your part, we will refund Packs bought in the previous 30 days.
      </p>

      <h2>13. Liability</h2>
      <p>
        Nothing in these Terms limits liability that cannot be limited by law, including for death or personal injury
        caused by negligence, fraud, or your statutory rights as a consumer. Otherwise, our total liability to you is
        limited to the amount you paid us in the 12 months before the claim.
      </p>

      <h2>14. Complaints and disputes</h2>
      <p>
        Please contact us first through <Email subject="Complaint" />; we
        resolve complaints within 7 business days. Under Portuguese law you may also use the Complaints Book (Livro de
        Reclamações) at{" "}
        <a href="https://www.livroreclamacoes.pt" rel="noopener noreferrer">livroreclamacoes.pt</a> or an alternative
        dispute resolution entity (for example, the Centro de Arbitragem de Conflitos de Consumo de Lisboa, or the
        entity for your area listed at{" "}
        <a href="https://www.consumidor.gov.pt" rel="noopener noreferrer">consumidor.gov.pt</a>).
      </p>

      <h2>15. Governing law</h2>
      <p>
        These Terms are governed by Portuguese law. If you are a consumer resident in another EU country you also keep
        the protection of the mandatory rules of your country of residence and may bring proceedings there.
      </p>

      <h2>16. Changes</h2>
      <p>
        We may update these Terms. We will notify registered users of material changes at least 15 days before they
        take effect. Changes never reduce access to Packs you have already bought.
      </p>
    </LegalPage>
  );
}
