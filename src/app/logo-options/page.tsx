import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";

// Internal preview only: logo directions to choose from. Not linked from the site. Delete once one is chosen.
export const metadata: Metadata = { title: "Logo options", robots: { index: false, follow: false } };

const orb = { "--o1": "#fff0c9", "--o2": "#ff9dbd", "--o3": "#c0447c" } as CSSProperties;
const Orb = ({ className }: { className: string }) => <span className={`orb inline-block shrink-0 ${className}`} style={orb} />;

type Mark = (dark: boolean) => ReactNode;
const OPTIONS: { name: string; note: string; mark: Mark }[] = [
  {
    name: "1 · Current", note: "The logo on the site today: script Ova with a small Cure tucked under it.",
    mark: (d) => (
      <span className="inline-flex items-end leading-none">
        <span className={`font-brand text-[1em] ${d ? "text-white" : "text-ova-600"}`}>Ova</span>
        <span className={`font-brand -ml-[0.03em] translate-y-[0.35em] text-[0.42em] ${d ? "text-white" : "text-blush-500"}`}>Cure.</span>
      </span>
    ),
  },
  {
    name: "2 · Script, one line", note: "Same script, both words the same size, so the full name reads at a glance.",
    mark: (d) => (
      <span className="font-brand whitespace-nowrap text-[0.86em] leading-none">
        <span className={d ? "text-white" : "text-ova-600"}>Ova</span> <span className={d ? "text-blush-300" : "text-blush-500"}>Cure</span>
      </span>
    ),
  },
  {
    name: "3 · Editorial serif", note: "Matches the headings on the front page. Calm and clinical, less playful.",
    mark: (d) => (
      <span className={`font-serif whitespace-nowrap text-[0.92em] leading-none tracking-[-0.02em] ${d ? "text-white" : "text-ova-900"}`} style={{ fontWeight: 500 }}>
        Ova <em className={`italic ${d ? "text-blush-300" : "text-blush-500"}`}>Cure</em>
      </span>
    ),
  },
  {
    name: "4 · The orb is the O", note: "The glowing orb from the front page becomes the first letter. The logo and the site share one idea.",
    mark: (d) => (
      <span className={`inline-flex items-center whitespace-nowrap font-serif text-[0.92em] leading-none tracking-[-0.02em] ${d ? "text-white" : "text-ova-900"}`} style={{ fontWeight: 500 }}>
        <Orb className="mr-[0.04em] size-[0.74em]" />va&nbsp;<em className={`italic ${d ? "text-blush-300" : "text-blush-500"}`}>Cure</em>
      </span>
    ),
  },
  {
    name: "5 · Orb and capitals", note: "A separate orb symbol with the name in spaced capitals. The orb alone works as the app icon.",
    mark: (d) => (
      <span className="inline-flex items-center gap-[0.2em] whitespace-nowrap leading-none">
        <Orb className="size-[0.62em]" />
        <span className={`text-[0.3em] font-semibold uppercase tracking-[0.22em] ${d ? "text-white" : "text-ova-900"}`}>Ova <span className={d ? "text-blush-300" : "text-blush-500"}>Cure</span></span>
      </span>
    ),
  },
  {
    name: "6 · Script over capitals", note: "Keeps the script Ova people already know, with Cure in clear capitals underneath.",
    mark: (d) => (
      <span className="inline-flex flex-col items-center leading-none">
        <span className={`font-brand text-[1em] ${d ? "text-white" : "text-ova-600"}`}>Ova</span>
        <span className={`-mt-[0.1em] pl-[0.5em] text-[0.2em] font-semibold uppercase tracking-[0.5em] ${d ? "text-blush-300" : "text-blush-500"}`}>Cure</span>
      </span>
    ),
  },
];

export default function LogoOptions() {
  return (
    <main className="min-h-screen bg-cream px-5 py-12 text-ova-900 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blush-500">Internal preview</p>
        <h1 className="mt-3 font-serif text-5xl">Logo options</h1>
        <p className="mt-3 max-w-2xl text-ova-900/70">Six directions, each shown large, at menu size, and on a dark background. Every one spells the full name, Ova Cure. Nothing on the site changes until one is chosen.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {OPTIONS.map((o) => (
            <section key={o.name} className="overflow-hidden !rounded-3xl border border-ova-900/10 bg-white">
              <div className="grid grid-cols-2">
                <div className="grid h-44 place-items-center !rounded-none bg-[#fbf4ef] text-[4.2rem]">{o.mark(false)}</div>
                <div className="grid h-44 place-items-center !rounded-none bg-[linear-gradient(160deg,#2a1640,#5a2a6c)] text-[4.2rem]">{o.mark(true)}</div>
              </div>
              <div className="flex items-center justify-between gap-6 border-t border-ova-900/10 px-6 py-4">
                <div>
                  <h2 className="font-serif text-2xl">{o.name}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-ova-900/65">{o.note}</p>
                </div>
                <div className="shrink-0 text-[1.9rem]" title="Menu size">{o.mark(false)}</div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
