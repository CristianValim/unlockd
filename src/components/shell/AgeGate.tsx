import { confirmAdult } from "@/app/_actions/prefs";

/** Blocks the site for signed-out visitors until they confirm they are 18 or older. */
export function AgeGate() {
  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title" aria-describedby="gate-desc">
      <div className="gate-box">
        <span className="mark" aria-hidden="true">18+</span>
        <h2 id="gate-title">This site is for adults only</h2>
        <p id="gate-desc">
          unlockd shows sexually explicit content made by verified adult creators. Confirm you are at least 18 years old, and of
          legal age where you live, to continue.
        </p>
        <div className="btns">
          <form action={confirmAdult}>
            <button type="submit" style={{ width: "100%" }} autoFocus>I am 18 or older</button>
          </form>
          <a href="https://www.google.com" className="button secondary">Leave</a>
        </div>
        <small>
          Explicit content stays hidden until you sign in. Buying requires age verification.{" "}
          <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a>
        </small>
      </div>
    </div>
  );
}
