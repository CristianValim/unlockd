import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireCreator } from "@/lib/creator";
import { NewServiceForm } from "../ServiceForms";

export const metadata = { title: "New service · unlockd" };

export default async function NewServicePage() {
  await requireCreator("/studio/services/new");
  return (
    <main style={{ maxWidth: "40rem" }}>
      <Link href="/studio" className="back-link"><ArrowLeft size={16} /> Studio</Link>
      <div className="page-head"><h1>New service</h1></div>
      <p className="muted" style={{ marginTop: 0 }}>
        Custom sets, calls, voice notes: anything you make to order. Services start as drafts. Add a thumbnail on the next step, then publish.
      </p>
      <NewServiceForm />
    </main>
  );
}
