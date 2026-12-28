import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, BadgeCheck, Lock, MessageSquare, Mic, PhoneOff, Plus, Video } from "lucide-react";
import { Logo } from "@/components/Logo";
import { CareRings, ChapterNav, FooterLinks, OrbIntro, Preloader, Reveal, SpinBadge, TryIt, type SiteGroup } from "@/components/landing";
import { WaitlistForm } from "@/components/Waitlist";

// Landing page. Order: intro, the promise, try the tracker, what we do beyond tracking, doctors, coming soon.
// Tracking is the way in, not the product: the page spends most of its time on what happens after the dates are in.

const orb = (o1: string, o2: string, o3: string) => ({ "--o1": o1, "--o2": o2, "--o3": o3 }) as CSSProperties;

const PHASES = [
  { n: "01", name: "Menstrual", days: "Days 1 to 5", tint: orb("#ffe3ec", "#f47fa9", "#b83268"), sky: "from-[#fbe4ec] to-[#f3bfd2]",
    text: "Hormones are at their lowest. Lower energy and cramps are common, and rest is not laziness." },
  { n: "02", name: "Follicular", days: "Days 6 to 12", tint: orb("#f3eaff", "#b68cf0", "#6a3fb0"), sky: "from-[#efe6fb] to-[#d5c0f2]",
    text: "Oestrogen climbs. Most women feel lighter, sharper and more social. Skin is usually at its clearest." },
  { n: "03", name: "Ovulation", days: "Around day 14", tint: orb("#fff6d6", "#ffc46b", "#e2783c"), sky: "from-[#fdf0d8] to-[#f8cfa6]",
    text: "An egg is released. Energy peaks, and this is the fertile window if you are trying to conceive." },
  { n: "04", name: "Luteal", days: "Days 15 to 28", tint: orb("#f6dcf0", "#c274c0", "#6b2d7a"), sky: "from-[#f1dcee] to-[#d9b0d8]",
    text: "Progesterone takes over. Bloating, breakouts, cravings and mood dips tend to show up in the last week." },
];

// What sets Ova Cure apart from a calendar that counts days.
const BEYOND = [
  ["It asks, then asks again", "Mention acne and it asks where, and when it flares. Mention pain and it asks how it has changed over the years. The same questions a gynaecologist asks to take your history."],
  ["It reads your day", "Not a generic tip. Today's mood, energy, skin and food are worked out from your phase and from what you told us bothers you."],
  ["It notices what needs a doctor", "Cycles that run too long, bleeding that is too heavy, pain that is getting worse. You are told plainly, without a diagnosis you did not ask for."],
  ["It hands your doctor the full picture", "Your cycle history, symptoms and answers become one summary. With your yes, the gynaecologist reads it before the call starts."],
];

// The kind of questions women bring to a consultation.
const QUERIES = [
  "My periods come every 40 to 45 days. Is this PCOS?",
  "The cramps are so bad that I miss college. Is that normal?",
  "I get spotting between periods. Should I worry?",
  "We have been trying for a year. What should we check first?",
];

const CARE = [
  ["Gynaecologists only", "Every doctor's registration is checked with the medical council before they see a single patient."],
  ["From your room", "Video, audio or chat. No waiting room, no travelling across the city."],
  ["A woman doctor, if you prefer", "Just ask for one when you book."],
  ["She already knows your cycle", "Your cycle summary goes to the doctor only if you say yes, so the first ten minutes aren't spent remembering dates."],
  ["Prescription, saved", "Your e-prescription stays in your health records for the next visit."],
];

const SOON = [
  ["PCOS / PCOD care", "Doctor-led 3 and 6 month plans with Indian diet and home workouts."],
  ["Pregnancy planning", "Fertile-window mode, ovulation test log and a preconception checklist."],
  ["Menopause care", "Hot flushes, sleep and mood tracking with a score to share with your doctor."],
];

const PRIVACY = [
  ["Only you", "Nobody else sees your cycle data. Not other users, not advertisers."],
  ["Your yes, every time", "A doctor sees your summary only for a consultation you booked, and only if you agree."],
  ["Leave with everything", "Download all your data or delete your account whenever you want."],
];

const FAQ = [
  ["Is Ova Cure free?", "Tracking is free. During the beta, consultations are free too. We'll always show the fee before you book once that changes."],
  ["What if I don't remember my last periods?", "Add whatever you remember, even just one. Skip the rest. When your next period starts, tap “Period started” and the predictions adjust."],
  ["How accurate are the predictions?", "They're estimates based on your own cycles. The more periods you add, the better they get. Don't use them as birth control."],
  ["Who can see my data?", "Only you. A doctor sees your cycle summary only when you book a consultation and agree to share it. You can download or delete everything at any time."],
  ["Can I talk to a woman gynaecologist?", "Yes. You can ask for a woman doctor when you book."],
];

