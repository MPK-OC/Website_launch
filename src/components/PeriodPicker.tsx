"use client";
import { useState, type ReactNode } from "react";
import { addDays, diffDays, fmtDate, monthMatrix, parseISO } from "@/lib/dates";
import { cx } from "@/lib/cx";
import { Glyph } from "./pixel";
import { Button } from "./ui";

export interface PeriodDraft { start: string; len: number }

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const inRange = (d: string, p: PeriodDraft) => d >= p.start && d <= addDays(p.start, p.len - 1);
export const periodEnd = (p: PeriodDraft) => addDays(p.start, p.len - 1);

export type DayTone = "period" | "other" | "hint" | "predicted" | "fertile" | "ovulation";
export interface DayState { tone?: DayTone; disabled?: boolean; today?: boolean; selected?: boolean; dot?: boolean }

const TONE: Record<DayTone, string> = {
  period: "bg-blush-500 text-white",
  other: "bg-blush-300 text-ova-900",
  hint: "bg-dither [--dither-a:var(--color-blush-100)] [--dither-b:white] text-ova-900 shadow-[inset_0_0_0_2px_var(--color-blush-400)]",
  predicted: "bg-white text-blush-700 shadow-[inset_0_0_0_2px_var(--color-blush-400)]",
  fertile: "bg-mint-100 text-ova-900",
  ovulation: "bg-mint-500 text-white",
};

