import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Art, Glyph, PixelIcon, PixelRing, type IconName } from "@/components/pixel";
import { Marquee, Sticker } from "@/components/fx";
import { TapDemo } from "@/components/TapDemo";
import { WaitlistForm } from "@/components/Waitlist";

// Landing page. Focus for now: period tracking + online gynaecologist. Everything else is "coming soon".

const btn = "inline-flex items-center justify-center gap-2 px-5 py-3 text-base font-bold uppercase tracking-wider px-btn";
const btnPrimary = `${btn} bg-ova-600 text-white hover:bg-ova-700 [--px-drop:var(--color-ova-900)]`;
const btnSecondary = `${btn} bg-white text-ova-800 hover:bg-ova-50 [--px-drop:var(--color-ova-300)]`;

const STEPS = [
  { lvl: "1", title: "Tap your last 3 periods", text: "No typing dates. Tap the first day, tap the last day, done. Add up to 6 months if you remember. Don't? Skip it." },
  { lvl: "2", title: "Answer 8 quick questions", text: "Flow, pain, skin, mood: about two minutes, based on what gynaecologists ask. Skip anything you like." },
  { lvl: "3", title: "Get your cycle card", text: "Your real cycle length, next period, fertile days, and anything that's worth showing a doctor." },
];

const TRACKER_POINTS: { icon: IconName; title: string; text: string }[] = [
  { icon: "calendar", title: "Next period & fertile days", text: "Predictions use your own cycles, and get sharper with every period you add." },
  { icon: "drop", title: "10-second daily log", text: "Flow, cramps, mood, sleep and energy, in a few taps." },
  { icon: "bell", title: "Early warnings", text: "Very short or long cycles, heavy or long bleeding, a late period: we tell you when it's worth seeing a doctor." },
  { icon: "records", title: "Doctor-ready report", text: "One page with your recent cycles and symptoms, ready for any appointment." },
];

const CONSULT_POINTS = [
  "Gynaecologists only, with registration checked with the medical council",
  "Video, audio or chat, from home",
  "Ask for a woman doctor",
  "Your cycle summary goes to the doctor only if you say yes",
  "E-prescription saved in your health records",
];

const SOON: { icon: IconName; title: string; text: string }[] = [
  { icon: "leaf", title: "PCOS / PCOD care", text: "Doctor-led 3 and 6 month plans with Indian diet and home workouts." },
  { icon: "sprout", title: "Pregnancy planning", text: "Fertile-window mode, ovulation test log and a preconception checklist." },
  { icon: "flower", title: "Menopause care", text: "Hot flushes, sleep and mood tracking with a score to share with your doctor." },
];

const FAQ = [
  ["Is Ova Cure free?", "Tracking is free. During the beta, consultations are free too. We'll always show the fee before you book once that changes."],
  ["What if I don't remember my last periods?", "Add whatever you remember, even just one. Skip the rest. When your next period starts, tap “Period started” and the predictions adjust."],
  ["How accurate are the predictions?", "They're estimates based on your own cycles. The more periods you add, the better they get. Don't use them as birth control."],
  ["Who can see my data?", "Only you. A doctor sees your cycle summary only when you book a consultation and agree to share it. You can download or delete everything at any time."],
  ["Can I talk to a woman gynaecologist?", "Yes. You can ask for a woman doctor when you book."],
];

