"use client";

import { useState } from "react";

/** Consent, optional request note, and the redirect to the payment provider's checkout. */
export function BuyBox({
  item,
  consentText,
  priceLabel,
  askForNote = false,
}: {
  item: { kind: "pack" | "service"; id: string };
  consentText: string;
  priceLabel: string;
  askForNote?: boolean;
}) {
  const [consent, setConsent] = useState(false);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    setPending(true);
    setError(null);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        item.kind === "pack"
          ? { packId: item.id, consent: true }
          : { serviceId: item.id, consent: true, requestNote: note.trim() || undefined },
      ),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.redirectUrl) {
      window.location.assign(body.redirectUrl);
      return;
    }
    setError(body.error ?? "Checkout isn't available right now");
    setPending(false);
  }

  return (
    <div className="buybox">
      {askForNote && (
        <label className="buy-note">
          <span>What would you like?</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="Outfit, setting, script, a good time for a call… The creator sees this with your order."
          />
        </label>
      )}
      <label className="consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{consentText}</span>
      </label>
      {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
      <button type="button" onClick={buy} disabled={!consent || pending} style={{ width: "100%" }}>
        {pending ? "Redirecting to payment…" : `Buy for ${priceLabel}`}
      </button>
    </div>
  );
}
