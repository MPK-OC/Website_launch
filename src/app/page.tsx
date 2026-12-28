import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, BadgeCheck, Lock, MessageSquare, Mic, PhoneOff, Plus, Video } from "lucide-react";
import { Logo } from "@/components/Logo";
import { FAQ_GROUPS } from "@/lib/faq";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { CareRings, ChapterNav, FooterLinks, OrbIntro, Preloader, Reveal, TryIt, type SiteGroup } from "@/components/landing";
import { WaitlistForm } from "@/components/Waitlist";

// Landing page. Order: intro, the promise, try the tracker, what we do beyond tracking, doctors, coming soon.
// Tracking is the way in, not the product: the page spends most of its time on what happens after the dates are in.

const orb = (o1: string, o2: string, o3: string) => ({ "--o1": o1, "--o2": o2, "--o3": o3 }) as CSSProperties;

// Figures for the numbers strip. Only facts about the product; no user counts or ratings until there are real ones.
// Light, mid and deep shade for each pixel orb in the numbers strip.
const PIXEL_TONES = {
  rose: ["#ffd9e6", "#f58fb3", "#d9588a"],
  violet: ["#e9dcff", "#b99af2", "#8a63d6"],
  gold: ["#ffedc4", "#fbc77f", "#ee9a52"],
};
const NUMBERS: [string, string, keyof typeof PIXEL_TONES][] = [
  ["1 date", "is all it takes to start tracking.", "rose"],
  ["100%", "registered gynaecologists, verified before they see you.", "violet"],
  ["₹0", "for tracking, and for consultations during the beta.", "gold"],
];

// What sets Ova Cure apart from a calendar that counts days.
const BEYOND = [
  ["It asks, then asks again", "Mention acne and it asks where and when it flares: the questions a gynaecologist asks to take your history."],
  ["It reads your day", "Today's mood, energy, skin and food, worked out from your phase and what bothers you."],
  ["It notices what needs a doctor", "Cycles that run long, heavy bleeding, pain that is getting worse. You are told plainly."],
  ["It hands your doctor the full picture", "Your history and symptoms become one summary, shared only with your yes."],
];

// The kind of questions women bring to a consultation.
const QUERIES = [
  "My periods come every 40 to 45 days. Is this PCOS?",
  "The cramps are so bad that I miss college. Is that normal?",
  "We have been trying for a year. What should we check first?",
];

const CARE = ["Gynaecologists only, registration verified", "Video, audio or chat, from your room", "A woman doctor, if you prefer", "She already knows your cycle", "Prescription saved to your records"];

const PRIVACY = [
  ["Only you", "Nobody else sees your cycle data. Not other users, not advertisers."],
  ["Your yes, every time", "A doctor sees your summary only for a consultation you booked, and only if you agree."],
  ["Leave with everything", "Download all your data or delete your account whenever you want."],
];

// The follow-up questions in the statement section's example check-in: [question, options, the one picked]
const ASKS: [string, string[], string][] = [
  ["Where does it flare?", ["Jawline", "Cheeks", "Forehead"], "Jawline"],
  ["When in your cycle?", ["Before my period", "During it", "All month"], "Before my period"],
];

const PILLARS = [
  ["Track", "Add one date and get your next period, your phase today and what to expect.", "#try"],
  ["Understand", "It follows up on your answers and tells you plainly when something needs attention.", "#cycle"],
  ["Talk to a doctor", "A registered gynaecologist by video, audio or chat, with your history in front of her.", "#care"],
];

