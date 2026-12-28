"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, ArrowRight, Menu, X } from "lucide-react";
import { cx } from "@/lib/cx";
import { addDays, fmtDate, todayISO } from "@/lib/dates";
import { computeStats, PHASE_INFO, type CycleProfileRow, type PeriodRow, type Phase } from "@/lib/cycle";
import { supabase, SUPABASE_CONFIGURED } from "@/lib/supabase";
import { Logo } from "./Logo";
import { MonthGrid, MonthNav, type DayState } from "./PeriodPicker";

/** Fade content up the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={cx("reveal", className)} style={{ transitionDelay: `${Math.min(delay, 160)}ms` }}>{children}</div>;
}

const TINTS = [
  ["#fff0c9", "#ff9dbd", "#c0447c"], // dawn pink (default)
  ["#f3eaff", "#b68cf0", "#6a3fb0"], // follicular violet
  ["#fff6d6", "#ffc46b", "#e2783c"], // ovulation gold
  ["#f6dcf0", "#c274c0", "#6b2d7a"], // luteal plum
  ["#ffe3ec", "#f47fa9", "#b83268"], // menstrual rose
];

const PHASE_TINT: Record<Phase, number> = { follicular: 1, ovulatory: 2, luteal: 3, menstrual: 4 };

interface Me { phase: Phase | null; day: number | null }
let mePromise: Promise<Me | null> | null = null;
/** Who is looking at the front page: null when signed out, otherwise where she is in her cycle today. */
function loadMe() {
  return (mePromise ??= (async (): Promise<Me | null> => {
    if (!SUPABASE_CONFIGURED) return null;
    const sb = supabase();
    const { data } = await sb.auth.getSession();
    const uid = data.session?.user.id;
    if (!uid) return null;
    const [cp, pr] = await Promise.all([
      sb.from("cycle_profiles").select("*").eq("user_id", uid).maybeSingle(),
      sb.from("periods").select("start_date,end_date").eq("user_id", uid).order("start_date"),
    ]);
    const s = computeStats((pr.data ?? []) as PeriodRow[], cp.data as CycleProfileRow | null, todayISO());
    return { phase: s.phase, day: s.cycleDay };
  })().catch(() => null));
}
function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => { let on = true; loadMe().then((m) => { if (on) setMe(m); }); return () => { on = false; }; }, []);
  return me;
}

/** [label, page when signed in, where a signed-out visitor goes instead, label when signed out] */
export type SiteLink = [string, string, string?, string?];
export type SiteGroup = [string, SiteLink[]];

