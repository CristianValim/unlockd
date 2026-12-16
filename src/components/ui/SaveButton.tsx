"use client";

import { useOptimistic, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { toggleSave } from "@/app/_actions/prefs";

export function SaveButton({ postId, saved }: { postId: string; saved: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(saved);
  const [, start] = useTransition();
  return (
    <button
      type="button"
      className="icon-btn"
      aria-pressed={optimistic}
      aria-label={optimistic ? "Remove from saved" : "Save post"}
      title={optimistic ? "Saved" : "Save"}
      onClick={() =>
        start(async () => {
          setOptimistic(!optimistic);
          await toggleSave(postId);
        })
      }
    >
      <Bookmark size={19} fill={optimistic ? "currentColor" : "none"} />
    </button>
  );
}