// Situations Ova Cure is built for, shown beside the questions: [who, orb colour, what was happening, what the product did].
// Written as typical situations, not as quotes from named people. Swap in real testers' stories (with their consent) when they are collected.
const TINT = { rose: orb("#ffe3ec", "#f47fa9", "#b83268"), violet: orb("#f3eaff", "#b68cf0", "#6a3fb0"), gold: orb("#fff6d6", "#ffc46b", "#e2783c"), plum: orb("#f6dcf0", "#c274c0", "#6b2d7a") };
const STORIES: [string, keyof typeof TINT, string, string][] = [
  ["College student, 19, Pune", "violet", "Periods every 40 to 45 days, blamed on exam stress.", "Three logged cycles showed the pattern. She saw a gynaecologist."],
  ["Software engineer, 27, Bengaluru", "rose", "Cramps bad enough to take leave every month.", "Her log showed it getting worse. She was told to see a doctor."],
  ["Planning a baby, 30, Jaipur", "gold", "Trying for months without knowing her fertile days.", "Cycle insights showed her estimated fertile window."],
  ["Teacher, 46, Kochi", "plum", "Periods changing, poor sleep, was it normal?", "She took one clear report to her doctor."],
];

const STEPS = [
  ["Book", "Pick a slot and choose video, audio or chat."],
  ["Share your summary", "Only if you want to. The doctor reads your cycle history before the call."],
  ["Talk", "The call happens here on Ova Cure. Your prescription is saved to your records."],
];

// Machine-readable description of the site and its questions, for search engines and AI assistants. Mirrors the visible text.
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, description: SITE_DESCRIPTION, areaServed: "IN" },
    { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: SITE_NAME, url: SITE_URL, inLanguage: "en-IN", publisher: { "@id": `${SITE_URL}/#org` } },
    { "@type": "WebApplication", name: SITE_NAME, url: SITE_URL, applicationCategory: "HealthApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "INR" } },
    { "@type": "FAQPage", mainEntity: FAQ_GROUPS.flatMap(([, items]) => items).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
};

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Everything Ova Cure does, grouped, each one a link: [label, page when signed in, where a visitor without an account goes].
const SITEMAP: SiteGroup[] = [
  ["Track", [["Period calendar", "/tracker/periods", "#try"], ["Daily log: mood, flow, symptoms", "/tracker/log", "#cycle"], ["Cycle insights", "/tracker/insights", "#cycle"], ["Today for you", "/dashboard", "#try"], ["Try it without signing up", "#try"]]],
  ["Understand", [["Health profile questions", "/profile/health", "#cycle"], ["Doctor-ready cycle report", "/tracker/report", "#cycle"], ["Health records", "/records", "#care"], ["Learn: articles", "/learn", "#faq"]]],
  ["Doctors", [["Book a consultation", "/consult", "#care"], ["My appointments", "/appointments", "#care"], ["How a consultation works", "#how-it-works"], ["For gynaecologists", "/doctor", "/login?next=%2Fdoctor"]]],
  ["Coming soon", [["PCOS / PCOD care", "/pcod", "#early-access"], ["Pregnancy planning", "/pregnancy", "#early-access"], ["Menopause care", "/menopause", "#early-access"], ["Get early access", "#waitlist"]]],
  ["Ova Cure", [["My dashboard", "/dashboard", "/login", "Sign in"], ["Beyond tracking", "#cycle"], ["Privacy", "#privacy"], ["Good to know", "#faq"], ["Back to top", "#intro"]]],
];

/** A video consultation as it looks on screen: drawn, not a photo, so no real doctor or patient is shown. */
function CallMock() {
  const person = (skin: string, hair: string, coat: string) => (
    <svg viewBox="0 0 200 200" className="absolute inset-x-0 bottom-0 mx-auto h-[86%] w-auto" aria-hidden>
      <path d="M22 200c0-46 34-70 78-70s78 24 78 70z" fill={coat} />
      <path d="M84 128h32l-4 26h-24z" fill={skin} />
      <ellipse cx="100" cy="84" rx="40" ry="46" fill={hair} />
      <ellipse cx="100" cy="92" rx="30" ry="36" fill={skin} />
      <path d="M68 86c2-26 20-38 34-38s30 10 32 36c-12-4-22-12-28-22-8 12-22 20-38 24z" fill={hair} />
    </svg>
  );
  return (
    <div className="relative aspect-[4/3] overflow-hidden !rounded-[1.75rem] bg-[linear-gradient(160deg,#f6d9e4_0%,#e7b7d0_45%,#b987c4_100%)] shadow-[0_40px_80px_-20px_rgb(20_8_36/0.7)] sm:aspect-[16/11]">
      {/* her room: a window and a plant, out of focus */}
      <div className="absolute left-[8%] top-[10%] h-[46%] w-[26%] !rounded-xl bg-white/45 blur-[2px]" />
      <div className="absolute bottom-0 right-[9%] h-[38%] w-[9%] !rounded-t-full bg-[#7fae95]/60 blur-[2px]" />
      {/* the doctor */}
      {person("#e9b99c", "#3b2140", "#ffffff")}
      <svg viewBox="0 0 200 200" className="absolute inset-x-0 bottom-0 mx-auto h-[86%] w-auto" aria-hidden>
        <path d="M78 140c-6 22 4 40 22 40s28-18 22-40" fill="none" stroke="#5a2a6c" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="100" cy="182" r="7" fill="#5a2a6c" />
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(42_22_64/0.55)_100%)]" />
      {/* call chrome */}
      <span className="absolute left-4 top-4 flex items-center gap-2 !rounded-full bg-ova-900/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur"><span className="size-2 !rounded-full bg-rose-400" /> 12:40</span>
      <div className="absolute right-4 top-4 h-[30%] w-[24%] overflow-hidden !rounded-2xl bg-[linear-gradient(160deg,#fbe9d2,#f3c7a6)] ring-2 ring-white/80">
        {person("#d9a07e", "#2a1640", "#e85d90")}
        <span className="absolute bottom-1 left-2 text-xs font-semibold text-ova-900/80">You</span>
      </div>
      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
        <div className="min-w-0 text-white">
          <p className="truncate font-semibold leading-tight">Your gynaecologist</p>
          <p className="flex items-center gap-1 text-xs text-white/80"><BadgeCheck className="size-3.5" /> Registration verified</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {[Mic, Video, MessageSquare].map((I, i) => <span key={i} className="grid size-8 place-items-center !rounded-full bg-white/90 text-ova-900 sm:size-10"><I className="size-4" /></span>)}
          <span className="grid size-8 place-items-center !rounded-full bg-rose-500 text-white sm:size-10"><PhoneOff className="size-4" /></span>
        </div>
      </div>
    </div>
  );
}

