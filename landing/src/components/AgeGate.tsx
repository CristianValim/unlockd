"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "unlockd_age_ok";

/**
 * Entry warning shown on first visit. This is a notice only: real age
 * verification happens at account creation / checkout in the main app.
 */
export function AgeGate() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) !== "1") setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="box">
        <h2 id="gate-title" style={{ marginTop: 0 }}>Adults only (18+)</h2>
        <p>
          Unlockd is a marketplace for creator content intended for adults. By entering you confirm that
          you are at least 18 years old (or the age of majority where you live) and that viewing adult
          material is legal in your jurisdiction.
        </p>
        <div className="row">
          <button
            className="btn primary"
            onClick={() => {
              try {
                localStorage.setItem(KEY, "1");
              } catch {}
              setShow(false);
            }}
          >
            I am 18 or older, enter
          </button>
          <a className="btn" href="https://www.google.com" rel="noopener noreferrer">
            Leave
          </a>
        </div>
        <p className="muted" style={{ fontSize: "0.85rem", marginTop: 16 }}>
          See our <Link href="/adult-notice">18+ notice</Link> and <Link href="/terms">Terms of Service</Link>.
        </p>
      </div>
    </div>
  );
}
