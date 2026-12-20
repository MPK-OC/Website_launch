"use client";
import { useState } from "react";
import { supabase, track } from "@/lib/supabase";
import { useUser } from "./UserProvider";
import { Art, Glyph } from "./pixel";
import { Alert, Button, Chip, Field, Input, Textarea } from "./ui";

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
        <p className="font-display text-sm leading-relaxed text-ova-900">You&apos;re on the list!</p>
        <p className="max-w-sm text-base text-slate-600">We&apos;ll write to you as soon as it opens. Thank you for helping us build this.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <p className="mb-2 text-sm font-bold uppercase tracking-wide text-ova-900">I&apos;m interested in</p>
        <div className="flex flex-wrap gap-1">
          {INTERESTS.map(([k, l]) => <Chip key={k} active={f.interests.includes(k)} onClick={() => toggle(k)}>{l}</Chip>)}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" maxLength={100} /></Field>
        <Field label="Email"><Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" maxLength={200} /></Field>
      </div>
      <Field label="Phone (optional)"><Input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" placeholder="98765 43210" maxLength={20} /></Field>
      <Field label="Anything you'd like us to know? (optional)">
        <Textarea value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} maxLength={1000} placeholder="e.g. I was diagnosed with PCOS last year and want help with diet." />
      </Field>
      {/* honeypot: hidden from people, bots fill it */}
      <input type="text" name="website" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {error && <Alert tone="urgent">{error}</Alert>}
      <Button type="submit" loading={busy} className="w-full sm:w-auto">Get early access <Glyph name="play" /></Button>
      <p className="text-sm text-slate-500">We only use this to tell you when it launches. No spam, and we never share your details.</p>
    </form>
  );
}
