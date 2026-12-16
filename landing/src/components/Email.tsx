import Link from "next/link";
import { site } from "@/site";

/** Contact email link, or a link to the Contact page while no mailbox is set. */
export function Email({ subject }: { subject?: string }) {
  if (!site.contactEmail) return <Link href="/contact">our Contact page</Link>;
  const href = `mailto:${site.contactEmail}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
  return <a href={href}>{site.contactEmail}</a>;
}
