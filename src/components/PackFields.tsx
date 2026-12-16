"use client";

import { useState } from "react";
import { MAX_ACCESS_DAYS } from "@/lib/access/duration";

export type PackDefaults = {
  title?: string;
  description?: string | null;
  price_cents?: number;
  access_days?: number | null;
};

export function PackFields({ defaults = {} }: { defaults?: PackDefaults }) {
  const [mode, setMode] = useState<"unlimited" | "days">(
    defaults.access_days == null ? "unlimited" : "days",
  );
  return (
    <>
      <label>
        Title
        <input name="title" defaultValue={defaults.title} maxLength={120} required />
      </label>
      <label>
        Description
        <textarea name="description" defaultValue={defaults.description ?? ""} maxLength={5000} />
      </label>
      <label>
        Price (EUR)
        <input
          name="price"
          inputMode="decimal"
          defaultValue={defaults.price_cents ? (defaults.price_cents / 100).toFixed(2) : ""}
          placeholder="9.99"
          required
        />
      </label>
      <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: "0.5rem" }}>
        <legend style={{ marginBottom: "0.35rem" }}>Access duration after purchase</legend>
        <label className="check">
          <input type="radio" name="access_mode" value="unlimited" checked={mode === "unlimited"} onChange={() => setMode("unlimited")} />
          <span>Unlimited (until the buyer deletes their account)</span>
        </label>
        <label className="check">
          <input type="radio" name="access_mode" value="days" checked={mode === "days"} onChange={() => setMode("days")} />
          <span>A fixed number of days</span>
        </label>
        {mode === "days" && (
          <label>
            Days
            <input
              name="access_days"
              type="number"
              min={1}
              max={MAX_ACCESS_DAYS}
              step={1}
              defaultValue={defaults.access_days ?? 30}
              required
            />
          </label>
        )}
        <p className="muted" style={{ margin: 0 }}>
          Changing this later only affects new purchases. Existing buyers keep the access they paid for.
        </p>
      </fieldset>
    </>
  );
}
