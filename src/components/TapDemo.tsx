"use client";
import { useState } from "react";
import { cx } from "@/lib/cx";

// A sample month (no real dates, so the landing page stays fully static).
const DAYS = 30;
const OFFSET = 3; // month starts on a Wednesday
const CYCLE = 28, LEN = 5;

/** Landing-page demo: tap a day and see the period + fertile window appear. */
export function TapDemo() {
  const [start, setStart] = useState<number | null>(6);
  const kind = (d: number) => {
    if (start == null) return null;
    if (d >= start && d < start + LEN) return "period";
    const ov = start + CYCLE - 14;
    if (d === ov) return "ovulation";
    if (d >= ov - 5 && d <= ov + 1) return "fertile";
    return null;
  };
  const next = start != null ? start + CYCLE - DAYS : null;

  return (
    <div className="bg-white p-5 px-card">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-[10px] uppercase text-ova-900">Try it</p>
        <p className="text-sm font-bold uppercase text-blush-500">Tap a day ↓</p>
      </div>
      <div className="grid grid-cols-7 gap-1 pb-1 text-center text-xs font-bold text-slate-400">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: OFFSET }, (_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: DAYS }, (_, i) => {
          const d = i + 1;
          const k = kind(d);
          return (
            <button key={d} type="button" onClick={() => setStart(d)} aria-label={`Period started on day ${d}`}
              className={cx("grid aspect-square place-items-center text-base font-semibold transition-colors duration-75",
                k === "period" ? "bg-blush-500 text-white" : k === "ovulation" ? "bg-mint-500 text-white" : k === "fertile" ? "bg-mint-100 text-ova-900" : "bg-ova-50 text-ova-900 hover:bg-ova-200",
                d === start && "anim-pop outline-3 outline-ova-900")}>
              {d}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
        <span className="flex items-center gap-1.5"><span className="size-3 bg-blush-500" />Period</span>
        <span className="flex items-center gap-1.5"><span className="size-3 bg-mint-100" />Fertile days</span>
        <span className="flex items-center gap-1.5"><span className="size-3 bg-mint-500" />Ovulation (est.)</span>
      </div>
      {next != null && (
        <p className="mt-3 bg-ova-50 p-3 text-base text-ova-900">
          Next period: around <b>day {next} of next month</b>. With 3 periods added, Ova Cure uses <i>your</i> real cycle length instead of 28.
        </p>
      )}
    </div>
  );
}
