"use client";
import Link from "next/link";
import { useState } from "react";
import { useTracker } from "@/lib/useTracker";
import { supabase, track } from "@/lib/supabase";
import { addDays, diffDays, fmtDate } from "@/lib/dates";
import { nextPeriodLabel } from "@/lib/cycle";
import { FLOWS, MOODS, SYMPTOMS } from "@/lib/constants";
import { useUser } from "@/components/UserProvider";
import { CycleCalendar, FlagList, HormoneChart, PhaseCard } from "@/components/tracker";
import { Glyph, PixelIcon } from "@/components/pixel";
import { Badge, Button, Card, Disclaimer, LinkButton, PageHeader, Spinner, Stat } from "@/components/ui";

export default function TrackerPage() {
  const { user } = useUser();
  const t = useTracker();
  const [selected, setSelected] = useState<string>(t.today);
  const [busy, setBusy] = useState(false);

  if (t.loading) return <Spinner />;
  const s = t.stats;
  const sel = t.logMap.get(selected);
  const openPeriod = [...t.periods].reverse().find((p) => p.start_date <= t.today && (!p.end_date || p.end_date >= addDays(t.today, -1)));
  const periodOn = (d: string) => t.periods.find((p) => d >= p.start_date && d <= (p.end_date ?? addDays(p.start_date, s.avgPeriod - 1)));
  const selPeriod = periodOn(selected);

  async function startPeriod(day: string) {
    setBusy(true);
    // a period that started in the past gets the usual length; one that starts today stays open
    const end = addDays(day, s.avgPeriod - 1);
    await supabase().from("periods").upsert({ user_id: user!.id, start_date: day, end_date: end >= t.today ? null : end }, { onConflict: "user_id,start_date" });
    if (day === t.today) await supabase().from("daily_logs").upsert({ user_id: user!.id, log_date: t.today, flow: "medium" }, { onConflict: "user_id,log_date" });
    track("period_started", { backdated: day !== t.today });
    await t.reload();
    setBusy(false);
  }
  async function periodEnded() {
    if (!openPeriod?.id) return;
    setBusy(true);
    await supabase().from("periods").update({ end_date: t.today }).eq("id", openPeriod.id);
    await t.reload();
    setBusy(false);
  }

  const label = (list: readonly (readonly string[])[], k: string) => list.find((x) => x[0] === k)?.[1] ?? k;

  return (
    <div className="space-y-8">
      <PageHeader title="Period tracker" subtitle="Tap any day to see or change it."
        action={
          <div className="flex flex-wrap gap-4">
            {openPeriod && !openPeriod.end_date
              ? <Button variant="secondary" onClick={periodEnded} loading={busy}><PixelIcon name="drop" />Period ended today</Button>
              : <Button variant="blush" onClick={() => startPeriod(t.today)} loading={busy}><PixelIcon name="drop" />Period started today</Button>}
            <LinkButton href={`/tracker/log?date=${t.today}`}><Glyph name="plus" />Log today</LinkButton>
          </div>
        } />

      <FlagList flags={t.flags} />

      <div className="grid gap-6 sm:grid-cols-4">
        <Stat label="Next period" value={nextPeriodLabel(s)} sub={fmtDate(s.nextPeriod, { weekday: "short", day: "numeric", month: "short" })} />
        <Stat label="Ovulation (est.)" value={fmtDate(s.ovulation)} sub={s.fertileStart ? `Fertile ${fmtDate(s.fertileStart)}–${fmtDate(s.fertileEnd)}` : undefined} />
        <Stat label="Avg cycle" value={`${s.avgCycle} days`} sub={`Period ~${s.avgPeriod} days`} />
        <Stat label="Confidence" value={<span className="uppercase">{s.confidence}</span>} sub={`${s.cycleLengths.length} cycles logged`} />
      </div>
      <p className="-mt-4 text-sm text-slate-500">{s.confidenceNote}</p>

      <div className="grid gap-8 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CycleCalendar stats={s} periods={t.periods} logMap={t.logMap} selected={selected} onPick={setSelected} />
        </Card>
        <Card className="space-y-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-lg font-bold text-ova-900">{fmtDate(selected, { weekday: "long", day: "numeric", month: "long" })}</p>
            {selected <= t.today && <Link href={`/tracker/log?date=${selected}`} className="text-base font-bold uppercase text-ova-600">{sel ? "Edit log" : "Add log"}</Link>}
          </div>

          {selected <= t.today && (
            selPeriod ? (
              <div className="flex items-center justify-between gap-3 bg-blush-50 p-3 text-base">
                <span>Period day {diffDays(selPeriod.start_date, selected) + 1}{selPeriod.end_date ? "" : " · ongoing"}</span>
                <Link href={`/tracker/periods?edit=${selPeriod.start_date}`} className="font-bold uppercase text-blush-700">Edit</Link>
              </div>
            ) : (
              <Button variant="secondary" className="w-full" loading={busy} onClick={() => startPeriod(selected)}>
                <PixelIcon name="drop" />Period started this day
              </Button>
            )
          )}

          {sel ? (
            <div className="space-y-3 text-base">
              {sel.flow && sel.flow !== "none" && <p><span className="text-slate-500">Flow:</span> <Badge tone="blush">{label(FLOWS, sel.flow)}</Badge></p>}
              {sel.mood && <p><span className="text-slate-500">Mood:</span> {label(MOODS, sel.mood)}</p>}
              {sel.symptoms?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">{sel.symptoms.map((x) => <Badge key={x}>{label(SYMPTOMS, x)}</Badge>)}</div>
              )}
              {sel.energy && <p><span className="text-slate-500">Energy:</span> {"▮".repeat(sel.energy)}{"▯".repeat(5 - sel.energy)}</p>}
              {sel.sleep_hours != null && <p><span className="text-slate-500">Sleep:</span> {sel.sleep_hours} h</p>}
              {sel.ovulation_test && <p><span className="text-slate-500">Ovulation test:</span> {sel.ovulation_test}</p>}
            </div>
          ) : (
            <p className="text-base text-slate-500">{selected > t.today ? "Future date: predictions are shown on the calendar." : "Nothing logged for this day."}</p>
          )}
          <div className="grid grid-cols-2 gap-4 pt-1">
            <LinkButton href="/tracker/periods" variant="secondary" className="text-sm">Past periods</LinkButton>
            <LinkButton href="/tracker/insights" variant="secondary" className="text-sm">Insights</LinkButton>
            <LinkButton href="/tracker/report" variant="secondary" className="col-span-2 text-sm">Doctor report (PDF)</LinkButton>
          </div>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ova-900">Your hormone phase</h2>
          <HormoneChart cycleLen={s.avgCycle} day={s.cycleDay} />
        </Card>
        <PhaseCard stats={s} />
      </div>
      <Disclaimer />
    </div>
  );
}
