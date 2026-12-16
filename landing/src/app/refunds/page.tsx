import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { Email } from "@/components/Email";
import { site } from "@/site";

export const metadata: Metadata = { title: "Refund & Chargeback Policy" };

export default function Refunds() {
  return (
    <LegalPage title="Refund & Chargeback Policy">
      <h2>1. One-time purchases</h2>
      <p>
        Every purchase on {site.brand} is a single, one-time payment for access to a Pack for the period chosen by the
        Creator (for example, 15 days or unlimited). There are no subscriptions, trials that convert into paid plans,
        automatic renewals or recurring charges. The price, the access period, the number of items in the Pack and a
        description are shown before you pay. When a fixed access period ends, access simply stops and you are not
        charged again.
      </p>

      <h2>2. Digital content and the right of withdrawal</h2>
      <p>
        Because Packs are digital content delivered immediately, at checkout you expressly agree that access starts
        straight away and acknowledge that you lose the 14-day EU right of withdrawal once access begins. This does not
        affect the refunds below.
      </p>

      <h2>3. When we refund</h2>
      <p>We will refund the full price of a Pack if:</p>
      <ul>
        <li>you were charged more than once for the same Pack (duplicate charge);</li>
        <li>the Pack was not delivered or cannot be accessed because of a technical fault we cannot fix within 5 business days;</li>
        <li>the Pack is materially different from its description (for example, missing items);</li>
        <li>the charge was not authorised by you (please also contact your bank);</li>
        <li>we remove a Pack you bought within 30 days of purchase and before your access period ends, for example after a report or a consent withdrawal;</li>
        <li>we close your account without fault on your part (Packs bought in the last 30 days).</li>
      </ul>
      <p>
        Outside these cases, refunds are at our discretion. We may refuse refunds where there is evidence of abuse, such
        as repeated refund requests after accessing content.
      </p>

      <h2>4. How to request a refund</h2>
      <p>
        Contact us through <Email subject="Refund request" /> within 30 days of the charge with your account email, the Pack name,
        the date and amount, and the reason. We reply within {site.responseTime} and decide within 7 business
        days. Approved refunds are issued through {site.billing.processor} to the original payment method, normally
        within 5 to 10 business days depending on your bank. Access to a refunded Pack is removed.
      </p>
      <p>
        You can also contact {site.billing.processor} billing support at{" "}
        <a href={site.billing.processorSupportUrl} rel="noopener noreferrer">
          {site.billing.processorSupportUrl.replace("https://", "")}
        </a>
        . Charges appear on your statement under {site.billing.processor}&apos;s name together with &quot;{site.brand}&quot;.
      </p>

      <h2>5. Chargebacks</h2>
      <p>
        If you do not recognise a charge, please contact us first: most issues are solved faster that way and a refund
        reaches you sooner than a chargeback. If you file a chargeback, we will provide the card issuer with the
        transaction record and access logs. While a chargeback is open, access to the Pack concerned is suspended, and
        accounts with chargebacks found to be unjustified or fraudulent may be closed. This does not limit your rights
        under the law or with your card issuer.
      </p>

      <h2>6. Cancellation</h2>
      <p>
        As there are no subscriptions, there is nothing to cancel. You can close your account at any time; see the{" "}
        <Link href="/terms">Terms of Service</Link>.
      </p>

      <h2>7. Complaints</h2>
      <p>
        If you are unhappy with a refund decision, reply to our email or write to us through{" "}
        <Email subject="Refund complaint" />. Complaints are reviewed by a different team member and answered within 7
        business days. You may also use the dispute resolution options in the <Link href="/terms">Terms</Link>.
      </p>
    </LegalPage>
  );
}
