"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ban, Flag, Link2, MoreHorizontal } from "lucide-react";
import { toggleBlock } from "@/app/_actions/prefs";

/** "…" menu for posts, profiles and chats: copy link, report, block. */
export function MoreMenu({
  handle,
  name,
  path,
  label = "More options",
  copyLabel = "Copy link",
}: {
  handle: string;
  name: string;
  path: string;
  label?: string;
  /** Says what the copied link points to when the menu sits on something else, such as a chat. */
  copyLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) {
        setOpen(false);
        setConfirmBlock(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const reportHref = `/report?url=${encodeURIComponent(path)}`;

  return (
    <div className="menu-wrap" ref={ref}>
      <button type="button" className="icon-btn" aria-label={label} aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((o) => !o)}>
        <MoreHorizontal size={19} />
      </button>
      {open && (
        <div className="menu" role="menu">
          {note ? (
            <p className="note" role="status">{note}</p>
          ) : (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={async () => {
                  await navigator.clipboard?.writeText(new URL(path, location.origin).toString());
                  setNote("Link copied.");
                  setTimeout(() => setOpen(false), 900);
                }}
              >
                <Link2 size={16} /> {copyLabel}
              </button>
              <Link href={reportHref} role="menuitem">
                <Flag size={16} /> Report
              </Link>
              {confirmBlock ? (
                <button
                  type="button"
                  role="menuitem"
                  className="danger"
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      await toggleBlock(handle);
                      setNote(`You blocked ${name}. You won't see their posts or messages.`);
                      // An open chat closes at once instead of failing on the next send.
                      router.refresh();
                    })
                  }
                >
                  <Ban size={16} /> Confirm: block {name}
                </button>
              ) : (
                <button type="button" role="menuitem" className="danger" onClick={() => setConfirmBlock(true)}>
                  <Ban size={16} /> Block @{handle}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
