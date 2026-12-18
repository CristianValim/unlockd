import { Library, MessageCircle, PackageOpen } from "lucide-react";
import { SampleArt } from "@/components/ui/SampleArt";

/** Two-column frame for sign up and sign in: the form, and on wide screens a short picture of the product. */
export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth">
      <section className="auth-main">{children}</section>
      <aside className="auth-side" aria-label="About unlockd">
        <SampleArt seed={7} ratio={3 / 4} label={null} className="auth-art" />
        <div className="auth-side-copy">
          <p className="auth-side-title">Unlock what you want. Nothing more.</p>
          <ul>
            <li>
              <PackageOpen size={18} aria-hidden="true" />
              <span><b>Pay once per pack.</b> No subscriptions; each creator sets how long access lasts.</span>
            </li>
            <li>
              <MessageCircle size={18} aria-hidden="true" />
              <span><b>Chat with anyone.</b> Message creators and other members directly.</span>
            </li>
            <li>
              <Library size={18} aria-hidden="true" />
              <span><b>One library.</b> Everything you unlock stays in one place.</span>
            </li>
          </ul>
        </div>
      </aside>
    </main>
  );
}
