"use client";

import Link from "next/link";
import type { ProfileSummary } from "@/lib/data/types";
import { usePresence } from "@/components/presence/PresenceProvider";

function initials(name: string) {
  const parts = name.replace(/[^\p{L}\s]/gu, "").trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

export function Avatar({
  person,
  size = 2.5,
  link = false,
  showPresence = true,
  decorative = false,
}: {
  person: Pick<ProfileSummary, "name" | "hue" | "online" | "handle"> & { id?: string };
  size?: number;
  link?: boolean;
  showPresence?: boolean;
  /** Next to the person's name already, so screen readers skip it. */
  decorative?: boolean;
}) {
  const { ids } = usePresence();
  const online = person.online || (!!person.id && ids.has(person.id));
  const style = { "--h": person.hue, "--size": `${size}rem` } as React.CSSProperties;
  const inner = (
    <>
      <span aria-hidden="true">{initials(person.name)}</span>
      {showPresence && online && <span className="presence" title="Online now" />}
    </>
  );
  if (link) {
    return (
      <Link href={`/u/${person.handle}`} className="avatar" style={style} aria-label={person.name}>
        {inner}
      </Link>
    );
  }
  if (decorative) {
    return (
      <span className="avatar" style={style} aria-hidden="true">
        {inner}
      </span>
    );
  }
  return (
    <span className="avatar" style={style} role="img" aria-label={online ? `${person.name}, online` : person.name}>
      {inner}
    </span>
  );
}
