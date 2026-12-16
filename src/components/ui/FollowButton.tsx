"use client";

import { useOptimistic, useTransition } from "react";
import { Check, Plus } from "lucide-react";
import { toggleFollow } from "@/app/_actions/prefs";

export function FollowButton({ handle, following, small }: { handle: string; following: boolean; small?: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(following);
  const [, start] = useTransition();
  return (
    <button
      type="button"
      className={`${optimistic ? "secondary" : ""} ${small ? "small" : ""}`}
      aria-pressed={optimistic}
      onClick={() =>
        start(async () => {
          setOptimistic(!optimistic);
          await toggleFollow(handle);
        })
      }
    >
      {optimistic ? <Check size={16} /> : <Plus size={16} />}
      {optimistic ? "Following" : "Follow"}
    </button>
  );
}
