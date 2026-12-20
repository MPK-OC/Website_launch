"use client";
import Link from "next/link";
import { useState } from "react";
import { dayKind, hormoneLevels, PHASE_INFO, type CycleStats, type LogRow, type PeriodRow } from "@/lib/cycle";
import { parseISO, todayISO } from "@/lib/dates";
import type { Flag } from "@/lib/useTracker";
import { MonthGrid, MonthNav, type DayTone } from "./PeriodPicker";
import { PixelIcon, type IconName } from "./pixel";
import { cx, LinkButton } from "./ui";

const KIND_TONE: Record<string, DayTone> = { period: "period", predicted: "predicted", fertile: "fertile", ovulation: "ovulation" };

export function CycleCalendar({ stats, periods, logMap, onPick, selected }: {
  stats: CycleStats; periods: PeriodRow[]; logMap: Map<string, LogRow>; onPick?: (d: string) => void; selected?: string;
}) {
  const today = todayISO();
  const [ym, setYm] = useState(() => { const d = parseISO(selected ?? today); return { y: d.getFullYear(), m: d.getMonth() }; });
  // allow browsing 3 months ahead to see predictions
  const ahead = parseISO(today);
  const latest = new Date(ahead.getFullYear(), ahead.getMonth() + 3, 1);
  const latestISO = `${latest.getFullYear()}-${String(latest.getMonth() + 1).padStart(2, "0")}-01`;

  return (
    <div className="space-y-4">
      <MonthNav ym={ym} setYm={setYm} latest={latestISO} months={8} />
      <MonthGrid year={ym.y} month={ym.m} onPick={onPick}
        state={(d) => {
          const kind = dayKind(d, stats, periods, logMap);
          return { tone: kind ? KIND_TONE[kind] : undefined, today: d === today, selected: selected === d, dot: logMap.has(d) };
        }} />
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
        <Legend cls="bg-blush-500" label="Period" />
        <Legend cls="bg-white shadow-[inset_0_0_0_2px_var(--color-blush-400)]" label="Predicted" />
        <Legend cls="bg-mint-100" label="Fertile" />
        <Legend cls="bg-mint-500" label="Ovulation (est.)" />
        <span className="flex items-center gap-1.5"><span className="size-1.5 bg-ova-700" />Logged</span>
      </div>
    </div>
  );
}
const Legend = ({ cls, label }: { cls: string; label: string }) => <span className="flex items-center gap-1.5"><span className={cx("size-3.5", cls)} />{label}</span>;

/** Educational hormone curve for the user's cycle length, with a marker on today. */
export function HormoneChart({ cycleLen, day }: { cycleLen: number; day: number | null }) {
  const W = 600, H = 180, P = 24;
  const x = (d: number) => P + ((d - 1) / (cycleLen - 1)) * (W - 2 * P);
  const y = (v: number) => H - P - v * (H - 2 * P);
  // stepped (pixel) lines: one flat step per cycle day
  const path = (key: "estrogen" | "progesterone" | "lh") =>
    Array.from({ length: cycleLen }, (_, i) => i + 1)
      .map((d, i) => { const yy = y(hormoneLevels(d, cycleLen)[key]).toFixed(0); return `${i ? `V${yy}` : `M${x(d).toFixed(0)},${yy}`} H${x(Math.min(d + 1, cycleLen)).toFixed(0)}`; }).join(" ");
  const ov = cycleLen - 14;
  const today = day && day <= cycleLen ? day : null;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Typical hormone levels across your cycle" shapeRendering="crispEdges">
        <rect x={x(1)} y={P} width={x(5) - x(1)} height={H - 2 * P} fill="#ffe1ec" />
        <rect x={x(ov - 1)} y={P} width={x(ov + 1) - x(ov - 1)} height={H - 2 * P} fill="#d6f5ea" />
        <path d={path("estrogen")} fill="none" stroke="#9b66d8" strokeWidth="4" />
        <path d={path("progesterone")} fill="none" stroke="#f0a04b" strokeWidth="4" />
        <path d={path("lh")} fill="none" stroke="#2fa58a" strokeWidth="3" strokeDasharray="6 6" />
        {today && (
          <g>
            <rect x={x(today) - 2} y={P - 6} width={4} height={H - P - (P - 6)} fill="#2f1a4b" />
            <text x={x(today)} y={P - 10} textAnchor="middle" fontSize="13" fontWeight="700" fill="#2f1a4b">TODAY</text>
          </g>
        )}
        {[1, Math.round(cycleLen / 2), cycleLen].map((d) => (
          <text key={d} x={x(d)} y={H - 5} textAnchor="middle" fontSize="13" fill="#64748b">Day {d}</text>
        ))}
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
        <span className="flex items-center gap-1.5"><span className="h-1 w-5 bg-ova-500" />Oestrogen</span>
        <span className="flex items-center gap-1.5"><span className="h-1 w-5 bg-sun-500" />Progesterone</span>
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-5 border-t-[3px] border-dashed border-mint-500" />LH</span>
      </div>
      <p className="mt-2 text-sm text-slate-500">General educational curves by cycle day, not lab measurements.</p>
    </div>
  );
}

