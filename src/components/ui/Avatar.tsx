import Link from "next/link";
import type { ProfileSummary } from "@/lib/data";

function initials(name: string) {
  const parts = name.replace(/[^\p{L}\s]/gu, "").trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

export function Avatar({
  person,
  size = 2.5,
  link = false,
  showPresence = true,
}: {
  person: Pick<ProfileSummary, "name" | "hue" | "online" | "handle">;
  size?: number;
  link?: boolean;
  showPresence?: boolean;
}) {
  const style = { "--h": person.hue, "--size": `${size}rem` } as React.CSSProperties;
  const inner = (
    <>
      <span aria-hidden="true">{initials(person.name)}</span>
      {showPresence && person.online && <span className="presence" title="Online now" />}
    </>
  );
  if (link) {
    return (
      <Link href={`/u/${person.handle}`} className="avatar" style={style} aria-label={person.name}>
        {inner}
      </Link>
    );
  }
  return (
    <span className="avatar" style={style} role="img" aria-label={person.online ? `${person.name}, online` : person.name}>
      {inner}
    </span>
  );
}