/** The footer's list of everything: a visitor is taken to the part of this page that explains it, a signed-in user to the page itself. */
export function FooterLinks({ groups }: { groups: SiteGroup[] }) {
  const me = useMe();
  return (
    <nav aria-label="Everything in Ova Cure" className="mx-auto mt-10 max-w-6xl border-t border-ova-900/15 pt-8 sm:mt-14 sm:pt-10">
      <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-5">
        {groups.map(([title, links]) => (
          <div key={title}>
            <p className="font-serif text-xl sm:text-2xl"><em className="italic">{title}</em></p>
            <ul className="mt-2 text-sm sm:mt-3 sm:space-y-1 sm:text-[15px]">
              {links.map(([label, href, visitorHref, visitorLabel]) => (
                <li key={label}>
                  <Link href={me ? href : visitorHref ?? href} className="inline-block py-1 text-ova-900/70 underline-offset-4 hover:text-ova-900 hover:underline">{me ? label : visitorLabel ?? label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}


/**
 * The orb, but alive: tap it and it wobbles, sends out a ripple and moves to the next cycle colour.
 * `base` is the colour it starts from; with `fixed` it keeps that colour when tapped.
 */
export function LiveOrb({ className, onTap, label = "Tap the orb", base = 0, fixed = false }: { className?: string; onTap?: () => void; label?: string; base?: number; fixed?: boolean }) {
  const [n, setN] = useState(0);
  const [ripples, setRipples] = useState<number[]>([]);
  const t = TINTS[(base + (fixed ? 0 : n)) % TINTS.length];
  const tap = () => {
    setN((v) => v + 1);
    setRipples((r) => [...r.slice(-3), Date.now()]);
    onTap?.();
  };
  return (
    <button type="button" onClick={tap} aria-label={label} className={cx("group relative block cursor-pointer !rounded-full outline-none", className)}
      style={{ "--o1": t[0], "--o2": t[1], "--o3": t[2] } as CSSProperties}>
      {ripples.map((k) => (
        <span key={k} className="orb-ripple pointer-events-none absolute inset-0 !rounded-full border-2" style={{ borderColor: t[1] }}
          onAnimationEnd={() => setRipples((r) => r.filter((x) => x !== k))} />
      ))}
      <span key={n} className={cx("block size-full", n > 0 && "orb-kick")}>
        <span className="orb orb-breathe block size-full transition-transform duration-500 group-hover:scale-[1.03]" />
      </span>
    </button>
  );
}

const CHAPTERS = [["intro", "Intro"], ["try", "Track"], ["care", "Doctors"], ["early-access", "Coming soon"], ["faq", "Good to know"]] as const;
// every section, for the phone menu and for knowing when the reader has moved past the last chapter
const SECTIONS = [["try", "Track"], ["care", "Doctors"], ["early-access", "Coming soon"], ["privacy", "Privacy"], ["faq", "Good to know"]] as const;

/** Fixed top bar: chapter links on the left, the logo in the middle, one button on the right. Light text over the dark intro. */
export function ChapterNav() {
  const [active, setActive] = useState("intro");
  const [dark, setDark] = useState(true);
  const [bigMark, setBigMark] = useState(false); // the intro's own "Ova Cure" wordmark is showing, so the small logo steps aside
  const [menu, setMenu] = useState(false);
  const me = useMe();
  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [menu]);
  useEffect(() => {
    const onScroll = () => {
      const mid = window.innerHeight * 0.4;
      let cur = "intro";
      for (const [id] of [...CHAPTERS, ...SECTIONS]) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= mid) cur = id; }
      setActive(cur);
      const intro = document.getElementById("intro");
      const r = intro?.getBoundingClientRect();
      setDark(!!r && r.bottom > 60);
      setBigMark(!!r && r.bottom > 60 && -r.top / (r.height - window.innerHeight) > 0.12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={cx("fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-colors duration-500", menu ? "bg-ova-900 text-white" : dark ? "text-white" : "border-b border-ova-900/10 bg-cream/95 text-ova-900 shadow-[0_8px_24px_-18px_rgb(47_26_75/0.5)] backdrop-blur-md")}>
      <div className="mx-auto grid max-w-[90rem] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 py-3 sm:px-8">
        <nav className="hidden items-center gap-7 whitespace-nowrap text-[15px] font-medium xl:flex" aria-label="Sections">
          {CHAPTERS.filter(([id]) => id !== "intro").map(([id, label]) => (
            <a key={id} href={`#${id}`} className={cx("flex items-center gap-2 transition-opacity", active === id ? "opacity-100" : "opacity-60 hover:opacity-100")}>
              <span className={cx("size-2 !rounded-full transition-colors", active === id ? "bg-blush-400" : "bg-transparent")} />{label}
            </a>
          ))}
        </nav>
        <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-controls="site-menu" aria-label={menu ? "Close menu" : "Open menu"}
          className="-ml-2 grid size-11 cursor-pointer place-items-center justify-self-start !rounded-full xl:hidden">
          {menu ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
        <span className={cx("transition-opacity duration-500", bigMark && !menu && "pointer-events-none opacity-0")} aria-hidden={bigMark && !menu}><Logo tone={dark || menu ? "light" : "brand"} /></span>
        <div className="flex items-center justify-end gap-4">
          {!me && <Link href="/login" className="hidden text-sm font-medium opacity-80 hover:opacity-100 sm:inline">Sign in</Link>}
          <Link href={me ? "/dashboard" : "/login"} className="group flex items-center">
            <span className="whitespace-nowrap !rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ova-900 shadow-[0_0_0_1px_rgb(47_26_75/0.08)]">{me ? "My dashboard" : "Start free"}</span>
            <span className="-ml-1 grid size-10 place-items-center !rounded-full bg-blush-500 text-white transition-transform group-hover:translate-x-1"><ArrowRight className="size-4" /></span>
          </Link>
        </div>
      </div>
      {/* phone and tablet menu */}
      <nav id="site-menu" aria-label="Menu" hidden={!menu} className="h-[calc(100dvh-4.25rem)] overflow-y-auto bg-ova-900 px-5 pb-10 pt-4 text-white sm:px-8 xl:hidden">
        <ul>
          {SECTIONS.map(([id, label]) => (
            <li key={id} className="border-b border-white/15">
              <a href={`#${id}`} onClick={() => setMenu(false)} className="flex items-center justify-between py-4 font-serif text-2xl">{label}<ArrowRight className="size-4 opacity-60" /></a>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Link href={me ? "/dashboard" : "/login"} onClick={() => setMenu(false)} className="!rounded-full bg-white px-5 py-3 text-sm font-semibold text-ova-900">{me ? "My dashboard" : "Start free"}</Link>
          {!me && <Link href="/login" onClick={() => setMenu(false)} className="py-3 text-sm font-semibold underline underline-offset-4">Sign in</Link>}
        </div>
      </nav>
    </header>
  );
}

// A handful of faint stars, as layered radial gradients
const STARS = [[8, 18, 1.2], [17, 42, 1], [26, 12, 1.4], [33, 30, 0.9], [44, 8, 1.1], [58, 22, 1.3], [66, 38, 0.9], [73, 10, 1.2], [84, 28, 1], [92, 16, 1.4], [12, 62, 0.9], [88, 56, 1.1], [50, 48, 0.8], [39, 58, 1], [78, 70, 0.9]]
  .map(([x, y, r]) => `radial-gradient(${r}px ${r}px at ${x}% ${y}%, rgb(255 255 255 / 0.85), transparent 100%)`).join(", ");

/**
 * Intro: a glowing orb fills the screen like a rising sun. As you scroll it lifts, shrinks and settles,
 * while the wordmark fades in behind it. Scroll progress is written to --p (0 → 1) and CSS does the rest.
 */
export function OrbIntro() {
  const ref = useRef<HTMLElement>(null);
  const me = useMe();
  const phase = me?.phase ?? null;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -r.top / (r.height - window.innerHeight)));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  // helpers: f(a,b) = value that runs 0→1 while --p goes a→b
  const ramp = (a: number, b: number) => `clamp(0, calc((var(--p) - ${a}) / ${b - a}), 1)`;
  return (
    <section id="intro" ref={ref} className="relative h-[150vh] supports-[height:1svh]:h-[150svh]" style={{ "--p": 0 } as CSSProperties}>
      <div className="grain sticky top-0 h-screen overflow-hidden supports-[height:1svh]:h-svh !rounded-none bg-[linear-gradient(180deg,#2a1640_0%,#4a2466_38%,#8a3f7a_68%,#d9799b_100%)]">
        {/* stars, fading in as the orb lifts */}
        <div className="absolute inset-x-0 top-0 h-[55vh]" style={{ opacity: ramp(0.25, 0.7), backgroundImage: STARS }} />
        {/* horizon haze */}
        <div className="absolute inset-x-0 top-[52vh] h-[30vh] blur-2xl" style={{ opacity: ramp(0.2, 0.7), background: "radial-gradient(60% 100% at 50% 60%, rgb(255 170 200 / 0.55), transparent 70%)" }} />
        {/* dunes: far, then two near ones */}
        <div className="absolute inset-x-[-15%] bottom-[-20vh] h-[50vh] !rounded-[50%] bg-[linear-gradient(180deg,#8d4a8c_0%,#5f2f73_60%)]" style={{ opacity: ramp(0.1, 0.5) }} />
        <div className="absolute bottom-[-27vh] left-[-25%] h-[46vh] w-[85%] !rounded-[50%] bg-[linear-gradient(180deg,#f0c4d8_0%,#c98ab4_55%,#9a5c98_100%)]" style={{ opacity: ramp(0.2, 0.6) }} />
        <div className="absolute bottom-[-29vh] right-[-25%] h-[48vh] w-[90%] !rounded-[50%] bg-[linear-gradient(180deg,#f7d9e5_0%,#d9a0c2_50%,#a8689f_100%)] shadow-[0_-30px_80px_rgb(42_22_64/0.35)]" style={{ opacity: ramp(0.2, 0.6) }} />

        {/* wordmark */}
        <p aria-hidden className="font-brand absolute inset-x-0 top-[15vh] z-10 whitespace-nowrap text-[16vw] sm:top-[13vh] sm:text-[clamp(3.5rem,min(12.5vw,30vh),13rem)] bg-[linear-gradient(180deg,#ffffff_20%,#ffd3e2_95%)] bg-clip-text text-center leading-none text-transparent drop-shadow-[0_10px_40px_rgb(42_22_64/0.45)]"
          style={{ opacity: ramp(0.18, 0.55), transform: `translateY(calc((1 - ${ramp(0.18, 0.7)}) * 8vh))` }}>
          ova<span className="text-[#a97be8]">cure</span><span className="text-[#f283ab]">.</span>
        </p>

        {/* pool the orb comes to rest in: water, the orb's glow on it, then the near rim drawn over the orb */}
        <div className="absolute left-1/2 top-[67vh] z-10 h-[15vmin] w-[58vmin] -translate-x-1/2" style={{ opacity: ramp(0.4, 0.75) }}>
          <div className="absolute inset-0 translate-y-[1.6vmin] !rounded-[50%] bg-[#7d3f7c] shadow-[0_34px_60px_-10px_rgb(32_14_52/0.7)]" />
          <div className="absolute inset-0 !rounded-[50%] bg-[radial-gradient(60%_80%_at_50%_45%,#ffd0de_0%,#e78fb4_38%,#9a4f93_100%)] shadow-[inset_0_6px_18px_rgb(60_20_80/0.55)]" />
          <div className="absolute inset-[18%_28%] !rounded-[50%] bg-white/70 blur-md" style={{ opacity: ramp(0.6, 1) }} />
        </div>
        <div className="pointer-events-none absolute left-1/2 top-[67vh] z-30 h-[15vmin] w-[58vmin] -translate-x-1/2 !rounded-[50%] border-[1.7vmin] border-[#fbe6ee] shadow-[0_3px_0_#e3b9cf]"
          style={{ opacity: ramp(0.4, 0.75), clipPath: "inset(48% -5% -30% -5%)" }} />
        <div className="pointer-events-none absolute left-1/2 top-[67vh] z-10 h-[15vmin] w-[58vmin] -translate-x-1/2 !rounded-[50%] border-[1.7vmin] border-[#f3d3e0]"
          style={{ opacity: ramp(0.4, 0.75) }} />

        {/* the orb */}
        <div className="absolute left-1/2 top-1/2 z-20 size-[68vmin]"
          style={{ transform: `translate(-50%, -50%) translateY(calc(34vh - var(--p) * (17vh + 4vmin))) scale(calc(1.95 - var(--p) * 1.61))` }}>
          {/* With saved periods the orb holds the colour of the phase she is in today; a new visitor can tap through the colours. */}
          <LiveOrb className="size-full" base={phase ? PHASE_TINT[phase] : 0} fixed={!!phase} label={phase ? PHASE_INFO[phase].label : "Change the orb colour"} />
        </div>

        {/* first-screen line */}
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex flex-col items-center gap-3 px-5 text-ova-900 sm:bottom-8" style={{ opacity: `calc(1 - ${ramp(0, 0.15)})` }}>
          <h1 className="font-serif text-center text-[2.25rem] leading-none sm:text-5xl">Your cycle, <em className="italic">understood.</em></h1>
          <p className="max-w-md text-center text-[15px] font-medium leading-snug sm:text-base">A period tracker and online gynaecologist, made for women in India.</p>
          {phase ? (
            <span className="mt-1 flex items-center gap-2 !rounded-full bg-white/75 px-4 py-2 text-sm font-semibold backdrop-blur">
              <span className="size-2.5 !rounded-full" style={{ background: TINTS[PHASE_TINT[phase]][2] }} />
              You are in your {PHASE_INFO[phase].label.toLowerCase()}{me?.day ? ` · day ${me.day}` : ""}
            </span>
          ) : (
            <span className="pointer-events-auto mt-1 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link href="/login" className="!rounded-full bg-ova-900 px-6 py-3 text-sm font-semibold text-white">Start free</Link>
              <a href="#try" className="flex items-center gap-1.5 py-3 text-sm font-semibold underline underline-offset-4">Try it without signing up <ArrowDown className="size-4" /></a>
            </span>
          )}
          {phase && <Link href="/dashboard" className="pointer-events-auto !rounded-full bg-ova-900 px-6 py-3 text-sm font-semibold text-white">Open my dashboard</Link>}
        </div>

        {/* settled caption */}
        <div className="absolute bottom-6 left-5 z-30 max-w-[10.5rem] text-ova-900 sm:bottom-8 sm:left-8 sm:max-w-xs" style={{ opacity: ramp(0.65, 0.9), pointerEvents: "none" }}>
          <p className="text-sm font-medium leading-relaxed sm:text-base">Tracking, doctors and care for every stage, in one place.</p>
          <Link href={me ? "/dashboard" : "/login"} className="pointer-events-auto mt-2 inline-flex py-2 items-center gap-2 text-sm font-semibold underline underline-offset-4">{me ? "Open my dashboard" : "Start free"} <ArrowRight className="size-4" /></Link>
        </div>
      </div>
    </section>
  );
}

/** "Try it": tap the first day of your last period and see the prediction, before signing up. Nothing is saved. */
export function TryIt() {
  const [today, setToday] = useState<string | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const [ym, setYm] = useState({ y: 2026, m: 0 });
  useEffect(() => {
    const t = todayISO();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(t);
    setYm({ y: Number(t.slice(0, 4)), m: Number(t.slice(5, 7)) - 1 });
  }, []);
  const out = useRef<HTMLDivElement>(null);
  // On a phone the estimate lands below the calendar, so bring it into view.
  const pick = (d: string) => {
    setStart(d);
    requestAnimationFrame(() => { const el = out.current; if (el && el.getBoundingClientRect().top > window.innerHeight * 0.6) el.scrollIntoView({ behavior: "smooth", block: "start" }); });
  };
  if (!today) return <div className="h-[420px]" />;
  const min = addDays(today, -60);
  const stats = start ? computeStats([{ start_date: start, end_date: addDays(start, 4) }], { avg_cycle_length: 28, avg_period_length: 5, last_period_start: null }, today) : null;
  const state = (d: string): DayState => ({
    disabled: d > today || d < min, today: d === today, selected: d === start,
    tone: start && d >= start && d <= addDays(start, 4) && d <= today ? "period" : stats?.nextPeriod && d >= stats.nextPeriod && d <= addDays(stats.nextPeriod, 4) ? "predicted" : undefined,
  });
  const phase = stats?.phase ? PHASE_INFO[stats.phase] : null;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <div className="bg-white p-5 px-card sm:p-6">
        <MonthNav ym={ym} setYm={setYm} months={3} latest={today} />
        <div className="mt-3"><MonthGrid year={ym.y} month={ym.m} state={state} onPick={pick} /></div>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ova-900/60">
          <span className="flex items-center gap-1.5"><span className="size-2.5 !rounded-full bg-blush-500" /> Period days</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 !rounded-full border-2 border-ova-500" /> Today</span>
        </p>
      </div>
      <div ref={out} aria-live="polite" className="scroll-mt-24 lg:min-h-[300px]">
        {!stats ? (
          <p className="font-serif text-lg leading-snug text-ova-900/60 sm:text-3xl sm:leading-tight">Tap the first day of your last period. <em className="italic">We&apos;ll do the rest.</em></p>
        ) : (
          <div key={start} className="anim-rise space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blush-700">Your estimate</p>
            <p className="font-serif text-3xl leading-[1.08] text-ova-900 sm:text-4xl">
              Next period around <em className="italic text-blush-500">{stats.nextPeriod ? fmtDate(stats.nextPeriod, { day: "numeric", month: "long" }) : "—"}</em>
            </p>
            {phase && stats.cycleDay && (
              <div className="space-y-2 text-lg leading-relaxed text-slate-700">
                <p>Today is <b className="text-ova-900">day {stats.cycleDay}</b> of your cycle: the <b style={{ color: phase.color }}>{phase.label.toLowerCase()}</b>.</p>
              </div>
            )}
            <p className="text-sm text-slate-600">An estimate from a 28-day average. Not medical advice or contraception.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/login" className="inline-flex items-center gap-2 !rounded-full bg-ova-600 px-5 py-3 font-semibold text-white px-btn hover:bg-ova-700">Start free and track yours <ArrowRight className="size-4" /></Link>
              <button type="button" onClick={() => setStart(null)} className="cursor-pointer py-3 text-sm font-semibold text-ova-900/70 underline underline-offset-4 hover:text-ova-900">Pick another date</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** A ring of text that turns slowly, with a small orb in the middle. */
export function SpinBadge({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cx("relative size-40", className)} aria-hidden>
      <svg viewBox="0 0 200 200" className="spin-slow size-full">
        <defs><path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
        <text className="fill-current text-[15px] font-medium uppercase tracking-[0.32em]"><textPath href="#ring">{text}</textPath></text>
      </svg>
      <div className="orb absolute inset-[34%]" style={{ "--o1": "#fff0c9", "--o2": "#ff9dbd", "--o3": "#c0447c" } as CSSProperties} />
    </div>
  );
}

const RINGS = [
  { r: 184, size: 30, text: "PCOS · PCOD CARE · ".repeat(3), fill: "#fbf4ef", dur: 70, tint: 1, name: "PCOS / PCOD care", short: "PCOS / PCOD",
    body: "Doctor-led plans with Indian diet and home workouts." },
  { r: 128, size: 24, text: "PREGNANCY PLANNING · ".repeat(3), fill: "#f1e3e6", dur: 55, tint: 2, name: "Pregnancy planning", short: "Pregnancy",
    body: "Fertile window, ovulation test log and a checklist." },
  { r: 80, size: 18, text: "MENOPAUSE CARE · ".repeat(3), fill: "#fbf4ef", dur: 42, tint: 3, name: "Menopause care", short: "Menopause",
    body: "Hot flushes, sleep and mood, in one score for your doctor." },
];

/**
 * Rings of text turning around an orb: one ring for each kind of care that is on its way.
 * Pick one (a ring, or its button underneath) and the orb grows to show what it is about; tap outside and it settles back.
 * So nobody has to guess that it is clickable, the first one opens by itself when the rings scroll into view.
 */
export function CareRings({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(0); // keeps the last topic on screen while the orb shrinks back
  const touched = useRef(false);
  const show = (i: number | null) => { touched.current = true; if (i !== null) setShown(i); setOpen(i); };
  // Once open, the outer ring is the only one left in view and carries the open topic, so tapping it changes nothing.
  const pickRing = (i: number) => { if (open !== null && i === 0) return; show(i); };
  // Zoom with the scroll: small as it enters, largest when centred, small again as it leaves.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const t = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height))); // 0 entering → 1 gone
      const centred = 1 - Math.abs(2 * t - 1);
      el.style.setProperty("--z", (0.62 + 0.58 * centred).toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  // First time the rings are properly on screen, open the first topic to show how it works.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timer = window.setTimeout(() => { if (!touched.current) { setShown(0); setOpen(0); } }, 700);
    }, { threshold: 0.7 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, []);
  // Open: a tap anywhere that is not a ring, the orb or a button (or Escape) puts the rings back.
  useEffect(() => {
    if (open === null) return;
    const down = (e: PointerEvent) => { if (!(e.target as Element).closest?.("[data-ring-part]")) show(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") show(null); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  const topic = RINGS[shown];
  const isOpen = open !== null;
  return (
    <div className={className}>
      <div ref={ref} className="@container relative aspect-square" style={{ "--z": 1 } as CSSProperties}>
        <div className="size-full will-change-transform" style={{ transform: "scale(var(--z))", transition: "transform 150ms linear" }}>
          <div className="size-full" style={{ rotate: `${turn * 140}deg`, transition: "rotate 1600ms cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
            <svg viewBox="0 0 440 440" className="size-full overflow-visible">
              {RINGS.map((g, i) => {
                const d = `M220,220 m-${g.r},0 a${g.r},${g.r} 0 1,1 ${g.r * 2},0 a${g.r},${g.r} 0 1,1 -${g.r * 2},0`;
                const lit = isOpen && (i === 0 || open === i);
                const label = isOpen && i === 0 ? RINGS[shown].text : g.text; // the ring around the open orb names what is open
                return (
                  <g key={g.r} data-ring-part aria-hidden onClick={() => pickRing(i)}
                    className={isOpen ? "" : "cursor-pointer [&:hover_text]:fill-ova-900/80"}>
                    <circle cx="220" cy="220" r={g.r + g.size * 0.95} fill={g.fill} />
                    <g className="spin-slow" style={{ transformOrigin: "220px 220px", animationDuration: `${g.dur}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
                      <path id={`care-ring-${i}`} d={d} fill="none" />
                      <text fontSize={g.size} className={cx("font-serif transition-[fill] duration-500", lit ? "fill-blush-500" : "fill-ova-900/45")} style={{ fontWeight: 400, letterSpacing: 0 }}>
                        <textPath href={`#care-ring-${i}`} textLength={2 * Math.PI * g.r - 2} lengthAdjust="spacing">{label}</textPath>
                      </text>
                    </g>
                  </g>
                );
              })}
              <circle cx="220" cy="220" r="56" fill="#f1e3e6" />
            </svg>
          </div>
          {/* the orb: small at rest, grown over the inner rings when a topic is open */}
          <div data-ring-part className="absolute transition-[inset] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]" style={{ inset: isOpen ? "15%" : "39.5%" }}>
            <LiveOrb className="size-full" base={isOpen ? topic.tint : 0} fixed={isOpen} onTap={() => { if (!isOpen) setTurn((v) => v + 1); }}
              label={isOpen ? topic.name : "Turn the rings"} />
            <div aria-live="polite" className={cx("pointer-events-none absolute inset-[7%] flex flex-col items-center justify-center !rounded-full bg-[#fdf8f4]/90 px-[9%] text-center text-ova-900 shadow-[0_0_40px_rgb(255_255_255/0.6)] transition-opacity",
              isOpen ? "opacity-100 delay-300 duration-500" : "opacity-0 duration-150")}>
              {isOpen && (
                <div key={shown} className="anim-rise flex flex-col items-center">
                  <span className="font-serif text-[3.4cqw] text-blush-500">0{shown + 1} <span className="text-ova-900/35">/ 0{RINGS.length}</span></span>
                  <h3 className="mt-[1cqw] font-serif text-[6.6cqw] leading-[1.05]">{topic.name}</h3>
                  <p className="mt-[2cqw] text-[3.4cqw] leading-snug text-ova-900/75">{topic.body}</p>
                  <a href="#waitlist" onClick={() => show(null)} className="pointer-events-auto mt-[3cqw] inline-flex items-center gap-1.5 !rounded-full bg-ova-900 px-[3.4cqw] py-[1.8cqw] text-[2.9cqw] font-semibold text-white hover:bg-ova-700">
                    Get early access <ArrowRight className="size-[3cqw]" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* plain buttons for the same three topics: the obvious way in, and the keyboard way */}
      <div data-ring-part className="relative mt-[13%] flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
        {RINGS.map((g, i) => (
          <button key={g.short} type="button" aria-pressed={open === i} onClick={() => show(open === i ? null : i)}
            className={cx("flex cursor-pointer items-center gap-1.5 !rounded-full border px-2.5 py-2 text-xs whitespace-nowrap font-semibold sm:gap-2 transition-colors sm:px-4 sm:py-2.5 sm:text-sm",
              open === i ? "border-ova-900 bg-ova-900 text-white" : "border-ova-900/20 bg-white/70 text-ova-900 hover:border-ova-900/50")}>
            <span className="size-2.5 !rounded-full" style={{ background: TINTS[g.tint][1] }} />{g.short}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Opening card: a plain cream screen with one arch and the logo, then the arch grows to fill the screen
 * and the page appears behind it. Plays once per browser session; all timing is in globals.css (.pre-*).
 */
export function Preloader() {
  const [gone, setGone] = useState(false);
  useEffect(() => { try { sessionStorage.setItem("ova-intro", "1"); } catch {} }, []);
  if (gone) return null;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("ova-intro"))document.documentElement.dataset.introSeen="1"}catch(e){}` }} />
      <div className="pre grain fixed inset-0 z-[60] grid place-items-center !rounded-none bg-[#f6efe9]" aria-hidden
        onAnimationEnd={(e) => { if (e.animationName === "pre-out") setGone(true); }}>
        <div className="flex flex-col items-center gap-6">
          <div className="pre-arch arch h-36 w-24 bg-[linear-gradient(180deg,#ffb3cc,#f47fa9)]" />
          <div className="pre-logo"><Logo href={null} /></div>
        </div>
      </div>
    </>
  );
}
