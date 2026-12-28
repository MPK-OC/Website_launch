"use client";
import { useState } from "react";
import { supabase, track } from "@/lib/supabase";
import { useUser } from "./UserProvider";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cx } from "@/lib/cx";
import { Art } from "./pixel";
import { Alert } from "./ui";

// The form sets its own type so it reads like the rest of the front page: serif labels, quiet underlined fields.
const line = "w-full !rounded-none border-0 border-b border-ova-900/25 bg-transparent px-0 py-2 text-lg text-ova-900 outline-none transition-colors placeholder:text-ova-900/30 focus:border-blush-500";
const Row = ({ label, note, children }: { label: string; note?: string; children: ReactNode }) => (
  <label className="block">
    <span className="block font-serif text-xl leading-tight text-ova-900">{label}{note && <span className="ml-2 font-sans text-xs text-ova-900/45">{note}</span>}</span>
    {children}
  </label>
);

export const INTERESTS = [
  ["pcod", "PCOS / PCOD care"],
  ["pregnancy", "Pregnancy planning"],
  ["menopause", "Menopause care"],
  ["other", "Something else"],
] as const;
export type Interest = (typeof INTERESTS)[number][0];

/** Early-access / contact form for features that are coming soon. Works logged in or out. */
export function WaitlistForm({ source, defaultInterests = [] }: { source: string; defaultInterests?: Interest[] }) {
  const { user, profile } = useUser();
  const [f, setF] = useState({
    name: profile?.full_name ?? "", email: profile?.email ?? "", phone: "", message: "", website: "",
    interests: defaultInterests as string[],
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const toggle = (k: string) => setF((p) => ({ ...p, interests: p.interests.includes(k) ? p.interests.filter((x) => x !== k) : [...p.interests, k] }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const email = f.email.trim().toLowerCase();
    const phone = f.phone.replace(/[^\d+]/g, "");
    if (f.name.trim().length < 2) return setError("Please tell us your name.");
    if (!email && phone.replace(/\D/g, "").length < 10) return setError("Add an email or a 10-digit phone number so we can reach you.");
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setError("That email doesn't look right.");
    if (!f.interests.length) return setError("Pick at least one thing you're interested in.");
    if (f.website) { setDone(true); return; } // bot filled the hidden field
    setBusy(true);
    const { error } = await supabase().from("waitlist").insert({
      user_id: user?.id ?? null, name: f.name.trim(), email: email || null, phone: phone || null,
      interests: f.interests, message: f.message.trim() || null, source,
    });
    setBusy(false);
    if (error) {
      return setError(/does not exist|schema cache/i.test(error.message)
        ? "The form isn't switched on yet. Please try again later."
        : "Couldn't send that. Please check your details and try again.");
    }
    track("waitlist_joined", { source, interests: f.interests });
    setDone(true);
  }

  if (done) {
    return (
      <div className="anim-pop flex flex-col items-center gap-3 py-6 text-center">
        <Art name="heart" scale={5} className="anim-bob" />
        <p className="font-display text-xl leading-tight text-ova-900">You&apos;re on the list!</p>
        <p className="max-w-sm text-base text-slate-600">We&apos;ll write to you as soon as it opens. Thank you for helping us build this.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-7" noValidate>
      <div>
        <p className="font-serif text-xl leading-tight text-ova-900">I am interested in</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {INTERESTS.map(([k, l]) => {
            const on = f.interests.includes(k);
            return (
              <button key={k} type="button" aria-pressed={on} onClick={() => toggle(k)}
                className={cx("cursor-pointer !rounded-full border px-4 py-2 text-[15px] font-medium transition-colors",
                  on ? "border-ova-900 bg-ova-900 text-white" : "border-ova-900/20 bg-transparent text-ova-900 hover:border-ova-900/60")}>
                {l}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid gap-7 sm:grid-cols-2">
        <Row label="Your name"><input className={line} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" maxLength={100} /></Row>
        <Row label="Email"><input className={line} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" maxLength={200} placeholder="you@example.com" /></Row>
      </div>
      <Row label="Phone" note="optional"><input className={line} type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" placeholder="98765 43210" maxLength={20} /></Row>
      <Row label="Anything you would like us to know?" note="optional">
        <textarea className={cx(line, "min-h-20 resize-y")} rows={2} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} maxLength={1000} placeholder="For example: I was diagnosed with PCOS last year and want help with diet." />
      </Row>
      {/* honeypot: hidden from people, bots fill it */}
      <input type="text" name="website" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {error && <Alert tone="urgent">{error}</Alert>}
      <button type="submit" disabled={busy} className="group inline-flex cursor-pointer items-center disabled:opacity-60">
        <span className="!rounded-full bg-ova-900 px-6 py-3.5 text-[15px] font-semibold text-white">{busy ? "Sending…" : "Get early access"}</span>
        <span className="-ml-1 grid size-12 place-items-center !rounded-full bg-blush-500 text-white transition-transform group-hover:translate-x-1"><ArrowRight className="size-4" /></span>
      </button>
      <p className="text-sm leading-relaxed text-ova-900/50">We only use this to tell you when it launches. No spam, and we never share your details.</p>
    </form>
  );
}
