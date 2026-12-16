import { ReportForm } from "./ReportForm";

export const metadata = { title: "Report content · Unlockd" };

export default function ReportPage() {
  return (
    <main>
      <h1>Report content</h1>
      <p className="muted">Tell us about content you believe is illegal or breaks our rules. Reports can be anonymous.</p>
      <ReportForm />
    </main>
  );
}
