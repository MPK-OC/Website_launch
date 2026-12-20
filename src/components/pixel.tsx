// Hand-drawn pixel art for Ova Cure. Every sprite is a grid of characters → one SVG rect per run
// of same-coloured pixels, rendered with crisp edges. Works in server and client components.
import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Palette: one character per colour. "c" = currentColor, so icons follow the text colour. */
export const PAL: Record<string, string> = {
  k: "#2f1a4b", // ink
  p: "#8350c4", // ova-600
  m: "#9b66d8", // ova-500
  l: "#c7a5f0", // ova-300
  v: "#efe5fc", // ova-100
  b: "#e85d90", // blush-500
  r: "#f9a8c6", // blush-300
  d: "#b83268", // blush-700
  w: "#ffffff",
  g: "#2fa58a", // mint
  n: "#d6f5ea", // light mint
  y: "#f0a04b", // sun
  o: "#f6d28f", // light sun
  s: "#c68642", // skin
  z: "#9c6233", // skin shade
  h: "#2a1b1b", // hair
  x: "#94a3b8", // grey
  c: "currentColor",
};

export function Sprite({ art, scale, className, label, style }: {
  art: readonly string[]; scale?: number; className?: string; label?: string; style?: CSSProperties;
}) {
  const h = art.length;
  const w = art[0].length;
  const rects: ReactNode[] = [];
  art.forEach((row, y) => {
    for (let x = 0; x < w; ) {
      const ch = row[x];
      if (ch === "." || ch === undefined) { x++; continue; }
      let run = 1;
      while (x + run < w && row[x + run] === ch) run++;
      rects.push(<rect key={`${x}.${y}`} x={x} y={y} width={run} height={1} fill={PAL[ch] ?? ch} />);
      x += run;
    }
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={scale ? w * scale : undefined} height={scale ? h * scale : undefined}
      shapeRendering="crispEdges" className={cx("shrink-0", className)} style={style}
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {rects}
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------
// 12×12 icons (drawn with "c" so they take the text colour; render at 24px = 2× for clean pixels)
// ---------------------------------------------------------------------------------------------
export const ICONS = {
  home: [
    ".....cc.....", "....cccc....", "...cc..cc...", "..cc....cc..", ".cc......cc.", "cc........cc",
    ".c........c.", ".c..cccc..c.", ".c..c..c..c.", ".c..c..c..c.", ".c..c..c..c.", ".cccc..cccc.",
  ],
  calendar: [
    "..c.....c...", "cccccccccccc", "cccccccccccc", "c..........c", "c.cc.cc.cc.c", "c.cc.cc.cc.c",
    "c..........c", "c.cc.bb.cc.c", "c.cc.bb.cc.c", "c..........c", "cccccccccccc", "............",
  ],
  consult: [
    ".cccccccccc.", "c..........c", "c....bb....c", "c....bb....c", "c..bbbbbb..c", "c..bbbbbb..c",
    "c....bb....c", "c....bb....c", "c..........c", ".cccccccccc.", "..cc........", "..c.........",
  ],
  appointments: [
    "....cccc....", ".ccc.cc.ccc.", ".c........c.", ".c......g.c.", ".c.....gg.c.", ".c.g..gg..c.",
    ".c.gggg...c.", ".c..gg....c.", ".c........c.", ".c........c.", ".cccccccccc.", "............",
  ],
  learn: [
    "............", ".cccc..cccc.", "c....cc....c", "c.cc.cc.cc.c", "c....cc....c", "c.cc.cc.cc.c",
    "c....cc....c", "c.cc.cc.cc.c", "c....cc....c", "ccccc..ccccc", "....cccc....", "............",
  ],
  records: [
    ".ccccccc....", ".c.....cc...", ".c.....c.c..", ".c.....cccc.", ".c........c.", ".c.cccccc.c.",
    ".c........c.", ".c.cccccc.c.", ".c........c.", ".c.cccc...c.", ".c........c.", ".cccccccccc.",
  ],
  profile: [
    "....cccc....", "...c....c...", "...c....c...", "...c....c...", "....cccc....", "............",
    "..cccccccc..", ".c........c.", "c..........c", "c..........c", "c..........c", "cccccccccccc",
  ],
  bell: [
    ".....cc.....", "....cccc....", "...c....c...", "..c......c..", "..c......c..", "..c......c..",
    "..c......c..", ".c........c.", "cccccccccccc", "............", "....cccc....", ".....cc.....",
  ],
  alert: [
    ".....cc.....", "....cccc....", "....cccc....", "...ccwwcc...", "...ccwwcc...", "..cccwwccc..",
    "..cccwwccc..", ".cccccccccc.", ".ccccwwcccc.", "cccccwwccccc", "cccccccccccc", "............",
  ],
  logout: [
    "cccccc......", "c....c......", "c....c...c..", "c....c...cc.", "c..ccccccccc", "c....c...cc.",
    "c....c...c..", "c....c......", "c....c......", "cccccc......", "............", "............",
  ],
  menu: [
    "............", "............", "cccccccccccc", "cccccccccccc", "............", "cccccccccccc",
    "cccccccccccc", "............", "cccccccccccc", "cccccccccccc", "............", "............",
  ],
  close: [
    "cc........cc", "ccc......ccc", ".ccc....ccc.", "..ccc..ccc..", "...cccccc...", "....cccc....",
    "....cccc....", "...cccccc...", "..ccc..ccc..", ".ccc....ccc.", "ccc......ccc", "cc........cc",
  ],
  lock: [
    "...cccccc...", "..cc....cc..", "..c......c..", "..c......c..", "cccccccccccc", "cccccccccccc",
    "ccccc..ccccc", "ccccc..ccccc", "cccccc.ccccc", "cccccccccccc", "cccccccccccc", "............",
  ],
  leaf: [
    ".....cc.....", "....cggc....", "...cggggc...", "..cggggggc..", "..cgggcggc..", "..cggcgggc..",
    "...cgcggc...", "....ccgc....", ".....cc.....", ".....c......", ".....c......", ".....c......",
  ],
  sprout: [
    "............", ".ccc....ccc.", "cgggc..cgggc", "cggggc.cgggc", ".cgggccgggc.", "..cccccccc..",
    ".....cc.....", ".....cc.....", "...cccccc...", "..cyyyyyyc..", "..cyyyyyyc..", "...cccccc...",
  ],
  flower: [
    ".....cc.....", "....crrc....", "..cccrrccc..", ".crrrccrrrc.", ".crrcyycrrc.", "..ccyyyycc..",
    "..ccyyyycc..", ".crrcyycrrc.", ".crrrccrrrc.", "..cccrrccc..", "....crrc....", ".....cc.....",
  ],
  drop: [
    ".....cc.....", ".....cc.....", "....cbbc....", "....cbbc....", "...cbbbbc...", "..cbbbbbbc..",
    ".cbwbbbbbbc.", ".cbwbbbbbbc.", ".cbbbbbbbbc.", ".cbbbbbbbbc.", "..cbbbbbbc..", "...cccccc...",
  ],
} as const satisfies Record<string, readonly string[]>;

export type IconName = keyof typeof ICONS;

/** 24px pixel icon (2× a 12px grid). */
export function PixelIcon({ name, className }: { name: IconName; className?: string }) {
  return <Sprite art={ICONS[name]} className={cx("size-6", className)} />;
}

// Small glyphs for buttons / lists (render at 2×)
export const GLYPHS = {
  play: ["c....", "cc...", "ccc..", "cccc.", "ccc..", "cc...", "c...."],
  plus: ["..ccc..", "..ccc..", "ccccccc", "ccccccc", "ccccccc", "..ccc..", "..ccc.."],
  minus: [".......", ".......", "ccccccc", "ccccccc", "ccccccc", ".......", "......."],
  left: ["...cc", "..cc.", ".cc..", "cc...", ".cc..", "..cc.", "...cc"],
  right: ["cc...", ".cc..", "..cc.", "...cc", "..cc.", ".cc..", "cc..."],
  check: ["........c", ".......cc", "c.....cc.", "cc...cc..", ".cc.cc...", "..ccc....", "...c....."],
} as const satisfies Record<string, readonly string[]>;

export function Glyph({ name, className }: { name: keyof typeof GLYPHS; className?: string }) {
  const art = GLYPHS[name];
  return <Sprite art={art} scale={2} className={className} />;
}

// ---------------------------------------------------------------------------------------------
// Decorative sprites (fixed colours)
// ---------------------------------------------------------------------------------------------
export const ART = {
  heart: [
    "............", ".kkk....kkk.", "kbbbk..kbbbk", "kbwbbkkbbbbk", "kbwbbbbbbbbk", "kbbbbbbbbbbk",
    ".kbbbbbbbbk.", "..kbbbbbbk..", "...kbbbbk...", "....kbbk....", ".....kk.....", "............",
  ],
  drop: [
    ".....kk.....", ".....kk.....", "....kbbk....", "....kbbk....", "...kbbbbk...", "..kbbbbbbk..",
    ".kbwbbbbbbk.", ".kbwbbbbbbk.", ".kbbbbbbbbk.", ".kbbbbbbbbk.", "..kbbbbbbk..", "...kkkkkk...",
  ],
  sparkle: ["...y...", "...y...", "..yoy..", "yyoooyy", "..yoy..", "...y...", "...y..."],
  moon: [
    "....kkk...", "..kkoook..", ".kooook...", ".koook....", "kooook....", "kooook....",
    ".koook....", ".kooook...", "..kkoook..", "....kkk...",
  ],
  ovum: [
    "...kkkk...", ".kkmmmmkk.", ".kmmllmmk.", "kmmlbblmmk", "kmlbbbblmk", "kmlbbwblmk",
    "kmmlbblmmk", ".kmmllmmk.", ".kkmmmmkk.", "...kkkk...",
  ],
  lock: [
    "...kkkkkk...", "..kk....kk..", "..k......k..", "..k......k..", "kkkkkkkkkkkk", "kyyyyyyyyyyk",
    "kyyyykkyyyyk", "kyyyykkyyyyk", "kyyyyykyyyyk", "kyyyyyyyyyyk", "kkkkkkkkkkkk", "............",
  ],
  // 16×16 portraits for the consult window
  patient: [
    "......hhhh......", ".....hhhhhh.....", "....hhhhhhhh....", "...hhhhhhhhhh...", "..hhhhhhhhhhhh..", "..hhhsssssshhh..",
    "..hhsssssssshh..", "..hhsksssskshh..", "..hhbssssssbhh..", "..hhsssbbssshh..", "...hhsssssshh...", "....hhh.ss.hhh..",
    "...ppppsspppp...", "..pppppppppppp..", ".pppppppppppppp.", ".pppppppppppppp.",
  ],
  doctor: [
    "................", ".....hhhhhh.....", "....hhhhhhhh....", "...hhhhhhhhhh...", "...hhhhhhhhhh...", "...hhsssssshh...",
    "...hssssssssh...", "....kkkskkks....", "....ssssssss....", "....sssbbsss....", ".....ssssss.....", "....ww.ss.ww....",
    "...wwwkppkwww...", "..wwwwkppkwwww..", ".wwwwwkppkwbwww.", ".wwwwwwkkwwwwww.",
  ],
} as const satisfies Record<string, readonly string[]>;

export function Art({ name, scale = 4, className, label }: { name: keyof typeof ART; scale?: number; className?: string; label?: string }) {
  return <Sprite art={ART[name]} scale={scale} className={className} label={label} />;
}

// ---------------------------------------------------------------------------------------------
// Procedural pixel cycle ring (rasterised circle, coloured by cycle phase)
// ---------------------------------------------------------------------------------------------
const PHASE_PX = { menstrual: "#e85d90", follicular: "#9b66d8", ovulatory: "#2fa58a", luteal: "#f0a04b" } as const;
const PHASE_DIM = { menstrual: "#ffe1ec", follicular: "#efe5fc", ovulatory: "#d6f5ea", luteal: "#fdebd3" } as const;

function phaseOf(day: number, cycle: number, period: number): keyof typeof PHASE_PX {
  const ov = cycle - 14;
  if (day <= period) return "menstrual";
  if (day < ov - 1) return "follicular";
  if (day <= ov + 1) return "ovulatory";
  return "luteal";
}

/** A ring of pixels split into the 4 cycle phases. `today` (cycle day) lights the ring up to that day. */
export function PixelRing({ cycle = 28, period = 5, today, className, children }: {
  cycle?: number; period?: number; today?: number | null; className?: string; children?: ReactNode;
}) {
  const N = 27, C = 13, R_IN = 8.2, R_OUT = 12.2;
  const rects: ReactNode[] = [];
  const marker = today ? (Math.min(today, cycle) - 0.5) / cycle : null;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = x - C, dy = y - C;
      const r = Math.hypot(dx, dy);
      let fill: string | null = null;
      if (r > R_OUT && r <= R_OUT + 1) fill = PAL.k;
      else if (r >= R_IN - 1 && r < R_IN) fill = PAL.k;
      else if (r >= R_IN && r <= R_OUT) {
        let f = Math.atan2(dx, -dy) / (2 * Math.PI);
        if (f < 0) f += 1;
        const day = Math.floor(f * cycle) + 1;
        const ph = phaseOf(day, cycle, period);
        fill = today == null || day <= today ? PHASE_PX[ph] : PHASE_DIM[ph];
        if (marker != null && Math.abs(f - marker) < 0.018) fill = PAL.k;
      }
      if (fill) rects.push(<rect key={`${x}.${y}`} x={x} y={y} width={1} height={1} fill={fill} />);
    }
  }
  return (
    <div className={cx("relative aspect-square", className)}>
      <svg viewBox={`0 0 ${N} ${N}`} className="size-full" shapeRendering="crispEdges" aria-hidden>{rects}</svg>
      {children && <div className="absolute inset-[24%] grid place-items-center text-center">{children}</div>}
    </div>
  );
}

/** Block progress bar: ■■■□□ */
export function PixelProgress({ value, total, className }: { value: number; total: number; className?: string }) {
  return (
    <div className={cx("flex gap-1", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={total}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cx("h-3 flex-1", i < value ? "bg-ova-600" : "bg-dither [--dither-a:var(--color-ova-200)]")} />
      ))}
    </div>
  );
}
