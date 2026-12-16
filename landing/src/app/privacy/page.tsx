import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  const c = site.company;
  const mail = site.contact.privacyEmail;
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This policy explains how {c.legalName} (&quot;we&quot;) processes personal data when you use {site.brand}, in
        line with the EU General Data Protection Regulation (GDPR) and Portuguese Law 58/2019.
      </p>

      <h2>1. Controller</h2>
      <p>
        {c.legalName}, NIF {c.nif}, {c.address}. Privacy contact:{" "}
        <a href={`mailto:${mail}`}>{mail}</a>.
      </p>

      <h2>2. Data we process, why and on what legal basis</h2>
      <table>
        <thead>
          <tr><th>Data</th><th>Purpose</th><th>Legal basis</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Account data: email, username, password hash</td>
            <td>Create and run your account</td>
            <td>Contract (Art. 6(1)(b))</td>
          </tr>
          <tr>
            <td>Age verification result (we keep the outcome, not your ID document, unless the provider requires otherwise)</td>
            <td>Make sure only adults access the service</td>
            <td>Legal obligation and legitimate interest (Art. 6(1)(c) and (f))</td>
          </tr>
          <tr>
            <td>Purchase history, amounts, transaction IDs from the processor</td>
            <td>Deliver Packs, handle refunds, accounting and tax</td>
            <td>Contract and legal obligation</td>
          </tr>
          <tr>
            <td>Creator identity documents, proof of age and consent records</td>
            <td>Verify creators and depicted persons, prevent illegal content</td>
            <td>Legal obligation and legitimate interest; explicit consent where special category data is involved (Art. 9(2)(a))</td>
          </tr>
          <tr>
            <td>Technical data: IP address, device and browser, logs</td>
            <td>Security, fraud and abuse prevention</td>
            <td>Legitimate interest</td>
          </tr>
          <tr>
            <td>Support messages and reports</td>
            <td>Answer you, handle complaints and content reports</td>
            <td>Contract, legal obligation (EU Digital Services Act)</td>
          </tr>
        </tbody>
      </table>
      <p>
        Your purchases on an adult platform may reveal information about your sex life or sexual orientation. We treat
        this data with extra care, limit access to it, and never use it for advertising or profiling.
      </p>

      <h2>3. Payment data</h2>
      <p>
        Card payments are handled by {site.billing.processor}. You give your card details directly to them; we never
        see or store full card numbers. {site.billing.processor} processes your payment data under its own privacy
        policy.
      </p>

      <h2>4. Who we share data with</h2>
      <ul>
        <li>Hosting and database providers in the EU (for example, Supabase, EU region; Vercel for the website).</li>
        <li>Our payment processor ({site.billing.processor}).</li>
        <li>Age and identity verification providers.</li>
        <li>Email delivery providers.</li>
        <li>Authorities, when the law requires it (for example, reports of child sexual abuse material).</li>
      </ul>
      <p>We do not sell personal data and do not share it for advertising.</p>

      <h2>5. International transfers</h2>
      <p>
        We store data in the EU. Where a provider processes data outside the EEA (for example, the payment processor in
        the United States), we rely on an adequacy decision such as the EU-US Data Privacy Framework or on Standard
        Contractual Clauses.
      </p>

      <h2>6. How long we keep data</h2>
      <ul>
        <li>Account data: while your account is open, then deleted within 30 days of closure.</li>
        <li>Invoices and transaction records: 10 years, as required by Portuguese tax law.</li>
        <li>Creator verification and consent records: as long as the content is available and for the period required by law after removal.</li>
        <li>Security logs: up to 12 months.</li>
      </ul>

      <h2>7. Your rights</h2>
      <p>
        You can ask to access, correct, delete, restrict or port your data, and object to processing based on legitimate
        interest. Where processing relies on consent you can withdraw it at any time. Write to{" "}
        <a href={`mailto:${mail}`}>{mail}</a>; we answer within one month. You can also complain to the Portuguese data
        protection authority, the CNPD (<a href="https://www.cnpd.pt" rel="noopener noreferrer">cnpd.pt</a>), or the
        authority in your EU country.
      </p>

      <h2>8. Cookies</h2>
      <p>
        We only use cookies and local storage that are strictly necessary: to keep you signed in, to remember that you
        confirmed you are 18 or older, and for security. We do not use advertising or tracking cookies. If this
        changes, we will ask for your consent first.
      </p>

      <h2>9. Security</h2>
      <p>
        Data is encrypted in transit and at rest. Content files are stored privately and served only through
        short-lived signed links. Access to personal data is limited to staff who need it.
      </p>

      <h2>10. Changes</h2>
      <p>We will post any changes on this page and notify registered users of material changes.</p>
    </LegalPage>
  );
}