/**
 * The brand orb as a small mosaic: a 13 by 13 grid of soft squares, lit from the top left,
 * with the edge broken up into scattered squares so it fades out instead of ending in a hard line.
 */
function PixelOrb({ tones, className = "" }: { tones: string[]; className?: string }) {
  const N = 13, c = (N - 1) / 2, cells: [number, number, string, number][] = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - c, y - c) / c; // 0 centre, 1 edge
    const scatter = ((x * 7 + y * 13 + x * y) % 5) / 5; // fixed pattern, so server and browser draw the same
    if (d > 1.02 || (d > 0.78 && scatter < (d - 0.78) * 4)) continue;
    const light = Math.hypot(x - c * 0.6, y - c * 0.6) / c; // distance from the highlight
    const tone = light < 0.42 ? 0 : light < 0.95 || scatter > 0.7 ? 1 : 2;
    cells.push([x, y, tones[tone], d > 0.78 ? 0.75 : 1]);
  }
  return (
    <svg aria-hidden viewBox={`0 0 ${N} ${N}`} className={className}>
      {cells.map(([x, y, fill, o]) => <rect key={`${x}-${y}`} x={x + 0.06} y={y + 0.06} width="0.88" height="0.88" rx="0.14" fill={fill} opacity={o} />)}
    </svg>
  );
}

