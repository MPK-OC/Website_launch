"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useUser } from "@/components/UserProvider";
import { useTracker } from "@/lib/useTracker";
import { supabase } from "@/lib/supabase";
import { fmtDate, fmtDateTime } from "@/lib/dates";
import { isFertileToday, nextPeriodLabel, PHASE_INFO } from "@/lib/cycle";
import { PROFILE_QUESTION_COUNT, type Answers } from "@/lib/questionnaire";
import { dayGuide, type DayGuide, type GuideKind } from "@/lib/personal";
import { MOODS } from "@/lib/constants";
import { Activity, Apple, Baby, Smile, Sparkles, Zap, type LucideIcon } from "lucide-react";
import { cx } from "@/lib/cx";
import { FlagList, QuickLinks } from "@/components/tracker";
import { Art, Glyph, PixelIcon, PixelRing } from "@/components/pixel";
import { Badge, Card, Disclaimer, LinkButton, Spinner } from "@/components/ui";

interface Appt { id: string; scheduled_at: string; mode: string; status: string; doctors: { full_name: string } | null }
interface Article { slug: string; title: string; summary: string; cover_emoji: string; read_minutes: number }

export default function Dashboard() {
  const { profile, user } = useUser();
  const t = useTracker();
  const [appt, setAppt] = useState<Appt | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [profileDone, setProfileDone] = useState<boolean | null>(null);
  const [answers, setAnswers] = useState<Answers | null>(null);

  useEffect(() => {
    if (!user || !profile) return;
    const sb = supabase();
    sb.from("appointments").select("id,scheduled_at,mode,status,doctors(full_name)").eq("user_id", user.id)
      .in("status", ["confirmed", "requested", "in_progress"]).gte("scheduled_at", new Date(Date.now() - 3600e3).toISOString())
      .order("scheduled_at").limit(1).then(({ data }) => setAppt((data?.[0] as unknown as Appt) ?? null));
    sb.from("articles").select("slug,title,summary,cover_emoji,read_minutes").contains("segments", ["track"]).limit(3)
      .then(({ data }) => setArticles((data ?? []) as Article[]));
    sb.from("health_profiles").select("full_completed_at,answers").eq("user_id", user.id).maybeSingle()
      .then(({ data, error }) => { setProfileDone(error ? null : !!data?.full_completed_at); setAnswers((data?.answers as Answers) ?? null); });
  }, [user, profile]);

  if (t.loading || !profile) return <Spinner />;
  const s = t.stats;
  const phase = s.phase ? PHASE_INFO[s.phase] : null;
  const todayLogged = t.logMap.has(t.today);
  const guide = dayGuide(s, answers);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl leading-none text-ova-900 sm:text-5xl">{greet}, <em className="italic text-blush-500">{profile.full_name?.split(" ")[0] || "there"}</em></h1>
        <p className="mt-1 text-base text-slate-600">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
      </div>

      <FlagList flags={t.flags} />

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cycle ring */}
        <Card className="lg:col-span-2">
          {s.lastStart ? (
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <PixelRing cycle={s.avgCycle} period={s.avgPeriod} today={s.cycleDay} className="w-52 shrink-0">
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Next period</p>
                  <p className="font-display text-base leading-tight text-ova-900">{nextPeriodLabel(s)}</p>
                  {s.cycleDay && <p className="text-xs font-bold uppercase" style={{ color: phase?.color }}>Day {s.cycleDay}</p>}
                </div>
              </PixelRing>
              <div className="w-full flex-1 space-y-4">
                {phase && <Badge tone="ova">{phase.label}</Badge>}
                <div className="grid grid-cols-2 gap-3 text-base">
                  <div className="bg-blush-50 p-3"><p className="text-xs font-bold uppercase text-slate-500">Expected</p><p className="font-bold text-ova-900">{fmtDate(s.nextPeriod, { day: "numeric", month: "short", weekday: "short" })}</p></div>
                  <div className="bg-mint-100 p-3"><p className="text-xs font-bold uppercase text-slate-500">Fertile days</p><p className="font-bold text-ova-900">{s.fertileStart ? `${fmtDate(s.fertileStart)}–${fmtDate(s.fertileEnd)}` : "—"}</p></div>
                </div>
                <p className="text-sm text-slate-500">Confidence: <b className="uppercase text-ova-700">{s.confidence}</b> · {s.confidenceNote}</p>
                {isFertileToday(s, t.today) && <p className="text-base font-semibold text-mint-500">You&apos;re likely in your fertile window today.</p>}
                {phase && <p className="text-base text-slate-700">Tip: {phase.tip}</p>}
                <div className="flex flex-wrap gap-4 pt-1">
                  <LinkButton href="/tracker"><PixelIcon name="calendar" />Open calendar</LinkButton>
                  <LinkButton href="/tracker/periods" variant="secondary">Past periods</LinkButton>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Art name="drop" scale={5} className="anim-bob" />
              <div className="flex-1">
                <h2 className="text-xl font-bold text-ova-900">Add your periods to see predictions</h2>
                <p className="mt-1 text-base text-slate-600">Tap the days on a calendar. Even one period is enough to start.</p>
              </div>
              <LinkButton href="/tracker/periods">Add periods <Glyph name="play" /></LinkButton>
            </div>
          )}
        </Card>

        {/* Today's log */}
        <Card className="grain relative flex flex-col justify-between overflow-hidden bg-[linear-gradient(160deg,#2a1640,#5a2a6c)] text-white">
          <div className="orb pointer-events-none absolute -right-10 -top-10 size-36 opacity-90" />
          <div className="relative">
            <p className="text-sm font-medium text-ova-100">Today&apos;s log</p>
            <p className="mt-2 font-display text-xl leading-tight">{todayLogged ? "Logged ✓" : "Flow, symptoms, sleep"}</p>
            <p className="mt-3 text-base text-ova-100">Daily logs make your predictions and insights sharper.</p>
          </div>
          <Link href="/tracker/log" className="relative mt-6 inline-flex items-center justify-center gap-2 !rounded-full bg-white px-4 py-2.5 text-base font-semibold text-ova-800 px-btn hover:bg-ova-50">
            <Glyph name="plus" /> {todayLogged ? "Edit today" : "Log today"}
          </Link>
        </Card>
      </div>

      {guide && user && (
        <TodayForYou guide={guide} name={profile.full_name?.split(" ")[0] ?? ""} log={t.logMap.get(t.today) ?? null}
          save={async (patch) => {
            await supabase().from("daily_logs").upsert({ user_id: user.id, log_date: t.today, ...patch }, { onConflict: "user_id,log_date" });
            await t.reload();
          }} />
      )}

      {profileDone === false && (
        <Card className="flex flex-col gap-4 bg-blush-50 [--px-drop:var(--color-blush-300)] sm:flex-row sm:items-center">
          <Art name="sparkle" scale={4} className="anim-bob" />
          <div className="flex-1">
            <p className="text-lg font-bold text-ova-900">Complete your health profile</p>
            <p className="text-base text-slate-600">{PROFILE_QUESTION_COUNT} short questions about lifestyle and family history help your doctor, and make your insights personal.</p>
          </div>
          <LinkButton href="/profile/health">Continue <Glyph name="play" /></LinkButton>
        </Card>
      )}

      {appt && (
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <PixelIcon name="appointments" className="size-12 text-ova-700" />
          <div className="flex-1">
            <p className="text-lg font-bold text-ova-900">Upcoming consultation with {appt.doctors?.full_name}</p>
            <p className="text-base text-slate-600">{fmtDateTime(appt.scheduled_at)} · {appt.mode}</p>
          </div>
          <LinkButton href={`/appointments/${appt.id}`}>Open</LinkButton>
        </Card>
      )}

      <QuickLinks items={[
        ["/consult", "consult", "Consult a gynae"],
        ["/tracker/periods", "drop", "Past periods"],
        ["/tracker/insights", "calendar", "My patterns"],
        ["/learn", "learn", "Learn"],
      ]} />

      <div>
        <p className="mb-4 text-sm font-bold uppercase tracking-[0.15em] text-ova-500">Coming soon</p>
        <div className="grid gap-5 sm:grid-cols-3">
          {([["/pcod", "leaf", "PCOS / PCOD care"], ["/pregnancy", "sprout", "Pregnancy planning"], ["/menopause", "flower", "Menopause care"]] as const).map(([href, icon, label]) => (
            <Link key={href} href={href} className="flex items-center gap-3 bg-ova-50 p-4 text-base font-bold text-ova-900/70 px-frame [--px-ink:var(--color-ova-200)] hover:bg-white">
              <PixelIcon name={icon} />{label}
              <PixelIcon name="lock" className="ml-auto size-3" />
            </Link>
          ))}
        </div>
      </div>

      {articles.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base uppercase text-ova-900">For you</h2>
            <Link href="/learn" className="text-base font-bold uppercase text-ova-600">See all</Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((a) => (
              <Link key={a.slug} href={`/learn/${a.slug}`} className="bg-white p-5 px-card hover:bg-ova-50">
                <span className="text-3xl">{a.cover_emoji}</span>
                <p className="mt-3 text-lg font-bold text-ova-900">{a.title}</p>
                <p className="mt-1 line-clamp-2 text-base text-slate-600">{a.summary}</p>
                <p className="mt-2 text-sm text-slate-400">{a.read_minutes} min read</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <Disclaimer />
    </div>
  );
}

const KIND_ICON: Record<GuideKind, LucideIcon> = { mood: Smile, energy: Zap, skin: Sparkles, body: Activity, food: Apple, fertility: Baby };

/** What today probably feels like at this point in her cycle, led by what she told us, plus a one-tap check-in. */
function TodayForYou({ guide, name, log, save }: {
  guide: DayGuide; name: string; log: { mood?: string | null; energy?: number | null } | null;
  save: (patch: { mood?: string; energy?: number }) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const set = async (patch: { mood?: string; energy?: number }) => { setBusy(true); await save(patch); setBusy(false); };
  const fits = log?.mood ? guide.expectedMoods.includes(log.mood) : null;
  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-ova-600">Today for you · {guide.stage}</p>
          <h2 className="mt-2 font-display text-2xl leading-tight text-ova-900">{guide.headline}</h2>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Typical energy</p>
          <div className="mt-2 flex justify-end gap-1" role="img" aria-label={`${guide.energy} out of 5`}>
            {[1, 2, 3, 4, 5].map((n) => <span key={n} className={cx("h-6 w-2.5 !rounded-full", n <= guide.energy ? "bg-sun-500" : "bg-ova-100")} />)}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {guide.items.map((it) => {
          const I = KIND_ICON[it.kind];
          return (
            <div key={it.label} className={cx("flex gap-3 p-4", it.forYou ? "bg-blush-50" : "bg-ova-50")}>
              <I aria-hidden strokeWidth={1.75} className={cx("mt-0.5 size-5 shrink-0", it.forYou ? "text-blush-500" : "text-ova-600")} />
              <div>
                <p className="flex flex-wrap items-center gap-2 font-semibold text-ova-900">{it.label}
                  {it.forYou && <span className="!rounded-full bg-white px-2 py-0.5 text-xs font-medium text-blush-700">Because of what you told us</span>}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-slate-700">{it.text}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-ova-100 pt-5">
        <p className="font-semibold text-ova-900">{name ? `${name}, how` : "How"} are you actually feeling today?</p>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Mood today">
          {MOODS.map(([k, l, e]) => (
            <button key={k} type="button" role="radio" aria-checked={log?.mood === k} disabled={busy} onClick={() => set({ mood: k })}
              className={cx("!rounded-full px-3.5 py-2 text-sm font-medium transition-colors px-frame", log?.mood === k ? "bg-ova-600 text-white [--px-ink:var(--color-ova-600)]" : "bg-white text-ova-900 hover:bg-ova-50")}>
              <span aria-hidden>{e}</span> {l}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-slate-600">Energy</span>
          <div className="flex gap-1.5" role="radiogroup" aria-label="Energy today, 1 to 5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={log?.energy === n} aria-label={`${n} out of 5`} disabled={busy} onClick={() => set({ energy: n })}
                className={cx("grid size-9 place-items-center !rounded-full text-sm font-semibold transition-colors", (log?.energy ?? 0) >= n ? "bg-sun-500 text-white" : "bg-ova-50 text-ova-800 hover:bg-ova-100")}>{n}</button>
            ))}
          </div>
        </div>
        {fits !== null && (
          <p className="anim-rise mt-4 text-[15px] text-slate-700">
            {fits ? "That fits where you are in your cycle." : "That is different from what is typical at this point. Nothing wrong with that: a few more days of logging will show your own pattern."}
            {log?.energy ? ` Your energy today: ${log.energy}/5, typical for this stage: ${guide.energy}/5.` : ""}
          </p>
        )}
      </div>
    </Card>
  );
}
