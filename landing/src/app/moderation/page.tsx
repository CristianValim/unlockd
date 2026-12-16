import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/site";

export const metadata: Metadata = { title: "Content, Moderation & Reports" };

export default function Moderation() {
  const abuse = site.contact.abuseEmail;
  return (
    <LegalPage title="Content, Moderation & Reporting Policy">
      <p>
        This page explains what content is allowed on {site.brand}, how we review it, how anyone can report content, and
        how complaints and appeals are handled. It is also our notice-and-action mechanism under the EU Digital Services
        Act (DSA).
      </p>

      <h2>1. Prohibited content</h2>
      <p>The following is never allowed, and will be removed and, where required, reported to the authorities:</p>
      <ul>
        <li>any content involving, depicting or suggesting minors, including &quot;age play&quot; or content where a person looks underage;</li>
        <li>non-consensual content, including hidden-camera, leaked, &quot;revenge&quot; or intoxicated-person content;</li>
        <li>rape, incest, bestiality, necrophilia, or content depicting serious violence or real harm;</li>
        <li>content of anyone who has not given verified, documented consent to recording and publication;</li>
        <li>deepfakes or AI-altered content of real people without their verified consent;</li>
        <li>content promoting prostitution, human trafficking or sexual exploitation, or offers to meet in person;</li>
        <li>content that infringes copyright or other rights, hate speech, or any other unlawful content.</li>
      </ul>

      <h2>2. Verification and review before publication</h2>
      <ul>
        <li>Creators must pass identity and age verification before they can upload.</li>
        <li>Every person depicted must be identified, age-verified and must have signed a consent to recording and publication.</li>
        <li>Every Pack is reviewed by a trained human moderator before it goes on sale. Uploads are also checked with automated tools against known illegal material.</li>
        <li>No livestreaming. Only pre-recorded, reviewed content is sold.</li>
      </ul>

      <h2>3. How to report content</h2>
      <p>
        Anyone, with or without an account, can report content. Use the &quot;Report&quot; button on any Pack, or email{" "}
        <a href={`mailto:${abuse}`}>{abuse}</a> with:
      </p>
      <ul>
        <li>the link to the content or Pack;</li>
        <li>why you believe it breaks the law or this policy;</li>
        <li>your name and email (optional for reports of child sexual abuse material);</li>
        <li>a statement that the information is accurate and given in good faith.</li>
      </ul>
      <p>
        <strong>If you appear in content and did not consent</strong>, or want to withdraw your consent, write to{" "}
        <a href={`mailto:${abuse}`}>{abuse}</a> with the subject &quot;Consent removal&quot;. The content is taken
        offline while we review it, normally within 24 hours, and you do not need an account.
      </p>
      <p>
        Suspected child sexual abuse material is removed immediately and reported to the competent authorities and to
        organisations such as NCMEC. You can also report it directly to the Polícia Judiciária or to INHOPE hotlines.
      </p>

      <h2>4. What happens after a report</h2>
      <ul>
        <li>We acknowledge every report without undue delay.</li>
        <li>Reports of illegal content, minors or non-consent are prioritised and the content is restricted while reviewed.</li>
        <li>All reports and complaints are reviewed and resolved within 7 business days.</li>
        <li>We tell the reporter and the Creator what we decided and why (statement of reasons), unless the law prevents it.</li>
      </ul>

      <h2>5. Appeals</h2>
      <p>
        If you disagree with a moderation decision, as a reporter, a Creator or a depicted person, you can appeal within 6
        months by replying to our decision or writing to <a href={`mailto:${abuse}`}>{abuse}</a>. Appeals are reviewed by
        a different person from the one who made the original decision and answered within 7 business days. If a dispute
        about whether a depicted person consented cannot be resolved, the content stays removed. Under the DSA you may
        also go to a certified out-of-court dispute settlement body or to the courts.
      </p>

      <h2>6. Complaints</h2>
      <p>
        General complaints about the service, billing or our handling of a report can be sent to{" "}
        <a href={`mailto:${site.contact.supportEmail}`}>{site.contact.supportEmail}</a>. We resolve complaints within 7
        business days.
      </p>

      <h2>7. Repeat offenders</h2>
      <p>
        Accounts that upload prohibited content are suspended. Accounts that repeatedly upload or report in bad faith are
        closed. Creators who upload illegal content are banned permanently and reported to the authorities.
      </p>

      <h2>8. DSA point of contact</h2>
      <p>
        Point of contact for authorities and users under the DSA:{" "}
        <a href={`mailto:${site.contact.legalEmail}`}>{site.contact.legalEmail}</a>. Languages: English and Portuguese.
      </p>
    </LegalPage>
  );
}