// Everything Ova Cure does, grouped, each one a link: [label, page when signed in, where a visitor without an account goes].
const SITEMAP: SiteGroup[] = [
  ["Track", [["Period calendar", "/tracker/periods", "#try"], ["Daily log: mood, flow, symptoms", "/tracker/log", "#cycle"], ["Cycle insights", "/tracker/insights", "#cycle"], ["Today for you", "/dashboard", "#try"], ["Try it without signing up", "#try"]]],
  ["Understand", [["Health profile questions", "/profile/health", "#cycle"], ["Doctor-ready cycle report", "/tracker/report", "#cycle"], ["Health records", "/records", "#care"], ["Learn: articles", "/learn", "#faq"]]],
  ["Doctors", [["Book a consultation", "/consult", "#care"], ["My appointments", "/appointments", "#care"], ["How a consultation works", "#care"], ["For gynaecologists", "/doctor", "/login?next=%2Fdoctor"]]],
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
        <span className="absolute bottom-1 left-2 text-[10px] font-semibold text-ova-900/80">You</span>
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

const Eyebrow = ({ children, className = "text-blush-500" }: { children: ReactNode; className?: string }) => (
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
      <Preloader />
      <ChapterNav />
      <main>
        <OrbIntro />

        {/* ---------- Statement ---------- */}
        <section className="grain relative overflow-hidden bg-[linear-gradient(180deg,#f6efe9_0%,#f7d5df_55%,#f0a7c0_100%)] px-5 py-16 sm:px-8 sm:py-40">
          <Reveal className="mx-auto max-w-6xl">
            <p className="font-serif text-[clamp(2.15rem,8.4vw,8rem)] leading-[0.98] text-ova-900">
              A period tracker <span className="text-blush-500">—</span><br />
              <em className="italic">that listens the way</em><br />
              a <span className="uppercase tracking-tight">good doctor</span> <em className="italic text-blush-700">would*</em>
            </p>
            <div className="mt-7 flex flex-col gap-6 sm:mt-12 sm:flex-row sm:gap-8 sm:items-end sm:justify-between">
              <p className="max-w-md text-[15px] leading-relaxed text-ova-900/75 sm:text-base">
                *It asks about your flow, pain, skin and mood, then follows up on what you say. And when something needs a real doctor, a gynaecologist is one tap away.
              </p>
              <SpinBadge text="Track · Understand · Talk to a doctor · " className="text-ova-900 max-sm:hidden" />
            </div>
          </Reveal>
        </section>

        {/* ---------- Try it ---------- */}
        <section id="try" className="scroll-mt-16 bg-cream px-5 py-14 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <Eyebrow>Try it, no sign-up</Eyebrow>
              <h2 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.04] sm:text-7xl sm:leading-[1]">When did your last period <em className="italic text-blush-500">start?</em></h2>
            </Reveal>
            <Reveal className="mt-8 sm:mt-12"><TryIt /></Reveal>
          </div>
        </section>

        {/* ---------- Beyond tracking: what the dates make possible ---------- */}
        <section id="cycle" className="scroll-mt-16 px-5 py-14 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <Reveal className="grid gap-8 md:grid-cols-[1fr_22rem] md:items-end">
              <div>
                <Eyebrow>Beyond tracking</Eyebrow>
                <h2 className="mt-4 font-serif text-[clamp(2.25rem,9vw,7.5rem)] leading-[0.92]">
                  The dates are <br className="max-sm:hidden" />only <em className="italic text-blush-500">the start.</em>
                </h2>
              </div>
              <p className="text-[15px] leading-relaxed sm:pb-3 sm:text-base text-ova-900/75">
                Any app can count 28 days. Ova Cure uses your dates the way a doctor would: to understand what your body is doing, and to know when it needs more than an app.
              </p>
            </Reveal>

            <div className="mt-8 grid gap-x-10 sm:mt-14 sm:grid-cols-2">
              {BEYOND.map(([t, d], i) => (
                <Reveal key={t} delay={(i % 2) * 100} className="grid grid-cols-[2.5rem_1fr] border-t border-ova-900/15 py-5 sm:py-7">
                  <span className="font-serif text-lg text-blush-500">0{i + 1}</span>
                  <div>
                    <h3 className="font-serif text-2xl leading-tight sm:text-4xl">{t}</h3>
                    <p className="mt-1.5 max-w-md text-sm leading-relaxed sm:mt-2.5 sm:text-[15px] text-ova-900/75">{d}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* the four phases, kept small: they explain the colours used across the site */}
            <Reveal className="mt-12 flex flex-wrap sm:mt-20 items-end justify-between gap-4">
              <h3 className="font-serif text-2xl sm:text-4xl">It all hangs on <em className="italic text-blush-500">four phases</em></h3>
              <p className="max-w-sm text-sm leading-relaxed text-ova-900/60">Mood, energy, skin and appetite follow your hormones through the month. Each phase has its own colour here.</p>
            </Reveal>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:mt-8 sm:gap-y-8 lg:grid-cols-4 lg:gap-x-6">
              {PHASES.map((p, i) => (
                <Reveal key={p.n} delay={i * 90}>
                  <div className={`arch grain relative grid aspect-[4/3] place-items-center overflow-hidden bg-gradient-to-b ${p.sky}`}>
                    <div className="orb orb-breathe aspect-square w-[34%]" style={{ ...p.tint, animationDelay: `${i * -1.7}s` }} />
                  </div>
                  <h4 className="mt-3 font-serif text-xl sm:mt-4 sm:text-2xl"><em className="italic">{p.name}</em></h4>
                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ova-900/50">{p.days}</p>
                  <p className="mt-1.5 text-[13px] leading-snug text-ova-900/70 sm:mt-2 sm:text-sm sm:leading-relaxed">{p.text}</p>
                </Reveal>
              ))}
            </div>
            <p className="mt-8 text-sm text-ova-900/50">Day ranges are for a 28-day cycle. Yours are worked out from your own periods.</p>
          </div>
        </section>

        {/* ---------- Doctors: the questions women bring, an example consultation, why us ---------- */}
        <section id="care" className="grain relative scroll-mt-16 overflow-hidden bg-[linear-gradient(180deg,#2a1640_0%,#3d1d57_60%,#5a2a6c_100%)] px-5 py-14 text-white sm:px-8 sm:py-32">
          <div className="orb pointer-events-none absolute -right-[22vmin] -top-[10vmin] size-[60vmin] opacity-25 blur-sm" style={orb("#fff0c9", "#ff9dbd", "#c0447c")} />
          <div className="relative mx-auto max-w-6xl">
            <Reveal>
              <Eyebrow className="text-blush-300">Doctors</Eyebrow>
              <h2 className="mt-4 max-w-4xl font-serif text-[clamp(2.1rem,8.5vw,6rem)] leading-[0.98]">Talk to a gynaecologist, <em className="italic text-blush-300">without the waiting room.</em></h2>
            </Reveal>

            {/* questions */}
            <Reveal className="mt-9 sm:mt-14"><p className="text-xs font-semibold sm:text-sm uppercase tracking-[0.18em] text-white/55">Questions women bring to us</p></Reveal>
            <div className="mt-4 grid gap-2.5 sm:mt-6 sm:grid-cols-2 sm:gap-3">
              {QUERIES.map((q, i) => (
                <Reveal key={q} delay={i * 80}>
                  <p className="h-full !rounded-[1.4rem] !rounded-bl-md bg-white/10 px-4 py-3 font-serif text-lg leading-snug sm:px-5 sm:py-3.5 ring-1 ring-white/15 sm:text-2xl">“{q}”</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-6 max-w-2xl text-[15px] leading-relaxed text-white/70">
              Questions like these get searched at 2 a.m. and answered by strangers. Here, a registered gynaecologist answers them, in private, with your cycle history in front of her.
            </Reveal>

            <div className="mt-10 grid grid-cols-1 items-start gap-8 sm:mt-14 sm:gap-10 lg:grid-cols-[1fr_24rem] lg:gap-12">
              {/* the call */}
              <Reveal>
                <CallMock />
                <p className="mt-4 font-serif text-2xl sm:text-3xl">Face to face, <em className="italic text-blush-300">from your room.</em></p>
                <p className="mt-1.5 max-w-lg text-[15px] leading-relaxed text-white/70">Video, audio or chat: you choose. The call happens here on Ova Cure, with nothing to install.</p>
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

            {/* why us */}
            <Reveal className="mt-12 sm:mt-20"><h3 className="font-serif text-3xl sm:text-5xl">Why women <em className="italic text-blush-300">choose us</em></h3></Reveal>
            <div className="mt-5 grid grid-cols-2 gap-x-5 sm:mt-8 sm:gap-x-10 lg:grid-cols-3">
              {CARE.map(([t, d], i) => (
                <Reveal key={t} delay={(i % 3) * 70} className="border-t border-white/15 py-4 sm:py-6">
                  <span className="font-serif text-lg text-blush-300">0{i + 1}</span>
                  <h4 className="mt-1 font-serif text-xl leading-tight sm:text-[1.7rem]">{t}</h4>
                  <p className="mt-1.5 text-[13px] leading-snug text-white/70 sm:mt-2 sm:text-[15px] sm:leading-relaxed">{d}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-10 flex flex-wrap items-center gap-6">
              <PillLink href="/login?next=/consult">Book a consultation</PillLink>
              <Link href="/login?next=/doctor" className="text-sm font-medium text-white/70 underline underline-offset-4 hover:text-white">Are you a gynaecologist? Join us</Link>
            </Reveal>
          </div>
        </section>

        {/* ---------- Coming soon + early access ---------- */}
        <section id="early-access" className="grain relative scroll-mt-16 overflow-x-clip px-5 py-14 sm:px-8 sm:py-32">
          <div className="relative mx-auto max-w-6xl">
            <Reveal className="text-center">
              <Eyebrow>Coming soon</Eyebrow>
              <h2 className="mt-4 font-serif text-4xl leading-[1.04] sm:text-7xl sm:leading-[1]">More care, <em className="italic text-blush-500">on its way.</em></h2>
            </Reveal>
            <Reveal className="mt-8 sm:mt-12"><CareRings className="mx-auto w-full max-w-[38rem]" /></Reveal>
            <div className="mt-10 grid gap-10 sm:mt-16 sm:gap-14 lg:grid-cols-2">
              <Reveal className="max-sm:hidden">
                {SOON.map(([t, d], i) => (
                  <div key={t} className="grid grid-cols-[3rem_1fr] border-t border-ova-900/15 py-5 last:border-b">
                    <span className="font-serif text-lg text-blush-500">0{i + 1}</span>
                    <div>
                      <h3 className="font-serif text-2xl sm:text-3xl">{t}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-ova-900/70">{d}</p>
                    </div>
                  </div>
                ))}
              </Reveal>
              <Reveal delay={120}>
                <div id="waitlist" className="bg-white p-6 px-card sm:p-8 scroll-mt-24">
                  <h3 className="font-serif text-3xl">Get early access</h3>
                  <p className="mb-6 mt-2 text-[15px] text-slate-600">Tell us what you need. We&apos;ll write to you when it opens.</p>
                  <WaitlistForm source="landing" />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------- Privacy ---------- */}
        <section id="privacy" className="scroll-mt-16 bg-cream px-5 py-14 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <Eyebrow>Privacy</Eyebrow>
              <h2 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.04] sm:text-6xl sm:leading-[1]">Your body, <em className="italic text-blush-500">your data.</em></h2>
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
        <section id="faq" className="scroll-mt-16 px-5 py-14 sm:px-8 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr]">
            <Reveal><h2 className="font-serif text-4xl leading-[1.04] sm:text-6xl sm:leading-[1]">Good <em className="italic text-blush-500">to know</em></h2></Reveal>
            <Reveal>
              {FAQ.map(([q, a]) => (
                <details key={q} className="group border-t border-ova-900/15 last:border-b">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-serif text-xl sm:py-5 sm:text-2xl [&::-webkit-details-marker]:hidden">
                    {q}<Plus className="size-5 shrink-0 text-blush-500 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-ova-900/70">{a}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="grain relative overflow-hidden bg-[linear-gradient(180deg,#f6efe9_0%,#f3c3d4_100%)] px-5 pt-14 sm:px-8 sm:pt-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-serif text-3xl sm:text-5xl">Start with <em className="italic">one date.</em></p>
          <PillLink href="/login" dark>Start free</PillLink>
        </div>

        {/* everything in one place, each line a link */}
        <FooterLinks groups={SITEMAP} />
        <p aria-hidden className="font-brand mt-6 select-none whitespace-nowrap pb-[0.12em] text-center text-[clamp(4.5rem,21vw,20rem)] leading-none text-ova-600/90">Ova<span className="align-[-0.3em] text-[0.3em] text-blush-500">Cure.</span></p>
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 border-t border-ova-900/15 py-6 text-sm text-ova-900/70">
          <Logo size="sm" />
          <p>© 2026 Ova Cure</p>
        </div>
      </footer>
    </div>
  );
}
