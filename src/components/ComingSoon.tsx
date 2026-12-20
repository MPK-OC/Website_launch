"use client";
import { Art, PixelIcon, type IconName } from "./pixel";
import { WaitlistForm, type Interest } from "./Waitlist";
import { Card, LinkButton } from "./ui";

// The full features are built (src/features/*) but switched off for the MVP. To turn one on again,
// make its page.tsx render the feature component instead of <ComingSoon />.
const FEATURES: Record<Interest & ("pcod" | "pregnancy" | "menopause"), {
  title: string; icon: IconName; intro: string; coming: string[]; context: string;
}> = {
  pcod: {
    title: "PCOS / PCOD care", icon: "leaf", context: "pcod",
    intro: "A doctor-led programme for PCOS: consultations, an Indian diet plan, home workouts and progress you can see.",
    coming: ["3 and 6 month plans with gynaecologist follow-ups", "Low-GI Indian meal plans (veg, egg, non-veg)", "Home workouts that build up week by week", "Weight, waist, skin and cycle progress tracking"],
  },
  pregnancy: {
    title: "Pregnancy planning", icon: "sprout", context: "ttc",
    intro: "For when you're trying to conceive: know your best days and get your body ready.",
    coming: ["Day-by-day fertile window view", "Ovulation test logging", "Preconception checklist (folic acid, tests, vaccines)", "When-to-see-a-doctor guidance"],
  },
  menopause: {
    title: "Menopause care", icon: "flower", context: "menopause",
    intro: "Support through perimenopause and menopause: understand your symptoms and what helps.",
    coming: ["Hot flush, sleep and mood tracking", "A symptom score to share with your doctor", "Red-flag alerts (like bleeding after menopause)", "Lifestyle and treatment guides"],
  },
};

export function ComingSoon({ feature }: { feature: "pcod" | "pregnancy" | "menopause" }) {
  const f = FEATURES[feature];
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center gap-5">
        <span className="grid size-20 place-items-center bg-ova-100 text-ova-900 px-frame"><PixelIcon name={f.icon} className="size-12" /></span>
        <div>
          <p className="inline-flex items-center gap-1.5 bg-ova-900 px-2 py-1 text-xs font-bold uppercase text-white">
            <PixelIcon name="lock" className="size-3" /> Coming soon
          </p>
          <h1 className="mt-3 font-display text-lg leading-relaxed text-ova-900 sm:text-2xl">{f.title}</h1>
        </div>
      </div>
      <p className="max-w-2xl text-lg text-slate-700">{f.intro}</p>

      <div className="grid gap-8 md:grid-cols-[1fr_1.3fr]">
        <Card className="space-y-4">
          <p className="text-sm font-bold uppercase tracking-wide text-ova-900">What&apos;s coming</p>
          <ul className="space-y-3">
            {f.coming.map((c) => (
              <li key={c} className="flex gap-3 text-base text-ova-900"><span className="mt-2 size-2 shrink-0 bg-blush-500" />{c}</li>
            ))}
          </ul>
          <div className="border-t-2 border-dashed border-ova-100 pt-4">
            <p className="text-base text-slate-600">Need help now? Our gynaecologists can already see you for this.</p>
            <LinkButton href={`/consult?context=${f.context}`} variant="secondary" className="mt-4">Talk to a gynaecologist</LinkButton>
          </div>
        </Card>
        <Card className="space-y-5">
          <div className="flex items-center gap-3">
            <Art name="heart" scale={3} />
            <p className="font-display text-xs leading-relaxed text-ova-900">Get early access</p>
          </div>
          <WaitlistForm source={feature} defaultInterests={[feature]} />
        </Card>
      </div>
    </div>
  );
}
