"use client";
import Link from "next/link";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

import { cx } from "@/lib/cx";
export { cx };

// 8-bit primitives. Pixel borders are drawn outside the box (px-frame / px-card / px-btn in globals.css),
// so leave a little gap (≥ 8px) between framed elements.

type Variant = "primary" | "secondary" | "ghost" | "danger" | "blush";
const variants: Record<Variant, string> = {
  primary: "px-btn bg-ova-600 text-white hover:bg-ova-700 [--px-drop:var(--color-ova-900)]",
  secondary: "px-btn bg-white text-ova-800 hover:bg-ova-50 [--px-drop:var(--color-ova-300)]",
  ghost: "text-ova-700 hover:bg-ova-100",
  danger: "px-btn bg-rose-600 text-white hover:bg-rose-700 [--px-drop:var(--color-ova-900)]",
  blush: "px-btn bg-blush-500 text-white hover:bg-blush-700 [--px-drop:var(--color-ova-900)]",
};
const btnBase =
  "inline-flex select-none items-center justify-center gap-2 px-4 py-2.5 text-[15px] font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-50";

/** Three blinking pixels (loading). */
export function PixelDots({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex gap-1", className)} aria-hidden>
      {[0, 1, 2].map((i) => <span key={i} className="anim-blink size-1.5 bg-current" style={{ animationDelay: `${i * 0.25}s` }} />)}
    </span>
  );
}

export function Button({ variant = "primary", loading, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button {...p} disabled={p.disabled || loading} className={cx(btnBase, variants[variant], className)}>
      {loading && <PixelDots />}
      {children}
    </button>
  );
}

export function LinkButton({ href, variant = "primary", className, children }: { href: string; variant?: Variant; className?: string; children: ReactNode }) {
  return <Link href={href} className={cx(btnBase, variants[variant], className)}>{children}</Link>;
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  // cx doesn't dedupe Tailwind classes, so only add the white default when no background is passed in
  const hasBg = !!className && /(^|\s)bg-/.test(className);
  return <div className={cx(!hasBg && "bg-white", "p-5 px-card", className)}>{children}</div>;
}

export function Badge({ tone = "ova", children, className }: { tone?: "ova" | "green" | "amber" | "red" | "gray" | "blush"; children: ReactNode; className?: string }) {
  const tones = {
    ova: "bg-ova-100 text-ova-800", green: "bg-emerald-100 text-emerald-800", amber: "bg-amber-100 text-amber-900",
    red: "bg-rose-100 text-rose-800", gray: "bg-slate-100 text-slate-700", blush: "bg-blush-100 text-blush-700",
  };
  return <span className={cx("inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold uppercase tracking-wide", tones[tone], className)}>{children}</span>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold uppercase tracking-wide text-ova-900">{label}</span>
      {children}
      {hint && <span className="mt-2 block text-sm text-slate-500">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full bg-white px-3.5 py-2.5 text-base text-ova-900 outline-none px-frame [--px-ink:var(--color-ova-300)] placeholder:text-slate-400 focus:[--px-ink:var(--color-ova-600)] disabled:bg-slate-50 disabled:text-slate-400";
export function Input(p: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...p} className={cx(inputCls, p.className)} />;
}
export function Textarea(p: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...p} className={cx(inputCls, p.className)} />;
}
export function Select(p: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...p} className={cx(inputCls, p.className)} />;
}

export function Chip({ active, onClick, children, className }: { active?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={cx("m-[3px] px-3 py-1.5 text-sm font-semibold px-frame",
        active ? "bg-ova-600 text-white [--px-ink:var(--color-ova-900)]" : "bg-white text-ova-800 [--px-ink:var(--color-ova-300)] hover:[--px-ink:var(--color-ova-600)]", className)}>
      {children}
    </button>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-lg leading-snug text-ova-900 sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-2 text-base text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 font-display text-[11px] uppercase text-ova-600">
      {label} <PixelDots />
    </div>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="bg-ova-50 p-8 text-center px-frame [--px-ink:var(--color-ova-200)]">
      <p className="font-bold text-ova-900">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Alert({ tone = "info", title, children }: { tone?: "info" | "warning" | "urgent" | "success"; title?: string; children: ReactNode }) {
  const t = {
    info: "bg-ova-50 text-ova-900 [--px-ink:var(--color-ova-300)]",
    warning: "bg-amber-50 text-amber-950 [--px-ink:var(--color-amber-400)]",
    urgent: "bg-rose-50 text-rose-950 [--px-ink:var(--color-rose-400)]",
    success: "bg-emerald-50 text-emerald-950 [--px-ink:var(--color-emerald-500)]",
  }[tone];
  return (
    <div className={cx("p-4 text-sm px-frame", t)}>
      {title && <p className="mb-1 font-bold uppercase tracking-wide">{title}</p>}
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="bg-white p-4 px-card">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 font-display text-base leading-snug text-ova-900">{value}</p>
      {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
    </div>
  );
}

export function Disclaimer({ className }: { className?: string }) {
  return (
    <p className={cx("text-sm leading-relaxed text-slate-500", className)}>
      Ova Cure predictions and insights are estimates for education only: not a diagnosis and not a contraceptive method.
      Always consult a qualified doctor for medical advice. In an emergency call 112.
    </p>
  );
}
