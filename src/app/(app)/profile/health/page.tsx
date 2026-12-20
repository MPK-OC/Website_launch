"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, track } from "@/lib/supabase";
import { isAnswered, profileFlags, PROFILE_SECTIONS, QUESTIONNAIRE_VERSION, type Answer, type Answers } from "@/lib/questionnaire";
import { useUser } from "@/components/UserProvider";
import { OptionList } from "@/components/Questionnaire";
import { Art, Glyph, PixelProgress } from "@/components/pixel";
import { Alert, Button, Card, PageHeader, Spinner } from "@/components/ui";

/** The longer health profile, one section at a time. Each section is saved as you go. */
export default function HealthProfile() {
  const { user } = useUser();
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [i, setI] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase().from("health_profiles").select("answers").eq("user_id", user.id).maybeSingle().then(({ data, error }) => {
      if (error) setError("Your health profile isn't available yet. Please try again later.");
      setAnswers((data?.answers as Answers) ?? {});
    });
  }, [user]);

  if (!answers) return <Spinner />;
  const section = PROFILE_SECTIONS[i];
  const last = i === PROFILE_SECTIONS.length - 1;
  const set = (k: string, v: Answer) => setAnswers((a) => ({ ...a, [k]: v }));

  async function saveAndNext() {
    setBusy(true);
    setError(null);
    const sb = supabase();
    const clean = Object.fromEntries(Object.entries(answers!).filter(([, v]) => isAnswered(v)));
    const row: Record<string, unknown> = { user_id: user!.id, version: QUESTIONNAIRE_VERSION, answers: clean };
    if (last) row.full_completed_at = new Date().toISOString();
    const { error } = await sb.from("health_profiles").upsert(row);
    if (error) { setBusy(false); return setError("Couldn't save. Please check your connection and try again."); }

    if (last) {
      // keep questionnaire-based flags in sync with the latest answers
      const wanted = profileFlags(clean);
      const { data: open } = await sb.from("health_flags").select("id,flag_type").eq("user_id", user!.id).eq("source", "profile").eq("resolved", false);
      const stale = (open ?? []).filter((o) => !wanted.some((w) => w.flag_type === o.flag_type)).map((o) => o.id);
      const fresh = wanted.filter((w) => !(open ?? []).some((o) => o.flag_type === w.flag_type));
      if (stale.length) await sb.from("health_flags").update({ resolved: true }).in("id", stale);
      if (fresh.length) await sb.from("health_flags").insert(fresh.map((f) => ({ ...f, user_id: user!.id, source: "profile" })));
      track("health_profile_completed", { answered: Object.keys(clean).length });
      setDone(true);
    } else {
      setI(i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setBusy(false);
  }

  if (done) {
    return (
      <Card className="mx-auto max-w-xl space-y-5 text-center">
        <Art name="sparkle" scale={5} className="anim-bob mx-auto" />
        <h1 className="font-display text-base leading-relaxed text-ova-900">Profile complete!</h1>
        <p className="text-lg text-slate-600">Thank you. If you book a consultation and choose to share, your doctor sees this summary before the call.</p>
        <Button onClick={() => router.push("/dashboard")}>Back to home <Glyph name="play" /></Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Your health profile" subtitle="Private. Skip anything you'd rather not answer." />
      <div className="flex items-center gap-3">
        <PixelProgress value={i + 1} total={PROFILE_SECTIONS.length} className="flex-1" />
        <span className="text-sm font-bold text-ova-700">{i + 1}/{PROFILE_SECTIONS.length}</span>
      </div>
      <Card className="space-y-8">
        <div>
          <h2 className="font-display text-sm leading-relaxed text-ova-900">{section.title}</h2>
          <p className="mt-2 text-base text-slate-600">{section.intro}</p>
        </div>
        {section.questions.map((q) => (
          <div key={q.key} className="space-y-3">
            <p className="text-lg font-bold text-ova-900">{q.q}</p>
            <OptionList question={q} value={answers[q.key]} onChange={(v) => set(q.key, v)} />
          </div>
        ))}
        {error && <Alert tone="urgent">{error}</Alert>}
        <div className="flex flex-wrap justify-between gap-4 border-t-2 border-dashed border-ova-100 pt-5">
          <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}><Glyph name="left" />Back</Button>
          <Button loading={busy} onClick={saveAndNext}>{last ? "Finish" : "Save & next"} <Glyph name="play" /></Button>
        </div>
      </Card>
    </div>
  );
}
