import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { requireCreator } from "@/lib/creator";
import { getEarnings } from "@/lib/data";
import { formatPrice } from "@/lib/money";

export const metadata = { title: "Earnings · unlockd" };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/Lisbon" });

export default async function EarningsPage({ searchParams }: { searchParams: Promise<{ payout?: string }> }) {
  await requireCreator("/studio/earnings");
  const { payout } = await searchParams;
  const e = await getEarnings();
  const money = (c: number) => formatPrice(c, e.currency);
  const max = Math.max(...e.daily, 1);
  const change = e.lastMonthCents ? Math.round(((e.monthCents - e.lastMonthCents) / e.lastMonthCents) * 100) : 0;

  return (
    <main>
      <div className="page-head">
        <h1>Earnings</h1>
        <Link href="/studio" className="button secondary small">Back to studio</Link>
      </div>
      {payout === "requested" && (
        <p className="notice" role="status">Payout requested. This is sample data: real payouts start once the payment provider is connected.</p>
      )}

      <section className="money-row" aria-label="Balance">
        <div className="primary">
          <span className="label">Available to withdraw</span>
          <span className="value">{money(e.availableCents)}</span>
          <span className="sub">Paid out by bank transfer (SEPA)</span>
          <Link href="/studio/earnings?payout=requested" className="button small">Request payout <ArrowUpRight size={15} /></Link>
        </div>
        <div>
          <span className="label">Pending</span>
          <span className="value">{money(e.pendingCents)}</span>
          <span className="sub">Released 7 days after each sale</span>
        </div>
        <div>
          <span className="label">Last 30 days</span>
          <span className="value">{money(e.monthCents)}</span>
          <span className="sub">{change >= 0 ? "+" : ""}{change}% vs previous 30 days</span>
        </div>
      </section>

      <section className="chart" aria-labelledby="chart-h">
        <div className="chart-head">
          <h2 id="chart-h">Net earnings per day</h2>
          <span>After platform fees</span>
        </div>
        <div className="bars" role="img" aria-label={`Daily earnings over the last 30 days, highest ${money(max)}`}>
          {e.daily.map((v, i) => (
            <i key={i} style={{ height: `${(v / max) * 100}%` }} data-zero={v === 0} title={`${money(v)}`} />
          ))}
        </div>
        <div className="bars-axis"><span>30 days ago</span><span>Today</span></div>
      </section>

      <h2>Recent sales</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Date</th><th>Item</th><th>Buyer</th><th className="r">Price</th><th className="r">You earn</th><th>Status</th></tr>
          </thead>
          <tbody>
            {e.sales.map((s) => (
              <tr key={s.id}>
                <td className="num">{day(s.createdAt)}</td>
                <td>{s.item} <span className="muted" style={{ fontSize: "0.75rem" }}>{s.kind}</span></td>
                <td>{s.buyerName}</td>
                <td className="r">{money(s.grossCents)}</td>
                <td className="r">{s.status === "refunded" ? "–" : money(s.grossCents - s.feeCents)}</td>
                <td><span className={`status ${s.status}`}>{s.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Payouts</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Destination</th><th className="r">Amount</th><th>Status</th></tr></thead>
          <tbody>
            {e.payouts.map((p) => (
              <tr key={p.id}>
                <td className="num">{day(p.createdAt)}</td>
                <td>{p.destination}</td>
                <td className="r">{money(p.amountCents)}</td>
                <td><span className={`status ${p.status}`}>{p.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="sample-note">Sample figures. Real numbers come from the payment provider&apos;s webhooks.</p>
    </main>
  );
}
