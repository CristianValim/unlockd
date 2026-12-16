"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { FormStatus } from "@/components/FormStatus";
import type { FormState } from "@/app/(auth)/actions";
import { leaveFeedback } from "./actions";

export function FeedbackForm({ purchaseId, title }: { purchaseId: string; title: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(leaveFeedback, {});
  const [rating, setRating] = useState(0);
  const [open, setOpen] = useState(false);
  if (state.message) return <FormStatus state={state} />;
  return (
    <form action={action} className="feedback-form">
      <input type="hidden" name="purchase_id" value={purchaseId} />
      <fieldset className="rate-stars" aria-label={`Rate ${title}`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} title={`${n} star${n > 1 ? "s" : ""}`}>
            <input
              type="radio"
              name="rating"
              value={n}
              className="sr-only"
              checked={rating === n}
              onChange={() => {
                setRating(n);
                setOpen(true);
              }}
            />
            <Star size={20} aria-hidden="true" fill={n <= rating ? "currentColor" : "none"} data-on={n <= rating} />
            <span className="sr-only">{n} star{n > 1 ? "s" : ""}</span>
          </label>
        ))}
      </fieldset>
      {open && (
        <>
          <textarea name="body" maxLength={1000} rows={2} placeholder="What was it like? (optional)" />
          <FormStatus state={state} />
          <button type="submit" className="small" disabled={pending || rating === 0}>Post feedback</button>
        </>
      )}
    </form>
  );
}
