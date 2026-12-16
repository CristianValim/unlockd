import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { Email } from "@/components/Email";
import { site } from "@/site";

export const metadata: Metadata = { title: "18+ Notice & 2257 Statement" };

export default function AdultNotice() {
  return (
    <LegalPage title="18+ Adult Content Notice & 18 U.S.C. 2257 Statement">
      <div className="notice">
        <strong>Warning: adults only.</strong> {site.brand} gives access to sexually explicit material created by and
        for adults. Do not continue if you are under 18 (or the age of majority where you live), if adult material
        offends you, or if it is illegal to view it in your location.
      </div>

      <h2>Age restriction</h2>
      <ul>
        <li>All users must be 18 or older. Age is verified before any purchase.</li>
        <li>No explicit content is shown on public pages. Content is only available inside a verified adult&apos;s account.</li>
        <li>
          Parents and guardians can use filtering tools to block adult sites. This site is labelled with the RTA
          (Restricted To Adults) label to help those tools.
        </li>
      </ul>

      <h2>Age and consent of depicted persons</h2>
      <p>
        Every person who appears in content on {site.brand} was 18 years of age or older at the time the content was
        created. Before content is published, the uploading Creator must be identity and age verified, and must provide
        verified identity, proof of age and signed consent to both the recording and its publication for every person
        depicted. Content without these records is not published.
      </p>
      <p>
        Content involving minors, non-consensual acts or any other illegal material is strictly prohibited. See our{" "}
        <Link href="/moderation">Content &amp; Moderation Policy</Link>. To report content, use{" "}
        <Email subject="Content report" />.
      </p>

      <h2>18 U.S.C. 2257 Record-Keeping Requirements Compliance Statement</h2>
      <p>
        All models, actors, actresses and other persons who appear in any visual depiction of actual or simulated
        sexually explicit conduct appearing on or otherwise contained in this website were over the age of eighteen (18)
        years at the time of the creation of such depictions.
      </p>
      <p>
        The records required by 18 U.S.C. 2257 and 28 C.F.R. 75 for the materials contained in this website are kept by
        the producers of that content (the Creators) and copies are held by {site.brand}. Requests from authorities can
        be sent through <Email subject="2257 records request" />.
      </p>
      <p className="muted">
        {site.brand} is not the primary producer (as that term is defined in 18 U.S.C. 2257) of the visual
        content contained in the website. Content is produced by independent Creators who are required to maintain
        records for their own content and to provide them to us on request.
      </p>
    </LegalPage>
  );
}