const Eyebrow = ({ children, className = "text-blush-700" }: { children: ReactNode; className?: string }) => (
  <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${className}`}>{children}</p>
);

function PillLink({ href, children, dark }: { href: string; children: ReactNode; dark?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center">
      <span className={`whitespace-nowrap !rounded-full px-5 py-3 text-sm font-semibold ${dark ? "bg-ova-900 text-white" : "bg-white text-ova-900 shadow-[0_0_0_1px_rgb(47_26_75/0.1)]"}`}>{children}</span>
      <span className="-ml-1 grid size-11 place-items-center !rounded-full bg-blush-500 text-white transition-transform group-hover:translate-x-1"><ArrowRight className="size-4" /></span>
    </Link>
  );
}

export default function Home() {
  return (
    <div className="bg-[#f6efe9] text-ova-900">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:!rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ova-900">Skip to content</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }} />
      <Preloader />
      <ChapterNav />
      <main id="main">
        <OrbIntro />

        {/* ---------- Statement: the claim, an example of it, and the three things the product does ---------- */}
        <section className="grain relative overflow-hidden bg-[linear-gradient(180deg,#f6efe9_0%,#f7d5df_55%,#f0a7c0_100%)] px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
              <Reveal>
                <p className="font-serif text-[clamp(1.65rem,4.6vw,3.75rem)] leading-[1.06] text-ova-900">
                  A period tracker <span className="text-blush-500">—</span><br />
                  <em className="italic">that listens the way</em><br />
                  <span className="whitespace-nowrap">a <span className="uppercase tracking-tight">good doctor</span></span> <em className="italic text-blush-700">would.</em>
                </p>
                <p className="mt-7 max-w-md text-[15px] leading-relaxed text-ova-900/75 sm:mt-9 sm:text-base">
                  It asks about your flow, pain, skin and mood, then follows up on what you say. When something needs a real doctor, a gynaecologist is one tap away.
                </p>
              </Reveal>

              {/* what "listening" looks like: one answer, and the questions that follow it */}
              <Reveal delay={120} className="relative max-md:hidden">
                <div className="rotate-[1.5deg] !rounded-[1.75rem] bg-[#fdf8f4] p-6 shadow-[0_40px_80px_-30px_rgb(90_30_80/0.55)] ring-1 ring-ova-900/5">
                  <p className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.18em] text-ova-900/50">Today&apos;s check-in <span className="!rounded-full bg-blush-50 px-2.5 py-1 tracking-normal normal-case text-blush-700">Example</span></p>
                  <p className="ml-auto mt-4 w-fit !rounded-2xl !rounded-br-md bg-ova-900 px-4 py-2.5 text-[15px] text-white">Acne again this week</p>
                  {ASKS.map(([q, opts, pick]) => (
                    <div key={q} className="mt-4">
                      <p className="font-serif text-xl">{q}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {opts.map((o) => (
                          <span key={o} className={`!rounded-full border px-3.5 py-1.5 text-sm font-medium ${o === pick ? "border-ova-900 bg-ova-900 text-white" : "border-ova-900/20 text-ova-900/80"}`}>{o}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="mt-5 flex items-start gap-3 !rounded-2xl bg-blush-50 px-4 py-3">
                    <span className="orb mt-0.5 size-7 shrink-0" style={orb("#fff0c9", "#ff9dbd", "#c0447c")} />
                    <p className="text-sm leading-relaxed text-ova-900/80">Three cycles in a row. Worth showing a gynaecologist.</p>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* the three things, in order */}
            <ol className="mt-12 grid gap-x-10 border-t border-ova-900/15 sm:mt-14 sm:grid-cols-3 sm:border-t-0">
              {PILLARS.map(([t, d, href], i) => (
                <Reveal key={t} delay={i * 80}>
                  <li className="grid grid-cols-[2.25rem_1fr] border-b border-ova-900/15 py-4 sm:block sm:border-b-0 sm:border-t sm:py-6">
                    <span className="font-serif text-lg text-blush-700">0{i + 1}</span>
                    <div>
                      <h3 className="font-serif text-xl leading-tight sm:mt-1 sm:text-2xl"><a href={href} className="underline-offset-4 hover:underline"><em className="italic">{t}</em></a></h3>
                      <p className="mt-1 text-sm leading-snug text-ova-900/75 sm:mt-2 sm:text-[15px] sm:leading-relaxed">{d}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- In numbers: three quiet facts, each beside the brand orb drawn as soft pixels. Only things that are true today. ---------- */}
        <section className="bg-[#fdf8f4] px-5 py-10 sm:px-8 sm:py-16">
          <ul className="mx-auto grid max-w-6xl sm:grid-cols-3">
            {NUMBERS.map(([n, t, tone], i) => (
              <li key={n} className="border-ova-900/12 py-5 max-sm:border-t max-sm:first:border-t-0 max-sm:first:pt-0 max-sm:last:pb-0 sm:border-l sm:px-8 sm:py-1 sm:first:border-l-0 sm:first:pl-0">
                <Reveal delay={i * 80} className="flex items-center gap-5">
                  <PixelOrb tones={PIXEL_TONES[tone]} className="size-16 shrink-0 sm:size-20" />
                  <div>
                    <p className="font-serif text-4xl leading-none text-ova-900 sm:text-5xl">{n}</p>
                    <p className="mt-2 max-w-[15rem] text-sm leading-snug text-ova-900/70 sm:text-[15px] sm:leading-relaxed">{t}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Try it, and what the dates lead to ---------- */}
        <section id="try" className="scroll-mt-16 bg-cream px-5 py-14 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <Eyebrow>Try it, no sign-up</Eyebrow>
              <h2 className="mt-4 max-w-3xl font-serif text-[1.75rem] leading-[1.08] sm:text-5xl sm:leading-[1.05]">When did your last period <em className="italic text-blush-500">start?</em></h2>
            </Reveal>
            <Reveal className="mt-8 sm:mt-12"><TryIt /></Reveal>

            <div id="cycle" className="mt-12 scroll-mt-24 border-t border-ova-900/15 pt-8 sm:mt-16 sm:pt-10">
              <Reveal className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                <h3 className="font-serif text-2xl sm:text-3xl">The dates are only <em className="italic text-blush-500">the start.</em></h3>
                <p className="text-sm text-ova-900/65 sm:text-[15px]">Any app can count 28 days. Ova Cure uses your dates the way a doctor would.</p>
              </Reveal>
              <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6 lg:grid-cols-4 lg:gap-x-8">
                {BEYOND.map(([t, d], i) => (
                  <Reveal key={t} delay={i * 70}>
                    <span className="font-serif text-base text-blush-700">0{i + 1}</span>
                    <h4 className="mt-1 font-serif text-lg leading-tight sm:text-xl">{t}</h4>
                    <p className="mt-1.5 text-[13px] leading-snug text-ova-900/70 sm:text-sm sm:leading-relaxed">{d}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Doctors: the questions women bring, an example consultation, why us ---------- */}
        <section id="care" className="grain relative scroll-mt-16 overflow-hidden bg-[linear-gradient(180deg,#2a1640_0%,#3d1d57_60%,#5a2a6c_100%)] px-5 py-14 text-white sm:px-8 sm:py-24">
          <div className="orb pointer-events-none absolute -right-[22vmin] -top-[10vmin] size-[60vmin] opacity-25 blur-sm" style={orb("#fff0c9", "#ff9dbd", "#c0447c")} />
          <div className="relative mx-auto max-w-6xl">
            <Reveal>
              <Eyebrow className="text-blush-300">Doctors</Eyebrow>
              <h2 className="mt-4 max-w-4xl font-serif text-[clamp(1.75rem,4.8vw,3.75rem)] leading-[1.05]">Talk to a gynaecologist, <em className="italic text-blush-300">without the waiting room.</em></h2>
            </Reveal>

            {/* questions */}
            <Reveal className="mt-9 sm:mt-14"><p className="text-xs font-semibold sm:text-sm uppercase tracking-[0.18em] text-white/55">Questions women bring to us</p></Reveal>
            <div className="mt-4 grid gap-2.5 sm:mt-6 sm:grid-cols-3 sm:gap-3">
              {QUERIES.map((q, i) => (
                <Reveal key={q} delay={i * 80}>
                  <p className="h-full !rounded-[1.4rem] !rounded-bl-md bg-white/10 px-4 py-3 font-serif text-base leading-snug sm:px-5 sm:py-3.5 ring-1 ring-white/15 sm:text-xl">“{q}”</p>
                </Reveal>
              ))}
            </div>
            <div className="mt-10 grid grid-cols-1 items-start gap-8 sm:mt-14 sm:gap-10 lg:grid-cols-[1fr_24rem] lg:gap-12">
              {/* the call */}
              <Reveal>
                <CallMock />
                <p className="mt-4 font-serif text-2xl sm:text-3xl">Face to face, <em className="italic text-blush-300">from your room.</em></p>
                <p className="mt-1.5 max-w-lg text-[15px] leading-relaxed text-white/70">Video, audio or chat. Nothing to install.</p>
              </Reveal>

              {/* example consultation */}
              <Reveal delay={120}>
                <div className="overflow-hidden !rounded-[1.75rem] bg-[#fdf8f4] text-ova-900 shadow-[0_40px_80px_-20px_rgb(20_8_36/0.7)]">
                  <div className="flex items-center gap-3 border-b border-ova-900/10 px-5 py-4">
                    <span className="orb size-11 shrink-0" style={orb("#fff0c9", "#ff9dbd", "#c0447c")} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold leading-tight">Your gynaecologist</p>
                      <p className="flex items-center gap-1 text-xs text-ova-900/60"><BadgeCheck className="size-3.5 text-emerald-600" /> Registration verified</p>
                    </div>
                    <span className="!rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">Online</span>
                  </div>
                  <div className="space-y-3 px-5 py-5 text-[15px] leading-relaxed">
                    <p className="ml-auto w-fit max-w-[85%] !rounded-2xl !rounded-br-md bg-ova-900 px-4 py-2.5 text-white">My periods come every 40 to 45 days. Is this PCOS?</p>
                    <div className="w-fit max-w-[92%] !rounded-2xl !rounded-bl-md bg-white px-4 py-3 shadow-[0_0_0_1px_rgb(47_26_75/0.08)]">
                      <p>I have your summary open. Your last three cycles were 41, 45 and 38 days, which is longer than the usual 24 to 38.</p>
                      <p className="mt-2">PCOS is one possible reason, but it cannot be confirmed from dates alone. Let us start with a blood test and an ultrasound.</p>
                    </div>
                    <div className="flex items-center gap-3 !rounded-2xl bg-blush-50 px-4 py-3">
                      <span className="grid size-9 shrink-0 place-items-center !rounded-full bg-white font-serif text-sm text-blush-500">Rx</span>
                      <div className="min-w-0"><p className="text-sm font-semibold leading-tight">Tests advised and prescription</p><p className="text-xs text-ova-900/60">Saved to your health records</p></div>
                    </div>
                  </div>
                  <p className="flex items-center gap-2 border-t border-ova-900/10 px-5 py-3 text-xs text-ova-900/55"><Lock className="size-3.5" /> Cycle summary shared with your consent</p>
                </div>
                <p className="mt-3 text-center text-xs text-white/45">An example of how a consultation reads. Not a real patient.</p>
              </Reveal>
            </div>

            {/* how it works */}
            <Reveal className="mt-12 sm:mt-16">
              <h3 id="how-it-works" className="scroll-mt-24 font-serif text-2xl sm:text-4xl">How a consultation <em className="italic text-blush-300">works</em></h3>
              <ol className="mt-5 grid gap-x-10 sm:mt-8 sm:grid-cols-3">
                {STEPS.map(([t, d], i) => (
                  <li key={t} className="grid grid-cols-[2.25rem_1fr] border-t border-white/15 py-4 sm:block sm:py-6">
                    <span className="font-serif text-lg text-blush-300">0{i + 1}</span>
                    <div>
                      <p className="font-serif text-xl leading-tight sm:mt-1 sm:text-2xl">{t}</p>
                      <p className="mt-1 text-sm leading-snug text-white/70 sm:mt-2 sm:text-[15px] sm:leading-relaxed">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>

            {/* why us */}
            <Reveal className="mt-12 sm:mt-16">
              <h3 className="font-serif text-2xl sm:text-4xl">Why women <em className="italic text-blush-300">choose us</em></h3>
              <ul className="mt-5 flex flex-wrap gap-2.5">
                {CARE.map((t) => (
                  <li key={t} className="flex items-center gap-2 !rounded-full bg-white/10 px-4 py-2.5 text-sm font-medium ring-1 ring-white/15"><BadgeCheck className="size-4 shrink-0 text-blush-300" />{t}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="mt-10 flex flex-wrap items-center gap-6">
              <div>
                <PillLink href="/login?next=/consult">Book a consultation</PillLink>
                <p className="mt-2.5 text-sm text-white/65">Free during the beta.</p>
              </div>
              <Link href="/login?next=/doctor" className="py-3 text-sm font-medium text-white/70 underline underline-offset-4 hover:text-white">Are you a gynaecologist? Join us</Link>
            </Reveal>
          </div>
        </section>

        {/* ---------- Coming soon + early access ---------- */}
        <section id="early-access" className="grain relative scroll-mt-16 overflow-x-clip px-5 py-14 sm:px-8 sm:py-24">
          <div className="relative mx-auto max-w-6xl">
            <Reveal className="text-center">
              <Eyebrow>Coming soon</Eyebrow>
              <h2 className="mt-4 font-serif text-[1.75rem] leading-[1.08] sm:text-5xl sm:leading-[1.05]">More care, <em className="italic text-blush-500">on its way.</em></h2>
            </Reveal>
            <Reveal className="mt-8 sm:mt-12"><CareRings className="mx-auto w-full max-w-[38rem]" /></Reveal>
            <Reveal className="mx-auto mt-8 max-w-2xl text-center sm:mt-10">
              <p className="text-sm text-ova-900/70">Also planned: exercise and diet, built around your cycle.</p>
              <ul className="mt-3 flex flex-wrap justify-center gap-2">
                {["Weight management", "Diet tracking", "Yoga sessions"].map((t) => (
                  <li key={t} className="!rounded-full border border-ova-900/15 bg-white/70 px-4 py-2 text-sm font-medium text-ova-900">{t}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="mx-auto mt-10 max-w-5xl sm:mt-14">
              <div id="waitlist" className="grid scroll-mt-24 overflow-hidden !rounded-[2rem] bg-white shadow-[0_40px_90px_-40px_rgb(60_20_80/0.45)] ring-1 ring-ova-900/5 lg:grid-cols-[0.85fr_1.15fr]">
                <div className="grain relative overflow-hidden !rounded-none bg-[linear-gradient(165deg,#2a1640_0%,#4a2466_55%,#8a3f7a_100%)] p-7 text-white sm:p-10">
                  <div className="orb pointer-events-none absolute -bottom-16 -right-12 size-56 opacity-80" style={orb("#fff0c9", "#ff9dbd", "#c0447c")} />
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blush-300">Early access</p>
                  <h3 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">Be first <em className="italic text-blush-300">in line.</em></h3>
                  <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-white/75">Tell us what you need and we&apos;ll write to you the day it opens.</p>
                  <ul className="relative mt-7 space-y-3 text-[15px] font-medium">
                    {["PCOS / PCOD care", "Pregnancy planning", "Menopause care"].map((t) => (
                      <li key={t} className="flex items-center gap-2.5"><BadgeCheck className="size-4 shrink-0 text-blush-300" />{t}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-6 sm:p-10">
                  <WaitlistForm source="landing" />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Privacy ---------- */}
        <section id="privacy" className="scroll-mt-16 bg-cream px-5 py-14 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <Eyebrow>Privacy</Eyebrow>
              <h2 className="mt-4 max-w-3xl font-serif text-[1.75rem] leading-[1.08] sm:text-5xl sm:leading-[1.05]">Your body, <em className="italic text-blush-500">your data.</em></h2>
            </Reveal>
            <div className="mt-8 grid gap-6 sm:mt-12 sm:gap-10 md:grid-cols-3">
              {PRIVACY.map(([t, d], i) => (
                <Reveal key={t} delay={i * 100} className="border-t border-ova-900/15 pt-5">
                  <h3 className="font-serif text-2xl sm:text-3xl"><em className="italic">{t}</em></h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ova-900/70">{d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-16 px-5 py-14 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-10">
            <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
              <Reveal><h2 className="font-serif text-[1.75rem] leading-[1.08] sm:text-5xl sm:leading-[1.05]">Good <em className="italic text-blush-500">to know</em></h2></Reveal>
              {/* how it helps, as frames on a strip of film: it rolls upward by itself on desktop and is swiped sideways on phones */}
              <Reveal className="mt-6 lg:mt-10">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blush-700">How it helps</p>
                <div className="film relative -mx-5 mt-3 overflow-hidden bg-ova-900 lg:mx-0 lg:h-[33rem] lg:!rounded-2xl">
                  <div className="overflow-x-auto lg:overflow-visible">
                    <div className="film-track relative flex w-max gap-3 px-4 py-7 lg:w-auto lg:flex-col lg:gap-0 lg:px-8 lg:py-0">
                      <span aria-hidden className="film-holes-x absolute inset-x-0 top-2 h-3 lg:hidden" />
                      <span aria-hidden className="film-holes-x absolute inset-x-0 bottom-2 h-3 lg:hidden" />
                      <span aria-hidden className="film-holes-y absolute inset-y-0 left-2.5 w-3 max-lg:hidden" />
                      <span aria-hidden className="film-holes-y absolute inset-y-0 right-2.5 w-3 max-lg:hidden" />
                      {[0, 1].map((copy) => (
                        <ul key={copy} aria-hidden={copy === 1 || undefined} className={`flex gap-3 lg:flex-col lg:pb-3 ${copy ? "max-lg:hidden" : ""}`}>
                          {STORIES.map(([who, tone, before, after], i) => (
                            <li key={who} className="w-[72vw] max-w-[17rem] shrink-0 !rounded-lg bg-[#fdf8f4] p-4 lg:w-auto lg:max-w-none">
                              <p className="flex items-center gap-2.5 text-sm font-semibold"><span className="orb size-6 shrink-0" style={TINT[tone]} /><span className="min-w-0 flex-1">{who}</span><span className="font-mono text-[11px] font-normal text-ova-900/40">0{i + 1}A</span></p>
                              <p className="mt-2 font-serif text-lg leading-snug">{before}</p>
                              <p className="mt-1.5 text-sm leading-relaxed text-ova-900/70">{after}</p>
                            </li>
                          ))}
                        </ul>
                      ))}
                    </div>
                  </div>
                  <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-ova-900 to-transparent max-lg:hidden" />
                  <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-ova-900 to-transparent max-lg:hidden" />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-ova-900/60">First tested with our friends and other women. These are the situations it is built for.</p>
              </Reveal>
            </div>
            <div className="space-y-10">
              {FAQ_GROUPS.map(([group, items]) => (
                <Reveal key={group}>
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blush-700">{group}</h3>
                  {items.map(([q, a]) => (
                    <details key={q} className="group border-t border-ova-900/15 last:border-b">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-serif text-xl sm:py-5 sm:text-2xl [&::-webkit-details-marker]:hidden">
                        {q}<Plus aria-hidden className="size-5 shrink-0 text-blush-500 transition-transform group-open:rotate-45" />
                      </summary>
                      <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-ova-900/70">{a}</p>
                    </details>
                  ))}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="grain relative overflow-hidden bg-[linear-gradient(180deg,#f6efe9_0%,#f3c3d4_100%)] px-5 pt-14 sm:px-8 sm:pt-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-serif text-2xl sm:text-4xl">Start with <em className="italic">one date.</em></p>
          <div>
            <PillLink href="/login" dark>Start free</PillLink>
            <p className="mt-2.5 text-sm text-ova-900/60">Free tracking. No card needed.</p>
          </div>
        </div>

        {/* everything in one place, each line a link */}
        <FooterLinks groups={SITEMAP} />
        <p aria-hidden className="font-brand mt-6 select-none whitespace-nowrap pb-[0.12em] text-center text-[clamp(3.5rem,14vw,11rem)] max-sm:text-[3.75rem] leading-none text-white drop-shadow-[0_6px_24px_rgb(90_40_110/0.28)]">ova<span className="text-ova-600">cure</span><span className="text-[#f283ab]">.</span></p>
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 border-t border-ova-900/15 py-6 text-sm text-ova-900/70">
          <Logo size="sm" />
          <p>© 2026 Ova Cure</p>
        </div>
      </footer>
    </div>
  );
}
