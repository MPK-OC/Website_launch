"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Small pill label. */
export function Sticker({ children, className }: { children: ReactNode; tilt?: number; className?: string }) {
  return <span className={cx("inline-block !rounded-full px-3 py-1 text-xs font-semibold", className)}>{children}</span>;
}

const COLORS = ["#8350c4", "#ad7fe5", "#e85d90", "#f47fa9", "#c7a5f0"];

/**
 * Quiet moving background: small dashes that drift around a slow swirl and lean away from the pointer.
 * Sits behind content (absolute, pointer-events none). Still image when the user prefers reduced motion.
 */
export function ParticleField({ className, density = 1 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, t = 0;
    const mouse = { x: -9999, y: -9999 };
    type P = { x: number; y: number; r: number; a: number; c: string; s: number };
    let ps: P[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(260, (w * h) / 5200) * density);
      // deterministic scatter (golden-angle spiral) so it looks composed, not random noise
      ps = Array.from({ length: n }, (_, i) => {
        const rr = Math.sqrt((i + 0.5) / n), th = i * 2.39996;
        return { x: w / 2 + rr * w * 0.62 * Math.cos(th), y: h / 2 + rr * h * 0.62 * Math.sin(th), r: rr, a: th, c: COLORS[i % COLORS.length], s: 1 + (i % 3) * 0.6 };
      });
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const ang = p.a + t * 0.00012 * (1.4 - p.r);
        let x = w / 2 + p.r * w * 0.62 * Math.cos(ang);
        let y = h / 2 + p.r * h * 0.62 * Math.sin(ang) + Math.sin(t * 0.0006 + p.a) * 6;
        const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140) { const f = (140 - d) / 140; x += (dx / (d || 1)) * f * 26; y += (dy / (d || 1)) * f * 26; }
        const dir = ang + Math.PI / 2;
        ctx.globalAlpha = 0.18 + p.r * 0.5;
        ctx.strokeStyle = p.c; ctx.lineWidth = p.s * 1.3; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(dir) * p.s * 3, y + Math.sin(dir) * p.s * 3); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    const loop = (now: number) => { t = now; draw(); raf = requestAnimationFrame(loop); };
    const move = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; };
    resize();
    if (reduce) draw(); else raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", move); };
  }, [density]);
  return <canvas ref={ref} aria-hidden className={cx("pointer-events-none absolute inset-0 size-full", className)} />;
}
