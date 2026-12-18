"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Store } from "lucide-react";
import type { ChatContext, ChatContextItem } from "@/lib/data/chat-context";

/**
 * What the two of you have bought from each other, so neither has to look it up before replying.
 * A buyer who hasn't bought from this creator yet gets a way to their packs and services.
 */
export function ContextStrip({ context, handle }: { context: ChatContext; handle: string }) {
  const { sold, bought, meIsCreator, otherIsCreator } = context;
  const none = !sold.length && !bought.length;
  if (none && !meIsCreator && !otherIsCreator) return null;
  return (
    <section className="chat-context" aria-label="Purchases between you">
      {sold.length > 0 && <Group label="Bought from you" items={sold} />}
      {bought.length > 0 && <Group label="You bought" items={bought} />}
      {none && meIsCreator && (
        <p className="ctx-none"><ShoppingBag size={14} aria-hidden /> Hasn&apos;t bought from you yet</p>
      )}
      {!bought.length && otherIsCreator && (
        <Link href={`/u/${handle}`} className="ctx-item ctx-offers">
          <Store size={14} aria-hidden /> <b>See packs and services</b>
        </Link>
      )}
    </section>
  );
}

const SHOWN = 3;

function Group({ label, items }: { label: string; items: ChatContextItem[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, SHOWN);
  return (
    <div className="ctx-group">
      <span className="ctx-label"><ShoppingBag size={14} aria-hidden /> {label}</span>
      <ul>
        {shown.map((i) => (
          <li key={i.key}>
            <Link href={i.href} className="ctx-item" data-tone={i.tone || undefined}>
              <b>{i.title}</b>
              <span>{i.detail}</span>
            </Link>
          </li>
        ))}
        {items.length > SHOWN && (
          <li>
            <button type="button" className="ctx-more" aria-expanded={all} onClick={() => setAll((a) => !a)}>
              {all ? "Show fewer" : `+${items.length - SHOWN} more`}
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