export function PhaseCard({ stats }: { stats: CycleStats }) {
  if (!stats.phase) return null;
  const p = PHASE_INFO[stats.phase];
  return (
    <div className={cx("p-5 px-card", p.bg)}>
      <p className="font-display text-[10px] uppercase leading-relaxed" style={{ color: p.color }}>Day {stats.cycleDay} · {p.label}</p>
      <p className="mt-2 text-base text-ova-900">{p.hormones}</p>
      <dl className="mt-4 grid gap-4 text-base sm:grid-cols-2">
        {([["Mood", p.mood], ["Energy", p.energy], ["Skin", p.skin], ["Appetite", p.appetite]] as const).map(([k, v]) => (
          <div key={k}><dt className="text-sm font-bold uppercase text-ova-900">{k}</dt><dd className="text-slate-700">{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}

export function FlagList({ flags, context = "period" }: { flags: Flag[]; context?: string }) {
  if (!flags.length) return null;
  return (
    <div className="space-y-4 p-[3px]">
      {flags.map((f) => {
        const tone = f.severity === "urgent" ? "bg-rose-50 text-rose-950 [--px-ink:var(--color-rose-400)]"
          : f.severity === "warning" ? "bg-amber-50 text-amber-950 [--px-ink:var(--color-amber-400)]"
          : "bg-ova-50 text-ova-900 [--px-ink:var(--color-ova-300)]";
        return (
          <div key={f.id} className={cx("flex flex-col gap-3 p-4 px-frame sm:flex-row sm:items-center", tone)}>
            <div className="flex flex-1 items-start gap-3">
              <PixelIcon name={f.severity === "info" ? "bell" : "alert"}
                className={cx("shrink-0", f.severity === "urgent" ? "text-rose-600" : f.severity === "warning" ? "text-amber-500" : "text-ova-500")} />
              <p className="flex-1 text-base">{f.message}</p>
            </div>
            {f.severity !== "info" && (
              <LinkButton href={`/consult?context=${context}`} variant={f.severity === "urgent" ? "danger" : "primary"} className="shrink-0 py-2 text-sm">
                {f.severity === "urgent" ? "Consult urgently" : "Talk to a doctor"}
              </LinkButton>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function QuickLinks({ items }: { items: [string, IconName, string][] }) {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
      {items.map(([href, icon, label]) => (
        <Link key={href} href={href} className="flex flex-col gap-3 bg-white p-4 text-base font-bold text-ova-900 px-card hover:bg-ova-50">
          <PixelIcon name={icon} className="text-ova-700" />{label}
        </Link>
      ))}
    </div>
  );
}
