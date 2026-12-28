"use client";
import { useState } from "react";
import { supabase, track } from "@/lib/supabase";
import { useUser } from "./UserProvider";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cx } from "@/lib/cx";
import { Art } from "./pixel";
import { Alert } from "./ui";

// Soft filled fields with small labels, so the form reads as one calm block beside the pitch.
const line = "mt-1.5 w-full !rounded-xl border border-transparent bg-[#f6efe9] px-4 py-3 text-base text-ova-900 outline-none transition-colors placeholder:text-ova-900/35 focus:border-ova-500 focus:bg-white";
const Row = ({ label, note, children }: { label: string; note?: string; children: ReactNode }) => (
  <label className="block">
    <span className="block text-[13px] font-semibold text-ova-900/80">{label}{note && <span className="ml-1.5 font-normal text-ova-900/50">({note})</span>}</span>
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
        <p className="max-w-sm text-base text-slate-600">We&apos;ll write to you as soon as {INTERESTS.filter(([k]) => k !== "other" && f.interests.includes(k)).map(([, l]) => l).join(", ") || "it"} opens. Thank you for helping us build this.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <p className="text-[13px] font-semibold text-ova-900/80">I am interested in</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {INTERESTS.map(([k, l]) => {
            const on = f.interests.includes(k);
            return (
              <button key={k} type="button" aria-pressed={on} onClick={() => toggle(k)}
                className={cx("cursor-pointer !rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  on ? "border-ova-900 bg-ova-900 text-white" : "border-ova-900/15 bg-[#f6efe9] text-ova-900 hover:border-ova-900/50")}>
                {l}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Row label="Your name"><input id="wl-name" name="name" className={line} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" maxLength={100} /></Row>
        <Row label="Email"><input id="wl-email" name="email" className={line} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" maxLength={200} placeholder="you@example.com" /></Row>
      </div>
      <Row label="Phone" note="optional"><input id="wl-phone" name="phone" className={line} type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" placeholder="98765 43210" maxLength={20} /></Row>
      <Row label="Anything you would like us to know?" note="optional">
        <textarea id="wl-message" name="message" className={cx(line, "resize-y")} rows={2} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} maxLength={1000} placeholder="For example: what you would like Ova Cure to help with." />
      </Row>
      {/* honeypot: hidden from people, bots fill it */}
      <input type="text" name="website" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div aria-live="polite">{error && <Alert tone="urgent">{error}</Alert>}</div>
      <button type="submit" disabled={busy} className="group flex w-full cursor-pointer items-center justify-center gap-2 !rounded-full bg-ova-900 px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-ova-700 disabled:opacity-60">
        {busy ? "Sending…" : "Get early access"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </button>
      <p className="text-center text-xs leading-relaxed text-ova-900/55">We only use this to contact you about early access. We never share it.</p>
    </form>
  );
}
