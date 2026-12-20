"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, track } from "@/lib/supabase";
import { diffDays, fmtDate, todayISO } from "@/lib/dates";
import { computeStats, nextPeriodLabel } from "@/lib/cycle";
import {
  buildQuiz, contraceptionFromAnswer, cycleLengthFromAnswer, figoCheck, goalsFromQuest, insights, isAnswered, profileFlags, QUEST_QUESTIONS, QUESTIONNAIRE_VERSION, toggleMulti,
  type Answer, type Answers,
} from "@/lib/questionnaire";
import { useUser } from "@/components/UserProvider";
import { Logo } from "@/components/Logo";
import { GuidedPeriods, periodEnd, type PeriodDraft } from "@/components/PeriodPicker";
import { QuickQuiz } from "@/components/Questionnaire";
import { Art, Glyph, PixelIcon, PixelProgress, PixelRing, type IconName } from "@/components/pixel";
import { Alert, Button, Card, cx, Field, Input, Select, Spinner } from "@/components/ui";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const STEPS = ["About you", "Your reason", "Privacy", "Your periods", "Your health", "Your summary"];
const [P_PERIODS, P_QUIZ, P_CARD] = [3, 4, 5];
const CONCERN_ICON: Record<string, IconName> = {
  acne: "flower", irregular: "calendar", pain: "alert", heavy: "drop", hair: "leaf", weight: "sprout", mood: "bell", ttc: "home", other: "consult",
};
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export default function Onboarding() {
  const { user, profile, loading, refreshProfile } = useUser();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [about, setAbout] = useState({ full_name: "", city: "", d: "", m: "", y: "" });
  const [consent, setConsent] = useState({ terms: false, health: false, marketing: false });
  const [periods, setPeriods] = useState<PeriodDraft[]>([]);
  const [answers, setAnswers] = useState<Answers>({});

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (profile?.onboarded_at && !saved) router.replace("/dashboard");
  }, [loading, user, profile, router, saved]);

  // Derived cycle numbers from the calendar (oldest → newest)
  const derived = useMemo(() => {
    const sorted = [...periods].sort((a, b) => a.start.localeCompare(b.start));
    const cycleLens = sorted.slice(1).map((p, i) => diffDays(sorted[i].start, p.start)).filter((l) => l >= 15 && l <= 90);
    const periodLens = periods.map((p) => p.len);
    return { sorted, cycleLens, periodLens };
  }, [periods]);
  // The list grows as she answers: each core question can bring its own follow-ups.
  const questions = useMemo(() => buildQuiz(answers, derived.cycleLens.length >= 2), [answers, derived.cycleLens.length]);

  if (loading || !user) return <Spinner />;
  const today = todayISO();
  const thisYear = Number(today.slice(0, 4));
  const dob = about.d && about.m && about.y ? `${about.y}-${about.m.padStart(2, "0")}-${about.d.padStart(2, "0")}` : "";

  const avgCycle = clamp(Math.round(derived.cycleLens.length ? mean(derived.cycleLens) : cycleLengthFromAnswer(answers.cycle_length) ?? 28), 15, 90);
  const avgPeriod = clamp(Math.round(derived.periodLens.length ? mean(derived.periodLens) : 5), 1, 15);
  const periodRows = derived.sorted.map((p) => ({ start_date: p.start, end_date: periodEnd(p) >= today ? null : periodEnd(p) }));
  const lastStart = derived.sorted.length ? derived.sorted[derived.sorted.length - 1].start : null;

  async function finish() {
    setError(null);
    setBusy(true);
    const sb = supabase();
    const uid = user!.id;
    const cleanAnswers = Object.fromEntries(Object.entries(answers).filter(([, v]) => isAnswered(v)));
    const goals = goalsFromQuest(answers);

    const r1 = await sb.from("profiles").update({
      full_name: about.full_name.trim(), date_of_birth: dob || null, city: about.city.trim() || null,
      goal_mode: "track", onboarded_at: new Date().toISOString(),
    }).eq("id", uid);
    if (r1.error) { setBusy(false); return setError(r1.error.message); }

    await sb.from("consents").insert([
      { user_id: uid, consent_type: "terms", granted: true },
      { user_id: uid, consent_type: "privacy", granted: true },
      { user_id: uid, consent_type: "health_data", granted: true },
      { user_id: uid, consent_type: "marketing", granted: consent.marketing },
    ]);
    if (periodRows.length) {
      const r = await sb.from("periods").upsert(periodRows.map((p) => ({ user_id: uid, ...p })), { onConflict: "user_id,start_date" });
      if (r.error) console.warn("periods", r.error.message);
    }
    await sb.from("cycle_profiles").upsert({
      user_id: uid, avg_cycle_length: avgCycle, avg_period_length: avgPeriod, last_period_start: lastStart,
      contraception: contraceptionFromAnswer(answers.contraception), health_goals: goals,
    });
    // Needs migration 20261208000000 (health_profiles + 'profile' flags). Sign-up still works without it.
    const hp = await sb.from("health_profiles").upsert({ user_id: uid, version: QUESTIONNAIRE_VERSION, answers: cleanAnswers, quick_completed_at: new Date().toISOString() });
    if (hp.error) console.warn("health_profiles", hp.error.message);
    const flags = profileFlags(answers);
    if (flags.length) {
      const fl = await sb.from("health_flags").insert(flags.map((f) => ({ ...f, user_id: uid, source: "profile" })));
      if (fl.error) console.warn("health_flags", fl.error.message);
    }
    await sb.from("notifications").insert({
      user_id: uid, kind: "welcome", title: "Welcome to Ova Cure 💜", body: "Log how you feel today. Every log makes your predictions sharper.", link: "/tracker/log",
    });
    track("onboarding_completed", { periods: periodRows.length, answered: Object.keys(cleanAnswers).length, goals });
    setSaved(true);
    setBusy(false);
    setStep(P_CARD);
  }

  async function go(href: string) {
    setBusy(true);
    await refreshProfile();
    router.replace(href);
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 sm:py-12">
      <div className="orb pointer-events-none fixed -right-[16vmin] -top-[16vmin] size-[52vmin] opacity-60" />
      <div className="orb pointer-events-none fixed -bottom-[22vmin] -left-[18vmin] size-[48vmin] opacity-30" />
      <div className="relative mx-auto max-w-xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Logo href={null} />
          <span className="text-sm font-medium text-slate-500">Step {step + 1} of {STEPS.length}</span>
        </div>
        <PixelProgress value={step + 1} total={STEPS.length} className="mb-2" />
        <p className="mb-6 text-sm font-bold uppercase tracking-wide text-ova-700">{STEPS[step]}</p>

        <Card className="relative p-6 sm:p-8">
          {step === 0 && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl leading-tight text-ova-900 sm:text-3xl">Let&apos;s get to know you</h1>
                  <p className="mt-2 text-base text-slate-600">About 3 minutes. Your answers stay private.</p>
                </div>
                <Art name="heart" scale={4} className="anim-bob" />
              </div>
              <Field label="Your name">
                <Input value={about.full_name} onChange={(e) => setAbout({ ...about, full_name: e.target.value })} placeholder="Priya" autoFocus autoComplete="given-name" />
              </Field>
              <Field label="Date of birth" hint="Cycles change with age, so this keeps insights right. Doctors only see your age.">
                <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-3">
                  <Select aria-label="Day" value={about.d} onChange={(e) => setAbout({ ...about, d: e.target.value })}>
                    <option value="">Day</option>
                    {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                  </Select>
                  <Select aria-label="Month" value={about.m} onChange={(e) => setAbout({ ...about, m: e.target.value })}>
                    <option value="">Month</option>
                    {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                  </Select>
                  <Select aria-label="Year" value={about.y} onChange={(e) => setAbout({ ...about, y: e.target.value })}>
                    <option value="">Year</option>
                    {Array.from({ length: 60 }, (_, i) => thisYear - 10 - i).map((y) => <option key={y} value={y}>{y}</option>)}
                  </Select>
                </div>
              </Field>
              <Field label="City (optional)">
                <Input value={about.city} onChange={(e) => setAbout({ ...about, city: e.target.value })} placeholder="Delhi" autoComplete="address-level2" />
              </Field>
              <button onClick={() => router.push("/doctor")}
                className="flex w-full items-center gap-3 bg-ova-50 p-3 text-left text-base text-ova-800 hover:bg-ova-100">
                <PixelIcon name="consult" className="text-ova-700" />
                <span>Are you a gynaecologist? <b>Apply to join as a doctor</b></span>
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl leading-tight text-ova-900 sm:text-3xl">{about.full_name.trim().split(" ")[0] || "Hey"}, what brings you here?</h1>
                <p className="mt-2 text-base text-slate-600">No wrong answer. It just shapes what we show you first.</p>
              </div>
              <div className="grid gap-4 p-[3px] sm:grid-cols-2">
                {([
                  ["track", "calendar", "Just tracking", "I want to know when my period is coming."],
                  ["problem", "consult", "Something feels off", "Acne, pain, late periods… I want answers."],
                ] as const).map(([v, icon, title, sub]) => {
                  const on = answers.main_reason === v;
                  return (
                    <button key={v} type="button" role="radio" aria-checked={on}
                      onClick={() => setAnswers((a) => ({ ...a, main_reason: v }))}
                      className={cx("flex flex-col items-start gap-2 p-4 text-left px-card transition-transform active:scale-[0.99]",
                        on ? "bg-ova-600 text-white [--px-drop:var(--color-ova-900)]" : "bg-white text-ova-900 hover:bg-ova-50")}>
                      <PixelIcon name={icon} className={cx("size-9", on ? "text-white" : "text-ova-700")} />
                      <span className="text-lg font-semibold">{title}</span>
                      <span className={cx("text-base", on ? "text-ova-100" : "text-slate-600")}>{sub}</span>
                    </button>
                  );
                })}
              </div>
              {answers.main_reason === "problem" && (
                <div className="anim-rise space-y-3">
                  <p className="text-sm font-bold uppercase tracking-wide text-ova-900">What&apos;s bothering you? <span className="font-normal normal-case text-slate-500">Pick any</span></p>
                  <div className="grid grid-cols-2 gap-3 p-[3px] sm:grid-cols-3" role="group" aria-label="What's bothering you?">
                    {QUEST_QUESTIONS[1].options!.map(([v, label]) => {
                      const on = Array.isArray(answers.concerns) && answers.concerns.includes(v);
                      return (
                        <button key={v} type="button" role="checkbox" aria-checked={on}
                          onClick={() => setAnswers((a) => ({ ...a, concerns: toggleMulti(a.concerns, v) }))}
                          className={cx("flex items-center gap-2 px-3 py-2.5 text-left text-sm font-bold px-frame",
                            on ? "bg-blush-500 text-white [--px-ink:var(--color-ova-900)]" : "bg-white text-ova-900 [--px-ink:var(--color-ova-200)] hover:[--px-ink:var(--color-ova-500)]")}>
                          <PixelIcon name={CONCERN_ICON[v] ?? "flower"} className={on ? "text-white" : "text-ova-600"} />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-sm text-slate-500">A gynaecologist can look at these with you. We&apos;ll point you there after setup.</p>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <Art name="lock" scale={4} />
                <div>
                  <h1 className="font-display text-2xl leading-tight text-ova-900 sm:text-3xl">Your data stays yours</h1>
                  <p className="mt-2 text-base text-slate-600">
                    Period and health data is sensitive. We encrypt it, never sell it, and share it with a doctor only when you book a consultation and say yes.
                  </p>
                </div>
              </div>
              {([
                ["terms", "I agree to the Terms of Use and Privacy Policy.", true],
                ["health", "I allow Ova Cure to use my health data for tracking, predictions and care (DPDP Act 2023).", true],
                ["marketing", "Send me health tips and news (optional).", false],
              ] as const).map(([k, label, req]) => (
                <label key={k} className="flex cursor-pointer items-start gap-3 bg-white p-3 px-frame [--px-ink:var(--color-ova-200)]">
                  <input type="checkbox" checked={consent[k]} onChange={(e) => setConsent({ ...consent, [k]: e.target.checked })} />
                  <span className="text-base">{label} {req && <span className="text-blush-500">*</span>}</span>
                </label>
              ))}
              <p className="text-sm text-slate-500">You can withdraw consent, download or delete everything from your profile at any time. Predictions are estimates, not a diagnosis or birth control.</p>
            </div>
          )}

          {step === P_PERIODS && (
            <GuidedPeriods value={periods} onChange={setPeriods} today={today} onDone={() => setStep(P_QUIZ)} />
          )}

          {step === P_QUIZ && (
            <QuickQuiz questions={questions} answers={answers}
              setAnswer={(k: string, v: Answer) => setAnswers((a) => ({ ...a, [k]: v }))}
              onDone={finish} />
          )}

          {step === P_CARD && (
            <CycleCard periods={periodRows} avgCycle={avgCycle} avgPeriod={avgPeriod} today={today}
              cycleLens={derived.cycleLens} periodLens={derived.periodLens} answers={answers} busy={busy} go={go} />
          )}

          {error && <div className="mt-5"><Alert tone="urgent">{error}</Alert></div>}
          {busy && step === P_QUIZ && <p className="mt-4 text-sm text-ova-700">Saving your profile…</p>}

          {step < P_PERIODS && (
            <div className="mt-8 flex justify-between gap-3">
              <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0}><Glyph name="left" />Back</Button>
              <Button onClick={() => setStep((s) => s + 1)}
                disabled={step === 0 ? about.full_name.trim().length < 2
                  : step === 1 ? !answers.main_reason || (answers.main_reason === "problem" && !isAnswered(answers.concerns))
                  : !consent.terms || !consent.health}>
                Continue <Glyph name="play" />
              </Button>
            </div>
          )}
          {step === P_QUIZ && (
            <div className="mt-6 border-t-2 border-dashed border-ova-100 pt-4">
              <button onClick={() => setStep(P_PERIODS)} className="text-sm font-bold uppercase text-ova-600 hover:underline">← Edit my periods</button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function CycleCard({ periods, avgCycle, avgPeriod, today, cycleLens, periodLens, answers, busy, go }: {
  periods: { start_date: string; end_date: string | null }[]; avgCycle: number; avgPeriod: number; today: string;
  cycleLens: number[]; periodLens: number[]; answers: Answers; busy: boolean; go: (href: string) => void;
}) {
  const stats = computeStats(periods, { avg_cycle_length: avgCycle, avg_period_length: avgPeriod, last_period_start: null }, today);
  const figo = figoCheck(cycleLens, periodLens);
  const flags = profileFlags(answers);
  const notes = insights(answers, { allUsual: figo.length > 0 && figo.every((r) => r.ok !== false), cycles: cycleLens.length });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Art name="sparkle" scale={4} className="anim-bob" />
        <div>
          <h1 className="font-display text-2xl leading-tight text-ova-900 sm:text-3xl">Your summary</h1>
          <p className="text-sm font-medium text-emerald-700">Saved to your profile ✓</p>
        </div>
      </div>

      {stats.lastStart ? (
        <div className="grid items-center gap-6 sm:grid-cols-[1fr_1.1fr]">
          <PixelRing cycle={stats.avgCycle} period={stats.avgPeriod} today={stats.cycleDay} className="mx-auto w-48">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Next period</p>
              <p className="font-display text-base leading-tight text-ova-900">{nextPeriodLabel(stats)}</p>
            </div>
          </PixelRing>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <Box label="Avg cycle" value={`${stats.avgCycle} days`} />
            <Box label="Avg period" value={`${stats.avgPeriod} days`} />
            <Box label="Next period" value={fmtDate(stats.nextPeriod, { day: "numeric", month: "short" })} />
            <Box label="Fertile days" value={stats.fertileStart ? `${fmtDate(stats.fertileStart)}–${fmtDate(stats.fertileEnd)}` : "—"} />
          </dl>
        </div>
      ) : (
        <Alert tone="info" title="No period dates yet">
          That&apos;s fine. When your next period starts, tap <b>Period started</b> on your tracker and predictions will begin.
        </Alert>
      )}

      {figo.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-ova-900">How your cycle compares</p>
          <div className="divide-y-2 divide-dashed divide-ova-100 bg-ova-50 px-4">
            {figo.map((r) => (
              <div key={r.label} className="flex items-center justify-between gap-3 py-2.5 text-base">
                <span>{r.label}<span className="block text-xs text-slate-500">Usual: {r.normal}</span></span>
                <span className={cx("shrink-0 px-2 py-0.5 font-bold", r.ok ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900")}>
                  {r.value} {r.ok ? "✓" : "!"}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">Usual ranges from FIGO (International Federation of Gynecology and Obstetrics), 2018.</p>
        </div>
      )}

      {notes.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-ova-900">What your answers tell us</p>
          {notes.map((n) => (
            <div key={n.title} className={cx("p-4", n.tone === "good" ? "bg-mint-100/60" : "bg-ova-50")}>
              <p className="font-semibold text-ova-900">{n.title}</p>
              <p className="mt-1 text-base leading-relaxed text-slate-700">{n.text}</p>
            </div>
          ))}
          <p className="text-xs text-slate-500">These are observations to discuss with a doctor, not a diagnosis.</p>
        </div>
      )}

      {flags.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-bold uppercase tracking-wide text-ova-900">Worth showing a doctor</p>
          {flags.map((f) => <Alert key={f.flag_type} tone="warning">{f.message}</Alert>)}
          <Button variant="secondary" loading={busy} onClick={() => go("/consult?context=period")}>Talk to a gynaecologist</Button>
        </div>
      )}

      {flags.length === 0 && answers.main_reason === "problem" && (
        <div className="space-y-3 bg-blush-50 p-4 px-frame [--px-ink:var(--color-blush-300)]">
          <p className="text-base text-ova-900">You said something feels off. A gynaecologist can go through it with you, with your cycle data already in front of them.</p>
          <Button variant="secondary" loading={busy} onClick={() => go("/consult?context=period")}>Talk to a gynaecologist</Button>
        </div>
      )}

      <Button className="w-full" loading={busy} onClick={() => go("/dashboard")}>Go to my dashboard <Glyph name="play" /></Button>
    </div>
  );
}

const Box = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-ova-50 p-3">
    <dt className="text-xs font-bold uppercase text-slate-500">{label}</dt>
    <dd className="mt-1 text-base font-bold text-ova-900">{value}</dd>
  </div>
);
