"use client";

import { useState } from "react";

export function BuyBox({ packId, consentText, priceLabel }: { packId: string; consentText: string; priceLabel: string }) {
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    setPending(true);
    setError(null);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ packId, immediateAccessConsent: true }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.redirectUrl) {
      window.location.assign(body.redirectUrl);
      return;
    }
    setError(body.error ?? "Checkout is not available right now");
    setPending(false);
  }

  return (
    <div className="stack" style={{ gap: "0.75rem" }}>
      <label className="check form" style={{ maxWidth: "none" }}>
        <span className="row" style={{ alignItems: "start", flexWrap: "nowrap" }}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span className="muted">{consentText}</span>
        </span>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={buy} disabled={!consent || pending} style={{ width: "fit-content" }}>
        {pending ? "Redirecting to payment…" : `Buy for ${priceLabel}`}
      </button>
    </div>
  );
}
