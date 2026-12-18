"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import type { ProfileSummary } from "@/lib/data/types";
import { usePresence } from "@/components/presence/PresenceProvider";

/** Sample creators from the server plus real creators online right now, minus blocked people. */
function useOnline(people: ProfileSummary[], hidden: string[]) {
  const { creators } = usePresence();
  const live = creators.filter((c) => !hidden.includes(c.handle) && !people.some((p) => p.id === c.id));
  return [...live, ...people];
}

/** Creators online now, as a row of story rings across the top of the feed. */
export function OnlineStrip({ people: initial, hidden = [], selfId }: { people: ProfileSummary[]; hidden?: string[]; selfId?: string | null }) {
  const people = useOnline(initial, hidden).filter((p) => p.id !== selfId);
  if (people.length === 0) return null;
  return (
    <nav className="stories" aria-label={`Creators online now: ${people.length}`}>
      <ul>
        {people.map((p) => (
          <li key={p.id}>
            <Link href={`/u/${p.handle}`} className="story">
              <span className="ring"><Avatar person={p} size={3.5} showPresence={false} decorative /></span>
              <span className="name">{p.name.split(" ")[0]}</span>
              <span className="sr-only">, online now</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
