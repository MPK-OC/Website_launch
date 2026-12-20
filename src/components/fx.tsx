import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";

const COLORS = ["#e85d90", "#9b66d8", "#2fa58a", "#f0a04b", "#f6d28f", "#ff9dbd"];

/** One-shot pixel confetti. Positions come from the index, so server and client render the same. */
export function Confetti({ count = 28, className }: { count?: number; className?: string }) {
  return (
    <div className={cx("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const dx = ((i * 47) % 280) - 140;
        const dy = 60 + ((i * 31) % 90);
        const size = 6 + (i % 3) * 3;
        const style = { "--dx": `${dx}px`, "--dy": `${dy}px`, "--delay": `${(i % 7) * 40}ms`, width: size, height: size, background: COLORS[i % COLORS.length] } as CSSProperties;
        return <span key={i} className="confetti-bit" style={style} />;
      })}
    </div>
  );
}

/** Tilted "sticker" badge. */
export function Sticker({ children, tilt = -4, className }: { children: ReactNode; tilt?: number; className?: string }) {
  return (
    <span className={cx("sticker px-2.5 py-1 font-display text-[9px] uppercase leading-relaxed px-frame", className)} style={{ "--tilt": `${tilt}deg` } as CSSProperties}>
      {children}
    </span>
  );
}

/** Endless ticker strip. */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={cx("marquee", className)} aria-hidden>
      <div>
        {[0, 1].map((k) => (
          <span key={k} className="inline-flex min-w-[50%] shrink-0 justify-around gap-8 px-4">
            {row.map((t, i) => <span key={i}>{t}</span>)}
          </span>
        ))}
      </div>
    </div>
  );
}
