import { requireCreator } from "@/lib/creator";
import { NewPackForm } from "./NewPackForm";

export const metadata = { title: "New pack · Unlockd" };

export default async function NewPackPage() {
  await requireCreator("/studio/packs/new");
  return (
    <main>
      <h1>New pack</h1>
      <p className="muted">Packs start as drafts. Add your files, then publish.</p>
      <NewPackForm />
    </main>
  );
}
