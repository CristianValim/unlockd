"use client";

import { useTransition } from "react";
import { toggleBlock } from "@/app/_actions/prefs";

export function UnblockButton({ handle }: { handle: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" className="secondary small" disabled={pending} onClick={() => start(async () => void (await toggleBlock(handle)))}>
      {pending ? "Unblocking…" : `Unblock @${handle}`}
    </button>
  );
}
