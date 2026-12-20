import type { CSSProperties, ReactNode } from "react";
import {
  ArrowRight, Bell, BookOpen, CalendarCheck, CalendarDays, Check, ChevronLeft, ChevronRight, CircleDot, Droplet, FileText, Flower2, Heart, House,
  Leaf, Lock, LogOut, Menu, Minus, Moon, Plus, Sparkles, Sprout, Stethoscope, TriangleAlert, UserRound, X, type LucideIcon,
} from "lucide-react";
import { cx } from "@/lib/cx";

// Icons, illustrations, the cycle ring and progress bar.
// (File and component names are historical: this used to be a pixel-art set. Everything is now clean line icons.)

const hasSize = (c?: string) => !!c && /(^|\s)(size|w|h)-/.test(c);

export const ICONS = {
  home: House, calendar: CalendarDays, consult: Stethoscope, appointments: CalendarCheck, learn: BookOpen, records: FileText, profile: UserRound,
  bell: Bell, alert: TriangleAlert, logout: LogOut, menu: Menu, close: X, lock: Lock, leaf: Leaf, sprout: Sprout, flower: Flower2, drop: Droplet,
} as const satisfies Record<string, LucideIcon>;
export type IconName = keyof typeof ICONS;

export function PixelIcon({ name, className }: { name: IconName; className?: string }) {
  const I = ICONS[name];
  return <I aria-hidden strokeWidth={1.75} className={cx("shrink-0", !hasSize(className) && "size-5", className)} />;
}

const GLYPHS = { play: ArrowRight, plus: Plus, minus: Minus, left: ChevronLeft, right: ChevronRight, check: Check } as const;
export function Glyph({ name, className }: { name: keyof typeof GLYPHS; className?: string }) {
  const I = GLYPHS[name];
  return <I aria-hidden strokeWidth={2.25} className={cx("shrink-0", !hasSize(className) && "size-4", className)} />;
}

// Small illustration: an icon in a soft tinted circle
const ART = {
  heart: [Heart, "bg-blush-100 text-blush-500"],
  drop: [Droplet, "bg-blush-100 text-blush-500"],
  sparkle: [Sparkles, "bg-sun-300/40 text-sun-500"],
  moon: [Moon, "bg-ova-100 text-ova-600"],
  ovum: [CircleDot, "bg-ova-100 text-ova-600"],
  lock: [Lock, "bg-ova-100 text-ova-700"],
  patient: [UserRound, "bg-blush-100 text-blush-700"],
  doctor: [Stethoscope, "bg-mint-100 text-mint-500"],
} as const satisfies Record<string, readonly [LucideIcon, string]>;

export function Art({ name, scale = 4, className, label }: { name: keyof typeof ART; scale?: number; className?: string; label?: string }) {
  const [I, tone] = ART[name];
  const size = scale * 11;
  return (
    <span className={cx("inline-grid shrink-0 place-items-center !rounded-full", tone, className)} style={{ width: size, height: size }}
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <I strokeWidth={1.75} style={{ width: size * 0.5, height: size * 0.5 }} />
    </span>
  );
}

// ---------------------------------------------------------------------------------------------
// Cycle ring: a donut split into the 4 phases. `today` (cycle day) fills the ring up to that day.
// ---------------------------------------------------------------------------------------------
const PHASE = { menstrual: "#e85d90", follicular: "#9b66d8", ovulatory: "#2fa58a", luteal: "#f0a04b" } as const;
const PHASE_DIM = { menstrual: "#ffe1ec", follicular: "#efe5fc", ovulatory: "#d6f5ea", luteal: "#fdebd3" } as const;

export function PixelRing({ cycle = 28, period = 5, today, className, children }: {
  cycle?: number; period?: number; today?: number | null; className?: string; children?: ReactNode;
}) {
  const ov = cycle - 14;
  const p = Math.max(1, Math.min(period, ov - 3));
  // [phase, first day, last day]
  const segs: [keyof typeof PHASE, number, number][] = [
    ["menstrual", 1, p], ["follicular", p + 1, ov - 2], ["ovulatory", ov - 1, ov + 1], ["luteal", ov + 2, cycle],
  ];
  const R = 42, GAP = cycle * 0.008;
  const arc = (from: number, to: number, color: string, key: string, width = 9) => {
    const len = Math.max(0, to - from - GAP);
    return <circle key={key} cx="50" cy="50" r={R} fill="none" stroke={color} strokeWidth={width} pathLength={cycle}
      strokeDasharray={`${len} ${cycle - len}`} strokeDashoffset={-(from + GAP / 2)} strokeLinecap="round" />;
  };
  const t = today ? Math.min(today, cycle) : null;
  const a = t != null ? ((t - 0.5) / cycle) * 2 * Math.PI : 0;
  return (
    <div className={cx("relative aspect-square", className)}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        {segs.filter(([, s, e]) => e >= s).map(([ph, s, e]) => arc(s - 1, e, PHASE_DIM[ph], `d-${ph}`))}
        {segs.filter(([, s, e]) => e >= s && (t == null || s <= t)).map(([ph, s, e]) => arc(s - 1, t == null ? e : Math.min(e, t), PHASE[ph], `b-${ph}`))}
        {t != null && <circle cx={50 + R * Math.cos(a)} cy={50 + R * Math.sin(a)} r="5" fill="white" stroke="#2f1a4b" strokeWidth="2.5" />}
      </svg>
      {children && <div className="absolute inset-[22%] grid place-items-center text-center">{children}</div>}
    </div>
  );
}

/** Segmented progress bar. */
export function PixelProgress({ value, total, className }: { value: number; total: number; className?: string }) {
  return (
    <div className={cx("flex gap-1.5", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={total}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cx("h-1.5 flex-1 !rounded-full transition-colors", i < value ? "bg-ova-600" : "bg-ova-100")} />
      ))}
    </div>
  );
}

export type { CSSProperties };
