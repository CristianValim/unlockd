import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { CONSENT_TEXTS } from "@/lib/compliance/consent";

export const metadata = { title: "Terms of Service · unlockd" };

// Draft wording: must be validated by a lawyer before launch (see PRODUCT.md).
const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>These terms apply to everyone who uses unlockd: visitors, buyers and creators. By creating an account you accept them, together with the <Link href="/privacy">Privacy Policy</Link>.</p>
        <p>The company that operates unlockd, its registered address and its registration number will be published here before launch.</p>
      </>
    ),
  },
  {
    id: "age",
    title: "Adults only",
    body: (
      <>
        <p>unlockd shows sexually explicit content. You may only use it if you are at least 18 years old and viewing adult content is legal where you live.</p>
        <ul>
          <li>Signed-out visitors must confirm they are 18 or older. Adult media stays blurred until they sign in.</li>
          <li>Buyers must pass an age check before buying.</li>
          <li>Creators must verify their identity before they can sell.</li>
        </ul>
        <p>If we learn that an account belongs to someone under 18, we close it.</p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <ul>
        <li>Keep your login details private. You are responsible for what happens in your account.</li>
        <li>You get a username automatically and can change it in Account settings.</li>
        <li>Do not impersonate another person or create accounts to get around a block or a suspension.</li>
      </ul>
    ),
  },
  {
    id: "packs",
    title: "Buying packs",
    body: (
      <>
        <p>A pack is a set of digital content sold by a creator for a single price. There is no subscription and nothing renews.</p>
        <ul>
          <li>The price and how long you keep access (a number of days, or unlimited) are shown before you pay.</li>
          <li>The access period is fixed when you pay. If the creator changes it later, your purchase is not affected.</li>
          <li>Access is personal. Do not share, resell or republish pack content.</li>
        </ul>
        <p>Because access starts immediately, you are asked to confirm the following at checkout:</p>
        <blockquote>{CONSENT_TEXTS.immediate_access_waiver.text}</blockquote>
      </>
    ),
  },
  {
    id: "services",
    title: "Buying services",
    body: (
      <>
        <p>A service is a custom request you pay a creator to fulfil, with a note from you and a delivery time set by the creator. The creator marks it delivered from their studio, and you see its status in your Library.</p>
        <p>At checkout you are asked to confirm:</p>
        <blockquote>{CONSENT_TEXTS.service_performance_waiver.text}</blockquote>
      </>
    ),
  },
  {
    id: "payments",
    title: "Payments",
    body: (
      <ul>
        <li>Payments are handled by a third-party payment provider. unlockd does not receive or store your full card details.</li>
        <li>Access to a pack or service is granted only once the provider confirms the payment, and is removed if a payment is reversed.</li>
      </ul>
    ),
  },
  {
    id: "creators",
    title: "Selling as a creator",
    body: (
      <ul>
        <li>You must verify your identity before publishing paid content.</li>
        <li>You may only upload content you own or have the rights to sell.</li>
        <li>Every person who appears in your content must be an adult who has consented to being recorded and to the content being sold. You must be able to prove this if asked.</li>
        <li>You set your own prices and access periods. Changes apply only to future purchases.</li>
        <li>Fees, payouts and tax responsibilities will be set out here before payments go live.</li>
      </ul>
    ),
  },
  {
    id: "rules",
    title: "Content rules",
    body: (
      <>
        <p>The following are never allowed and are removed and reported to the authorities where the law requires it:</p>
        <ul>
          <li>Any content that sexualises minors, or appears to.</li>
          <li>Content made or shared without the consent of everyone in it, including hidden-camera content and intimate images shared without permission.</li>
          <li>Content showing violence, coercion or incapacity in a sexual context.</li>
          <li>Content that is otherwise illegal in the European Union or Portugal.</li>
        </ul>
        <p>Every image and video is scanned for child sexual abuse material before anyone can see it.</p>
      </>
    ),
  },
  {
    id: "messages",
    title: "Messages and blocking",
    body: (
      <p>Any two accounts can message each other, with or without a purchase. You can block anyone; blocked people cannot message you and their posts stop appearing for you. Harassment, threats and spam are not allowed.</p>
    ),
  },
  {
    id: "reporting",
    title: "Reporting content",
    body: (
      <p>Anyone, signed in or not, can report content they believe is illegal or breaks these rules using the <Link href="/report">report form</Link>. Reports can be anonymous. We review reports and tell the reporter and the uploader what we decided when we have a way to reach them, in line with the EU Digital Services Act.</p>
    ),
  },
  {
    id: "enforcement",
    title: "Suspension and closing accounts",
    body: (
      <ul>
        <li>We may remove content, limit an account or close it if these terms are broken. We will tell you why, unless the law prevents it.</li>
        <li>You can ask us to review a decision about your account or content.</li>
        <li>You can close your account at any time. Purchases you made stay subject to the access period you bought.</li>
      </ul>
    ),
  },
  {
    id: "changes",
    title: "Changes and applicable law",
    body: (
      <>
        <p>If these terms change, we will show you the new version and ask you to accept it before you continue using your account. Each version has its own number, shown at the top of this page.</p>
        <p>The applicable law, the competent courts and the limits of liability will be added after legal review. Nothing in these terms limits your rights as a consumer under EU or Portuguese law.</p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      version={CONSENT_TEXTS.terms.version}
      intro={<p>The rules for using unlockd: who can use it, how buying works, what creators agree to, and what isn’t allowed.</p>}
      sections={sections}
      other={{ href: "/privacy", label: "Privacy Policy" }}
    />
  );
}
