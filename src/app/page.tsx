import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Logo } from "@/components/Logo";
import { CareRings, ChapterNav, OrbIntro, Preloader, Reveal, SpinBadge, TryIt } from "@/components/landing";
import { WaitlistForm } from "@/components/Waitlist";

// Landing page. Focus for now: period tracking + online gynaecologist. Everything else is "coming soon".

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
        <section className="grain relative overflow-hidden bg-[linear-gradient(180deg,#f6efe9_0%,#f7d5df_55%,#f0a7c0_100%)] px-5 py-28 sm:px-8 sm:py-40">
          <Reveal className="mx-auto max-w-6xl">
            <p className="font-serif text-[clamp(2.6rem,8.4vw,8rem)] leading-[0.98] text-ova-900">
              A period tracker <span className="text-blush-500">—</span><br />
              <em className="italic">that listens the way</em><br />
              a <span className="uppercase tracking-tight">good doctor</span> <em className="italic text-blush-700">would*</em>
            </p>
            <div className="mt-12 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-md text-base leading-relaxed text-ova-900/75">
                *It asks about your flow, pain, skin and mood, then follows up on what you say. And when something needs a real doctor, a gynaecologist is one tap away.
              </p>
              <SpinBadge text="Track · Understand · Talk to a doctor · " className="text-ova-900 max-sm:mx-auto" />
            </div>
          </Reveal>
        </section>

        {/* ---------- Your cycle: four phases ---------- */}
        <section id="cycle" className="scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <Reveal className="grid gap-8 md:grid-cols-[1fr_22rem] md:items-end">
              <h2 className="font-serif text-[clamp(3rem,11vw,10rem)] uppercase leading-[0.85] text-blush-500">
                Four <span className="inline-flex -translate-y-[0.12em] items-center align-middle font-sans text-[0.11em] font-medium normal-case leading-snug tracking-normal text-ova-900">
                  <span className="font-serif text-[6em] font-extralight leading-none text-blush-500">(</span>
                  <span className="w-[11em] px-2 text-center">your body changes every week of the month</span>
                  <span className="font-serif text-[6em] font-extralight leading-none text-blush-500">)</span>
                </span><br />phases
              </h2>
              <div className="space-y-5 pb-3">
                <p className="text-base leading-relaxed text-ova-900/75">
                  Mood, energy, skin and appetite follow your hormones. Ova Cure shows you which phase you are in today and what is normal for it, so a bad day makes sense.
                </p>
                <PillLink href="/login" dark>See my phase today</PillLink>
              </div>
            </Reveal>

            <div className="mt-16 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {PHASES.map((p, i) => (
                <Reveal key={p.n} delay={i * 110} className={i % 2 ? "lg:mt-16" : ""}>
                  <div className={`arch grain relative grid aspect-[3/4] place-items-center overflow-hidden bg-gradient-to-b ${p.sky}`}>
                    <div className="orb orb-breathe aspect-square w-[46%]" style={{ ...p.tint, animationDelay: `${i * -1.7}s` }} />
                    <span className="absolute bottom-4 left-5 font-serif text-sm text-ova-900/60">{p.n}</span>
                  </div>
                  <h3 className="mt-5 font-serif text-3xl"><em className="italic">{p.name}</em></h3>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-ova-900/50">{p.days}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-ova-900/75">{p.text}</p>
                </Reveal>
              ))}
            </div>
            <p className="mt-10 text-sm text-ova-900/50">Day ranges are for a 28-day cycle. Yours are worked out from your own periods.</p>
          </div>
        </section>

        {/* ---------- Try it ---------- */}
        <section id="try" className="scroll-mt-16 bg-cream px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <Eyebrow>Try it, no sign-up</Eyebrow>
              <h2 className="mt-4 max-w-3xl font-serif text-5xl leading-[1] sm:text-7xl">When did your last period <em className="italic text-blush-500">start?</em></h2>
            </Reveal>
            <Reveal className="mt-12"><TryIt /></Reveal>
          </div>
        </section>

        {/* ---------- Care: consultation ---------- */}
        <section id="care" className="grain relative scroll-mt-16 overflow-hidden bg-[linear-gradient(180deg,#2a1640_0%,#3d1d57_60%,#5a2a6c_100%)] px-5 py-24 text-white sm:px-8 sm:py-32">
          <div className="orb pointer-events-none absolute -right-[18vmin] top-[12%] size-[56vmin] opacity-80" style={orb("#fff0c9", "#ff9dbd", "#c0447c")} />
          <div className="relative mx-auto max-w-6xl">
            <Reveal>
              <Eyebrow className="text-blush-300">Care</Eyebrow>
              <h2 className="mt-4 max-w-4xl font-serif text-5xl leading-[0.98] sm:text-8xl">Talk to a gynaecologist, <em className="italic text-blush-300">without the waiting room.</em></h2>
            </Reveal>
            <div className="mt-16 max-w-3xl">
              {CARE.map(([t, d], i) => (
                <Reveal key={t} delay={i * 60} className="grid gap-2 border-t border-white/15 py-6 sm:grid-cols-[3rem_1fr_1.3fr] sm:gap-6">
                  <span className="font-serif text-lg text-blush-300">0{i + 1}</span>
                  <h3 className="font-serif text-2xl sm:text-3xl">{t}</h3>
                  <p className="text-[15px] leading-relaxed text-white/70">{d}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-12 flex flex-wrap items-center gap-6">
              <PillLink href="/login?next=/consult">Book a consultation</PillLink>
              <Link href="/login?next=/doctor" className="text-sm font-medium text-white/70 underline underline-offset-4 hover:text-white">Are you a gynaecologist? Join us</Link>
            </Reveal>
          </div>
        </section>

        {/* ---------- Coming soon + early access ---------- */}
        <section id="early-access" className="grain relative scroll-mt-16 overflow-x-clip px-5 py-24 sm:px-8 sm:py-32">
          <div className="relative mx-auto max-w-6xl">
            <Reveal className="text-center">
              <Eyebrow>Coming soon</Eyebrow>
              <h2 className="mt-4 font-serif text-5xl leading-[1] sm:text-7xl">More care, <em className="italic text-blush-500">on its way.</em></h2>
            </Reveal>
            <Reveal className="mt-12"><CareRings className="mx-auto w-full max-w-[38rem]" /></Reveal>
            <p className="relative mt-16 text-center text-sm font-medium text-ova-900/55 sm:mt-24">Tap a ring to see what is coming. Tap outside to close it.</p>
            <div className="mt-16 grid gap-14 lg:grid-cols-2">
              <Reveal>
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
        <section className="bg-cream px-5 py-24 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <Eyebrow>Privacy</Eyebrow>
              <h2 className="mt-4 max-w-3xl font-serif text-5xl leading-[1] sm:text-6xl">Your body, <em className="italic text-blush-500">your data.</em></h2>
            </Reveal>
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {PRIVACY.map(([t, d], i) => (
                <Reveal key={t} delay={i * 100} className="border-t border-ova-900/15 pt-5">
                  <h3 className="font-serif text-3xl"><em className="italic">{t}</em></h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ova-900/70">{d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className="px-5 py-24 sm:px-8 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr]">
            <Reveal><h2 className="font-serif text-5xl leading-[1] sm:text-6xl">Good <em className="italic text-blush-500">to know</em></h2></Reveal>
            <Reveal>
              {FAQ.map(([q, a]) => (
                <details key={q} className="group border-t border-ova-900/15 last:border-b">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-serif text-2xl [&::-webkit-details-marker]:hidden">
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
      <footer className="grain relative overflow-hidden bg-[linear-gradient(180deg,#f6efe9_0%,#f3c3d4_100%)] px-5 pt-20 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-serif text-4xl sm:text-5xl">Start with <em className="italic">one date.</em></p>
          <PillLink href="/login" dark>Start free</PillLink>
        </div>
        <p aria-hidden className="font-brand mt-6 select-none whitespace-nowrap pb-[0.12em] text-center text-[clamp(4.5rem,21vw,20rem)] leading-none text-ova-600/90">Ova<span className="align-[-0.3em] text-[0.3em] text-blush-500">Cure.</span></p>
        <div className="relative mx-auto flex max-w-6xl flex-col gap-3 border-t border-ova-900/15 py-6 text-sm text-ova-900/70 md:flex-row md:items-center md:justify-between">
          <Logo size="sm" />
          <p className="max-w-xl">Ova Cure gives health information and access to registered doctors. It is not for emergencies: in an emergency, call 112.</p>
          <p>© 2026 Ova Cure</p>
        </div>
      </footer>
    </div>
  );
}
