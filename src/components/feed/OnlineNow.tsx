"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { ChatButton } from "@/components/ui/ChatButton";
import type { ProfileSummary } from "@/lib/data/types";
import { usePresence } from "@/components/presence/PresenceProvider";

/** Sample creators from the server plus real creators online right now, minus blocked people. */
function useOnline(people: ProfileSummary[], hidden: string[]) {
  const { creators } = usePresence();
  const live = creators.filter((c) => !hidden.includes(c.handle) && !people.some((p) => p.id === c.id));
  return [...live, ...people];
}

export function OnlinePanel({ people: initial, signedIn, hidden = [], selfId }: { people: ProfileSummary[]; signedIn: boolean; hidden?: string[]; selfId?: string | null }) {
  const people = useOnline(initial, hidden).filter((p) => p.id !== selfId);
  return (
    <section className="panel" aria-labelledby="online-title">
      <h2 id="online-title">
        <span className="live-dot" aria-hidden="true" /> Online now <span className="n">{people.length}</span>
      </h2>
      {people.length === 0 ? (
        <p className="muted" style={{ margin: 0, fontSize: "0.875rem" }}>No creators online right now. Check back tonight.</p>
      ) : (
        <ul className="online-list">
          {people.map((p) => (
            <li key={p.id}>
              <Avatar person={p} size={2.25} link />
              <Link href={`/u/${p.handle}`} className="who">
                <b>{p.name}</b>
                <span>{p.tags.join(" · ") || `@${p.handle}`}</span>
              </Link>
              <ChatButton person={p} signedIn={signedIn} small />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Compact horizontal list for narrow screens, where the side panel is hidden. */
export function OnlineStrip({ people: initial, hidden = [], selfId }: { people: ProfileSummary[]; hidden?: string[]; selfId?: string | null }) {
  const people = useOnline(initial, hidden).filter((p) => p.id !== selfId);
  if (people.length === 0) return null;
  return (
    <>
    <p className="strip-title" aria-hidden="true"><span className="live-dot" /> Online now</p>
    <nav className="online-strip" aria-label="Creators online now">
      {people.map((p) => (
        <Link key={p.id} href={`/u/${p.handle}`} className="item">
          <span className="ring"><Avatar person={p} size={3.25} showPresence={false} /></span>
          <span>{p.name.split(" ")[0]}</span>
        </Link>
      ))}
    </nav>
    </>
  );
}