function Section({ id, eyebrow, title, children, className }: { id?: string; eyebrow: string; title: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 px-4 py-16 sm:py-20 ${className ?? ""}`}>
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-blush-500">{eyebrow}</p>
        <h2 className="mt-3 max-w-3xl font-display text-lg leading-relaxed text-ova-900 sm:text-2xl sm:leading-relaxed">{title}</h2>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

const Divider = ({ from = "transparent", to = "var(--color-ova-100)" }: { from?: string; to?: string }) => (
  <div aria-hidden className="h-3 bg-dither" style={{ ["--dither-a" as string]: to, ["--dither-b" as string]: from }} />
);

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col">
      <Marquee className="bg-ova-900 py-2 text-sm font-bold uppercase tracking-widest text-blush-100"
        items={["★ Beta: free for our first users", "no ads, ever", "♥ built for Indian women", "your data = yours", "real gynaecologists, not bots"]} />
      <p className="sr-only">Beta: free while we test with our first users.</p>

      <header className="sticky top-0 z-30 border-b-[3px] border-ova-900 bg-cream/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Logo />
          <nav className="hidden items-center gap-6 text-base font-bold uppercase tracking-wide text-ova-800 md:flex">
            <a href="#tracker" className="hover:text-blush-500">Tracker</a>
            <a href="#consult" className="hover:text-blush-500">Consult</a>
            <a href="#soon" className="hover:text-blush-500">Coming soon</a>
            <a href="#doctors" className="hover:text-blush-500">For doctors</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden text-base font-bold uppercase text-ova-800 hover:text-blush-500 sm:inline">Sign in</Link>
            <Link href="/login" className={`${btnPrimary} px-4 py-2 text-sm`}>Start <Glyph name="play" /></Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ---------------- HERO ---------------- */}
        <section className="px-4 pt-12 pb-16 sm:pt-16 sm:pb-24">
          <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 bg-blush-100 px-3 py-1 text-sm font-bold uppercase tracking-wider text-blush-700">
                <Art name="drop" scale={2} /> Period tracker + online gynaecologist
              </p>
              <h1 className="hover-glitch mt-6 font-display text-[22px] leading-[1.6] text-ova-900 sm:text-4xl sm:leading-[1.45]">
                Know your cycle.<br />
                <span className="text-blush-500">Talk to a gynae.</span><span className="anim-blink text-ova-600">_</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-700 sm:text-xl">
                No more &quot;wait, when was my last period?&quot; Tap in your last 3 periods in under a minute. Ova Cure predicts the
                next one, flags anything unusual early, and gets you a verified gynaecologist on your phone.
              </p>
              <div className="mt-9 flex flex-wrap gap-5">
                <Link href="/login" className={btnPrimary}>Start tracking: free <Glyph name="play" /></Link>
                <Link href="/login?next=/consult" className={btnSecondary}>Talk to a gynae</Link>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-base text-slate-600">
                {["No ads", "Your data is never sold", "Delete everything in one tap"].map((x) => (
                  <li key={x} className="flex items-center gap-2"><Glyph name="check" className="text-mint-500" />{x}</li>
                ))}
              </ul>
            </div>

            {/* Pixel phone */}
            <div className="relative mx-auto w-full max-w-[320px]">
              <Sticker tilt={-8} className="absolute -left-4 -top-5 z-20 bg-sun-300 text-ova-900 [--px-ink:var(--color-ova-900)]">No judgement zone</Sticker>
              <Sticker tilt={6} className="absolute -bottom-4 -right-3 z-20 bg-blush-500 text-white [--px-ink:var(--color-ova-900)]">Free in beta</Sticker>
              <Art name="heart" scale={4} className="anim-bob absolute -left-10 top-10 z-10 hidden sm:block" />
              <Art name="sparkle" scale={4} className="anim-bob-slow absolute -right-6 -top-4 z-10" />
              <Art name="drop" scale={3} className="anim-bob-slow absolute -right-10 top-1/2 z-10 hidden sm:block" />
              <Art name="moon" scale={3} className="anim-bob absolute -bottom-6 -left-6 z-10" />
              <div className="bg-ova-900 p-3 px-card [--px-drop:var(--color-blush-300)]">
                <div className="mx-auto mb-2 h-1.5 w-14 bg-ova-700" />
                <div className="scanlines bg-cream p-4">
                  <div className="flex items-center justify-between">
                    <Logo size="sm" href={null} />
                    <PixelIcon name="bell" className="text-ova-700" />
                  </div>
                  <PixelRing cycle={28} period={5} today={19} className="mx-auto mt-4 w-52">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-slate-500">Next period</p>
                      <p className="font-display text-sm leading-relaxed text-ova-900">9 days</p>
                      <p className="text-[11px] font-bold uppercase text-sun-500">Day 19 · luteal</p>
                    </div>
                  </PixelRing>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-mint-100 p-2"><p className="text-xs text-slate-500">Fertile days</p><p className="font-bold text-mint-500">Ended</p></div>
                    <div className="bg-ova-100 p-2"><p className="text-xs text-slate-500">Today</p><p className="font-bold text-ova-700">Cramps · calm</p></div>
                  </div>
                  <div className="mt-2 bg-blush-50 p-2 text-sm text-blush-700">Cravings rising? Nuts &amp; dark chocolate help.</div>
                  <div className="mt-3 flex items-center justify-center gap-2 bg-ova-600 p-2.5 text-sm font-bold uppercase text-white">
                    <PixelIcon name="consult" /> Talk to a gynae
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Divider />
        {/* ---------------- HOW IT WORKS ---------------- */}
        <Section id="how" eyebrow="How it works" title="Set up in 3 minutes. No long forms." className="bg-ova-100">
          <div className="grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.lvl} className="bg-white p-6 px-card">
                <p className="inline-block bg-ova-900 px-2 py-1 font-display text-[10px] text-white">Level {s.lvl}</p>
                <h3 className="mt-4 text-xl font-bold text-ova-900">{s.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
        </Section>
        <Divider from="var(--color-ova-100)" to="transparent" />

        {/* ---------------- TRACKER ---------------- */}
        <Section id="tracker" eyebrow="Period tracker" title={<>A calendar that <span className="text-blush-500">isn&apos;t a chore</span></>}>
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <TapDemo />
            <div className="space-y-6">
              {TRACKER_POINTS.map((p) => (
                <div key={p.title} className="flex gap-4">
                  <span className="grid size-12 shrink-0 place-items-center bg-ova-100 text-ova-800"><PixelIcon name={p.icon} /></span>
                  <div>
                    <h3 className="text-lg font-bold text-ova-900">{p.title}</h3>
                    <p className="mt-1 text-base leading-relaxed text-slate-600">{p.text}</p>
                  </div>
                </div>
              ))}
              <Link href="/login" className={btnPrimary}>Add my periods <Glyph name="play" /></Link>
            </div>
          </div>
        </Section>

        {/* ---------------- IS IT NORMAL ---------------- */}
        <section className="bg-ova-900 px-4 py-16 text-white sm:py-20">
          <div className="mx-auto max-w-6xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blush-300">Is my cycle normal?</p>
            <h2 className="mt-3 max-w-3xl font-display text-lg leading-relaxed sm:text-2xl sm:leading-relaxed">What gynaecologists call &ldquo;usual&rdquo;</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {[
                ["24–38", "days", "from the first day of one period to the first day of the next"],
                ["≤ 8", "days", "of bleeding"],
                ["7–9", "days max", "difference between your shortest and longest cycle (depends on age)"],
              ].map(([n, unit, text]) => (
                <div key={text} className="bg-ova-800 p-6 px-frame [--px-ink:var(--color-ova-500)]">
                  <p className="font-display text-2xl text-blush-300">{n}</p>
                  <p className="mt-2 text-lg font-bold uppercase">{unit}</p>
                  <p className="mt-1 text-base text-ova-100">{text}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-2xl text-base text-ova-100">
              Outside these ranges? It&apos;s common and often easy to treat, and worth a chat with a gynaecologist. Ova Cure checks your cycles against these numbers for you.
            </p>
            <p className="mt-2 text-sm text-ova-300">Source: FIGO (International Federation of Gynecology and Obstetrics), 2018.</p>
          </div>
        </section>

        {/* ---------------- CONSULT ---------------- */}
        <Section id="consult" eyebrow="Online consultation" title={<>Talk to a gynae, <span className="text-blush-500">skip the waiting room</span></>}>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="bg-white px-card">
              <div className="flex items-center justify-between bg-ova-600 px-4 py-2 text-white">
                <span className="font-display text-[10px]">Consult.exe</span>
                <span className="flex gap-1.5"><span className="size-3 bg-white/40" /><span className="size-3 bg-white/40" /><span className="size-3 bg-blush-300" /></span>
              </div>
              <div className="grid grid-cols-2 gap-3 p-4">
                <div className="grid place-items-center gap-2 bg-ova-100 py-5">
                  <Art name="doctor" scale={6} label="Gynaecologist" />
                  <span className="bg-white px-2 py-0.5 text-sm font-bold uppercase text-ova-800">Your gynae ✓</span>
                </div>
                <div className="grid place-items-center gap-2 bg-blush-100 py-5">
                  <Art name="patient" scale={6} label="You" />
                  <span className="bg-white px-2 py-0.5 text-sm font-bold uppercase text-ova-800">You</span>
                </div>
              </div>
              <div className="space-y-3 px-4 pb-4 text-base">
                <p className="ml-auto w-fit max-w-[80%] bg-blush-100 px-3 py-2 text-ova-900">My periods come 40+ days apart. Is that okay?</p>
                <p className="w-fit max-w-[80%] bg-ova-100 px-3 py-2 text-ova-900">Let&apos;s look at your last 3 cycles together. I can see them here.</p>
              </div>
              <div className="flex justify-center gap-3 border-t-[3px] border-ova-100 p-3">
                <span className="bg-ova-100 px-3 py-1.5 text-sm font-bold uppercase text-ova-800">Mic</span>
                <span className="bg-ova-100 px-3 py-1.5 text-sm font-bold uppercase text-ova-800">Cam</span>
                <span className="bg-rose-600 px-3 py-1.5 text-sm font-bold uppercase text-white">End</span>
              </div>
            </div>
            <div>
              <ul className="space-y-4">
                {CONSULT_POINTS.map((x) => (
                  <li key={x} className="flex items-start gap-3 text-lg text-ova-900">
                    <Glyph name="check" className="mt-1.5 text-mint-500" />{x}
                  </li>
                ))}
              </ul>
              <Link href="/login?next=/consult" className={`${btnPrimary} mt-9`}>Book a consultation <Glyph name="play" /></Link>
            </div>
          </div>
        </Section>

        <Divider />
        {/* ---------------- COMING SOON ---------------- */}
        <Section id="soon" eyebrow="Coming soon" title="More levels unlocking soon" className="bg-ova-100">
          <div className="grid gap-8 md:grid-cols-3">
            {SOON.map((s) => (
              <div key={s.title} className="relative bg-white p-6 px-card">
                <span className="absolute right-4 top-4 flex items-center gap-1 bg-ova-900 px-2 py-1 text-xs font-bold uppercase text-white">
                  <PixelIcon name="lock" className="size-3" /> Locked
                </span>
                <span className="grid size-14 place-items-center bg-ova-50 text-ova-900"><PixelIcon name={s.icon} className="size-9" /></span>
                <h3 className="mt-4 text-xl font-bold text-ova-900">{s.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
          <div id="early-access" className="mt-12 scroll-mt-24 grid gap-10 bg-white p-6 px-card sm:p-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h3 className="font-display text-base leading-relaxed text-ova-900">Get early access</h3>
              <p className="mt-3 text-lg text-slate-600">Tell us what you need. Early sign-ups get in first, and your answers shape what we build.</p>
              <Art name="ovum" scale={8} className="anim-bob-slow mt-8 hidden lg:block" />
            </div>
            <WaitlistForm source="landing" />
          </div>
        </Section>
        <Divider from="var(--color-ova-100)" to="transparent" />

        {/* ---------------- PRIVACY ---------------- */}
        <Section eyebrow="Privacy" title="Your data stays yours">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Encrypted", "Your data is encrypted when it's sent and when it's stored."],
              ["Never sold", "No ads, and we don't sell or rent your data. Ever."],
              ["You decide", "A doctor sees your cycle summary only if you say yes."],
              ["One-tap delete", "Download or delete everything from your profile. Built for India's DPDP Act 2023."],
            ].map(([t, d]) => (
              <div key={t} className="bg-white p-5 px-card">
                <PixelIcon name="lock" className="text-ova-700" />
                <h3 className="mt-3 text-lg font-bold text-ova-900">{t}</h3>
                <p className="mt-1 text-base text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ---------------- DOCTORS ---------------- */}
        <section id="doctors" className="scroll-mt-20 px-4 pb-16 sm:pb-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 bg-blush-100 p-8 px-card [--px-drop:var(--color-blush-300)] sm:p-12 md:grid-cols-[auto_1fr_auto]">
            <Art name="doctor" scale={7} />
            <div>
              <h2 className="font-display text-base leading-relaxed text-ova-900 sm:text-xl">Are you a gynaecologist?</h2>
              <p className="mt-3 text-lg text-ova-900">See patients online with their cycle history in front of you. Set your own hours, write e-prescriptions and follow up, all in one place.</p>
            </div>
            <Link href="/login?next=/doctor" className={btnPrimary}>Apply as a doctor</Link>
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <Section eyebrow="Questions" title="Good to know" className="pt-0 sm:pt-0">
          <div className="max-w-3xl space-y-5">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group bg-white px-frame [--px-ink:var(--color-ova-200)] open:[--px-ink:var(--color-ova-600)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 text-lg font-bold text-ova-900">
                  {q}
                  <Glyph name="plus" className="shrink-0 text-ova-600 transition-transform group-open:rotate-45" />
                </summary>
                <p className="px-4 pb-4 text-base leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </Section>
      </main>

      <footer className="border-t-[3px] border-ova-900 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between">
          <Logo size="sm" />
          <p className="max-w-xl text-sm text-slate-500">
            Ova Cure gives health information and access to registered doctors. It is not for emergencies: in an emergency, call 112.
          </p>
          <p className="text-sm text-slate-500">© 2026 Ova Cure</p>
        </div>
      </footer>
    </div>
  );
}
