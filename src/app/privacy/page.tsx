import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { CONSENT_TEXTS } from "@/lib/compliance/consent";

export const metadata = { title: "Privacy Policy · unlockd" };

// Draft wording: must be validated by a lawyer before launch (see PRODUCT.md).
// Keep the data and cookie lists in step with what the code actually stores.
const sections: LegalSection[] = [
  {
    id: "controller",
    title: "Who is responsible for your data",
    body: (
      <p>The company that operates unlockd is the controller of your personal data. Its name, address and a contact address for privacy requests will be published here before launch.</p>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <dl className="legal-dl">
        <dt>Account</dt>
        <dd>Your email address, your password (stored only as a secure hash by our authentication provider), your username, display name, bio and settings such as read receipts.</dd>
        <dt>Consents</dt>
        <dd>When you accept the terms, confirm your age or waive a withdrawal right, we record which text you accepted and its version, the time, your IP address and your browser’s user agent. This is our proof that you agreed.</dd>
        <dt>Age and identity checks</dt>
        <dd>Buyers go through an age check and creators through an identity check, run by specialised providers. What we keep from these checks will be listed here once the providers are chosen.</dd>
        <dt>Purchases</dt>
        <dd>What you bought, when, the price, and the access period. Card details are handled by the payment provider and never reach us.</dd>
        <dt>What you post and send</dt>
        <dd>Posts, comments, packs, services, uploaded media, messages, and who you follow, save or block.</dd>
        <dt>Activity</dt>
        <dd>Whether a creator is online right now (shown to others while they are), when you last read a conversation, and technical logs needed to run and secure the service.</dd>
      </dl>
    ),
  },
  {
    id: "why",
    title: "Why we use it",
    body: (
      <ul>
        <li><b>To provide the service</b> you signed up for: your account, purchases, access to content, messages (contract).</li>
        <li><b>To meet legal duties:</b> age and identity checks, keeping proof of consents, scanning media for child sexual abuse material, handling content reports, tax and accounting records (legal obligation).</li>
        <li><b>To keep unlockd safe:</b> preventing fraud, abuse and account takeovers (legitimate interest).</li>
      </ul>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <ul>
          <li><b>Hosting and storage:</b> our database and file storage are located in the European Union. Media is kept in private storage and shown only through short-lived links.</li>
          <li><b>Payment provider:</b> to process your payments.</li>
          <li><b>Age and identity verification providers:</b> to run the checks described above.</li>
          <li><b>Content scanning:</b> to check media for child sexual abuse material before it is shown.</li>
          <li><b>Authorities:</b> when the law requires it, for example reports of child sexual abuse material.</li>
        </ul>
        <p>Creators see the username of people who buy from them or message them. We do not sell your data or use it for advertising.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>unlockd uses only cookies it needs to work. There are no advertising or tracking cookies.</p>
        <dl className="legal-dl">
          <dt>Sign-in session</dt>
          <dd>Keeps you signed in.</dd>
          <dt>ul_adult</dt>
          <dd>Remembers that you confirmed you are 18 or older, for one year.</dd>
          <dt>ul_following, ul_saved, ul_blocked</dt>
          <dd>Remember follows, saves and blocks of the sample profiles shown while unlockd is in development.</dd>
          <dt>ul_notif_samples</dt>
          <dd>Remembers whether you read or cleared the sample notifications, for one year.</dd>
        </dl>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <p>We keep your account data while your account is open. Proof of consents, purchase records and safety reports are kept for as long as the law requires, even after an account is closed. Exact retention periods will be listed here after legal review.</p>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the GDPR you can ask to see, correct, export or delete your data, object to some uses, or restrict them. You can change most of your details yourself in <Link href="/account">Account settings</Link>.</p>
        <p>If you think we have handled your data wrongly, you can complain to the Portuguese data protection authority (CNPD) or the authority where you live.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>If this policy changes in a way that affects you, we will tell you before the change applies. Each version has its own number, shown at the top of this page.</p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      version={CONSENT_TEXTS.terms.version}
      intro={<p>What personal data unlockd collects, why, who it is shared with, and what you can do about it.</p>}
      sections={sections}
      other={{ href: "/terms", label: "Terms of Service" }}
    />
  );
}
