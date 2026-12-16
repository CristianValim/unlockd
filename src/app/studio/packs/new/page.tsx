import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireCreator } from "@/lib/creator";
import { NewPackForm } from "./NewPackForm";

export const metadata = { title: "New pack · Unlockd" };

export default async function NewPackPage() {
  await requireCreator("/studio/packs/new");
  return (
    <main style={{ maxWidth: "40rem" }}>
      <Link href="/studio" className="back-link"><ArrowLeft size={16} /> Studio</Link>
      <div className="page-head"><h1>New pack</h1></div>
      <p className="muted" style={{ marginTop: 0 }}>Packs start as drafts. On the next step you add a thumbnail and your files, then publish.</p>
      <NewPackForm />
    </main>
  );
}
