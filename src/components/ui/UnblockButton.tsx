"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleBlock } from "@/app/_actions/prefs";

export function UnblockButton({ handle }: { handle: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      className="secondary small"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await toggleBlock(handle);
          // Reopens a closed chat (and shows their posts again) without a reload.
          router.refresh();
        })
      }
    >
      {pending ? "Unblocking…" : `Unblock @${handle}`}
    </button>
  );
}