/** One month in pixel blocks. Big tap targets, Sunday first (like Indian wall calendars). */
export function MonthGrid({ year, month, state, onPick }: {
  year: number; month: number; state: (iso: string) => DayState; onPick?: (iso: string) => void;
}) {
  const cells = monthMatrix(year, month);
  return (
    <div>
      <div className="grid grid-cols-7 gap-1 pb-1 text-center text-xs font-bold uppercase text-slate-400">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const s = state(d);
          return (
            <button key={d} type="button" disabled={s.disabled} onClick={() => onPick?.(d)}
              aria-label={fmtDate(d, { weekday: "long", day: "numeric", month: "long" })} aria-pressed={s.selected}
              className={cx("relative grid aspect-square place-items-center !rounded-full text-[15px] font-medium transition-colors",
                s.tone ? TONE[s.tone] : "bg-white text-ova-900",
                !s.disabled && !s.tone && "hover:bg-ova-100",
                s.disabled && "cursor-not-allowed !bg-transparent text-slate-300",
                s.today && "shadow-[inset_0_0_0_2px_var(--color-ova-600)]",
                s.selected && "anim-pop z-10 outline-2 outline-offset-1 outline-ova-900")}>
              {Number(d.slice(8))}
              {s.dot && <span className="absolute bottom-1 size-1.5 bg-ova-700" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Month switcher: arrows + a strip of recent months for one-tap jumps. */
export function MonthNav({ ym, setYm, months = 7, latest }: {
  ym: { y: number; m: number }; setYm: (v: { y: number; m: number }) => void; months?: number; latest: string;
}) {
  const end = parseISO(latest);
  const strip = Array.from({ length: months }, (_, i) => {
    const d = new Date(end.getFullYear(), end.getMonth() - (months - 1 - i), 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const move = (k: number) => { const d = new Date(ym.y, ym.m + k, 1); setYm({ y: d.getFullYear(), m: d.getMonth() }); };
  const atEnd = ym.y > end.getFullYear() || (ym.y === end.getFullYear() && ym.m >= end.getMonth());
  return (
    <div className="space-y-3">
      {/* equal columns so the strip always fits on one row, even 8 months on a small phone */}
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${months}, minmax(0, 1fr))` }}>
        {strip.map(({ y, m }) => {
          const on = y === ym.y && m === ym.m;
          return (
            <button key={`${y}-${m}`} type="button" onClick={() => setYm({ y, m })} aria-label={`${MONTHS[m]} ${y}`} aria-current={on || undefined}
              className={cx("py-1 text-center text-xs font-bold uppercase", on ? "bg-ova-900 text-white" : "bg-ova-100 text-ova-800 hover:bg-ova-200")}>
              {MONTHS[m]}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => move(-1)} className="p-2 text-ova-800 hover:bg-ova-100" aria-label="Previous month"><Glyph name="left" /></button>
        <p className="font-display text-base uppercase text-ova-900">{MONTHS[ym.m]} {ym.y}</p>
        <button type="button" onClick={() => move(1)} disabled={atEnd} className="p-2 text-ova-800 hover:bg-ova-100 disabled:opacity-25" aria-label="Next month"><Glyph name="right" /></button>
      </div>
    </div>
  );
}

const ymOf = (iso: string) => { const d = parseISO(iso); return { y: d.getFullYear(), m: d.getMonth() }; };

/** Pick one period: tap the first day on the calendar, then set how many days it lasted. */
export function PeriodEntry({ value, onChange, others = [], minDate, maxDate, hint, focus, today, lengthLabel = "How many days did it last?" }: {
  value: PeriodDraft | null; onChange: (v: PeriodDraft) => void; others?: PeriodDraft[];
  minDate: string; maxDate: string; hint?: { from: string; to: string } | null; focus?: string; today: string; lengthLabel?: string;
}) {
  const [ym, setYm] = useState(() => ymOf(value?.start ?? focus ?? maxDate));
  const blocked = (d: string) => others.some((p) => inRange(d, p));
  // A period can't run into the next (more recent) one
  const maxLenFor = (start: string) => {
    const next = others.filter((p) => p.start > start).sort((a, b) => a.start.localeCompare(b.start))[0];
    return Math.max(1, Math.min(15, next ? diffDays(start, next.start) : 15));
  };

  // Two things to set: the first day and the last day. `setting` says which one the next tap changes.
  // It starts on the first day, moves to the last day once that is picked, and the two chips switch it back.
  const [setting, setSetting] = useState<"start" | "end">(value ? "end" : "start");
  function pick(d: string) {
    if (blocked(d)) return; // a day of another period
    if (value && setting === "end" && d >= value.start && diffDays(value.start, d) < maxLenFor(value.start)) {
      return onChange({ ...value, len: diffDays(value.start, d) + 1 });
    }
    // New first day. Keep the last day where it was if that still makes sense; otherwise keep the length.
    const end = value ? periodEnd(value) : null;
    const keepEnd = value && setting === "start" && end && d <= end && diffDays(d, end) < maxLenFor(d);
    const len = keepEnd ? diffDays(d, end) + 1 : Math.min(value?.len ?? 5, maxLenFor(d));
    setSetting("end");
    onChange({ start: d, len });
  }
  function setLen(n: number) {
    if (!value) return;
    onChange({ ...value, len: Math.max(1, Math.min(n, maxLenFor(value.start))) });
  }

  const state = (d: string): DayState => {
    const disabled = d < minDate || d > maxDate || (blocked(d) && !(value && inRange(d, value)));
    let tone: DayTone | undefined;
    if (value && inRange(d, value)) tone = "period";
    else if (others.some((p) => inRange(d, p))) tone = "other";
    else if (hint && !value && d >= hint.from && d <= hint.to && !disabled) tone = "hint";
    return { tone, disabled: disabled && tone !== "other", today: d === today, selected: value?.start === d };
  };

  const ongoing = value && periodEnd(value) >= today;

  return (
    <div className="space-y-4">
      <MonthNav ym={ym} setYm={setYm} latest={today} />
      {value && (
        <div>
          <div className="grid grid-cols-2 gap-2">
            {([["start", "First day", fmtDate(value.start)], ["end", "Last day", periodEnd(value) >= today ? "Still going" : fmtDate(periodEnd(value))]] as const).map(([k, label, date]) => (
              <button key={k} type="button" onClick={() => setSetting(k)} aria-pressed={setting === k}
                className={cx("flex items-center justify-between gap-2 px-4 py-2.5 text-left px-frame", setting === k ? "bg-ova-900 text-white [--px-ink:var(--color-ova-900)]" : "bg-white text-ova-900 hover:bg-ova-50")}>
                <span>
                  <span className={cx("block text-[11px] font-semibold uppercase tracking-[0.14em]", setting === k ? "text-white/70" : "text-ova-900/55")}>{label}</span>
                  <span className="block text-base font-semibold">{date}</span>
                </span>
                <span className={cx("text-xs font-semibold", setting === k ? "text-blush-300" : "text-ova-600 underline")}>{setting === k ? "Tap a date" : "Change"}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <MonthGrid year={ym.y} month={ym.m} state={state} onPick={pick} />
      {hint && !value && (
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <span className="inline-block size-4 bg-dither [--dither-a:var(--color-blush-100)] [--dither-b:white] shadow-[inset_0_0_0_2px_var(--color-blush-400)]" />
          Shaded days: where it probably started
        </p>
      )}
      {value && (
        <div className="anim-pop space-y-3 bg-blush-50 p-4 px-frame [--px-ink:var(--color-blush-300)]">
          <p className="text-sm font-bold uppercase tracking-wide text-ova-900">{lengthLabel}</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setLen(value.len - 1)} aria-label="One day less"
              className="grid size-10 place-items-center bg-white text-ova-900 px-btn [--px-drop:var(--color-ova-300)]"><Glyph name="minus" /></button>
            <span className="min-w-24 text-center font-display text-xl text-ova-900">{value.len} {value.len === 1 ? "day" : "days"}</span>
            <button type="button" onClick={() => setLen(value.len + 1)} aria-label="One day more"
              className="grid size-10 place-items-center bg-white text-ova-900 px-btn [--px-drop:var(--color-ova-300)]"><Glyph name="plus" /></button>
            <div className="flex flex-wrap gap-1">
              {[3, 4, 5, 6, 7].map((n) => (
                <button key={n} type="button" onClick={() => setLen(n)}
                  className={cx("size-8 text-sm font-bold", value.len === n ? "bg-ova-900 text-white" : "bg-white text-ova-800 hover:bg-ova-100")}>{n}</button>
              ))}
            </div>
          </div>
          <p className="text-sm text-ova-900">
            {fmtDate(value.start, { day: "numeric", month: "short" })} → {ongoing ? "still going" : fmtDate(periodEnd(value), { day: "numeric", month: "short" })}
            {ongoing && <span className="ml-2 bg-blush-500 px-1.5 py-0.5 text-xs font-bold uppercase text-white">Ongoing</span>}
          </p>
          <p className="text-sm text-slate-600">
            {setting === "start" ? "Now tap the correct first day on the calendar." : "Or tap the last day on the calendar. Picked the wrong first day? Tap “First day” above and choose again."}
          </p>
        </div>
      )}
    </div>
  );
}

const CHEERS = [
  "",
  "Good. One more and we know your cycle length.",
  "That gives us your cycle length. One more makes predictions sharper.",
  "Two full cycles. Predictions are now based on your own pattern.",
  "Three cycles. Enough to see how regular you are.",
  "Four cycles. This is the history a doctor likes to see.",
  "Five cycles. That is the best possible start.",
];

/** Guided flow for sign-up: last period → the one before → … up to `max` (about 6 months). Every step is optional. */
export function GuidedPeriods({ value, onChange, onDone, today, count = 3, max = 6 }: {
  value: PeriodDraft[]; onChange: (v: PeriodDraft[]) => void; onDone: () => void; today: string; count?: number; max?: number;
}) {
  const [idx, setIdx] = useState(() => Math.min(value.length, count - 1));
  const later = idx > 0 ? value[idx - 1] : null; // the more recent period
  // cycle lengths seen so far, newest first
  const gaps = value.slice(1).map((p, i) => diffDays(p.start, value[i].start));
  const known = gaps.slice(0, Math.max(0, idx - 1));
  const guess = known.length ? Math.round(known.reduce((a, b) => a + b, 0) / known.length) : 28;
  const expected = later ? addDays(later.start, -guess) : null;
  const hint = expected ? { from: addDays(expected, -3), to: addDays(expected, 3) } : null;
  const maxDate = later ? addDays(later.start, -10) : today;
  const minDate = addDays(today, -240);
  const slots = Math.min(max, Math.max(count, value.length + (idx >= count - 1 ? 1 : 0), idx + 1));

  function setCurrent(v: PeriodDraft) {
    const next = value.slice(0, idx);
    next[idx] = v;
    // keep older periods only while they still come before this one
    for (let i = idx + 1; i < value.length; i++) {
      if (addDays(value[i].start, value[i].len - 1) < next[i - 1].start && value[i].start <= addDays(next[i - 1].start, -10)) next[i] = value[i];
      else break;
    }
    onChange(next);
  }
  function dontRemember() {
    onChange(value.slice(0, idx));
    onDone();
  }

  const titles: ReactNode[] = [
    <>When did your <span className="text-blush-500">last period</span> start?</>,
    <>And the one <span className="text-blush-500">before</span> that?</>,
    <>One more: the period <span className="text-blush-500">before</span> that?</>,
  ];
  const subs = [
    "Tap the first day, then the last day. That's it.",
    `Usually about ${guess} days earlier, so we've shaded those days. Tap the real first day.`,
    "Three periods = two full cycles to learn from.",
  ];
  const current = value[idx] ?? null;
  const canGoOlder = idx < max - 1 && addDays(current?.start ?? today, -10) > minDate;

  return (
    <div className="space-y-5">
      {/* slots: P1 P2 P3 (+ up to 6) */}
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: slots }, (_, i) => {
          const p = value[i];
          const reachable = i <= value.length;
          return (
            <button key={i} type="button" disabled={!reachable} onClick={() => setIdx(i)}
              className={cx("p-2 text-left text-xs",
                i === idx ? "bg-ova-900 text-white" : p ? "bg-blush-100 text-ova-900" : "bg-dither [--dither-a:var(--color-ova-100)] text-slate-500",
                !reachable && "opacity-50")}>
              <span className="block font-bold uppercase">Period {i + 1}</span>
              <span className="block">{p ? `${fmtDate(p.start)} · ${p.len}d` : i === 0 ? "Latest" : i >= count ? "Optional" : "Earlier"}</span>
            </button>
          );
        })}
      </div>

      <div>
        <h2 className="font-display text-xl leading-tight text-ova-900 sm:text-2xl">
          {titles[idx] ?? <>Going further back: <span className="text-blush-500">period {idx + 1}</span>?</>}
        </h2>
        <p className="mt-2 text-base text-slate-600">{subs[idx] ?? "Optional. Up to 6 months of history makes your profile much stronger."}</p>
      </div>

      <PeriodEntry key={`entry-${idx}`} value={current} onChange={setCurrent} today={today}
        others={value.filter((_, i) => i !== idx)} minDate={minDate} maxDate={maxDate} hint={hint}
        focus={current?.start ?? expected ?? today} />

      {/* live feedback: the cycles found so far */}
      {value.length > 0 && (
        <div key={`cheer-${value.length}`} className="anim-rise bg-ova-50 p-3">
          <p className="text-sm font-bold text-ova-900">
                        {CHEERS[Math.min(value.length, CHEERS.length - 1)]}
          </p>
          {gaps.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-bold text-ova-900">
              {value.map((p, i) => (
                <span key={p.start} className="contents">
                  <span className="bg-blush-500 px-1.5 py-1 text-white">{fmtDate(p.start)}</span>
                  {i < gaps.length && <span className="text-ova-700">← {gaps[i]} days →</span>}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* mobile: [Back … Next] then the rest on their own rows; desktop: one row */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-3 pt-1">
        {idx > 0 && <Button variant="ghost" onClick={() => setIdx(idx - 1)}><Glyph name="left" />Back</Button>}
        <Button variant="ghost" className="order-last w-full sm:order-none sm:w-auto" onClick={dontRemember}>
          {idx === 0 ? "I don't remember" : "Don't remember this one"}
        </Button>
        {idx < count - 1 ? (
          <Button className="ml-auto" disabled={!current} onClick={() => setIdx(idx + 1)}>Next <Glyph name="play" /></Button>
        ) : (
          <div className="ml-auto flex flex-wrap justify-end gap-3">
            {canGoOlder && current && (
              <Button variant="secondary" onClick={() => setIdx(idx + 1)}><Glyph name="plus" />Add an older one</Button>
            )}
            <Button disabled={!current} onClick={onDone}>Done <Glyph name="play" /></Button>
          </div>
        )}
      </div>
    </div>
  );
}
