// What today probably feels like for this person: the cycle phase gives the baseline,
// her own answers (acne, pain, mood, heavy flow, trying to conceive) decide what we talk about first.
// General education, not medical advice.
import { PHASE_INFO, type CycleStats } from "./cycle";
import type { Answers } from "./questionnaire";

export type GuideKind = "mood" | "energy" | "skin" | "body" | "food" | "fertility";
export interface GuideItem { kind: GuideKind; label: string; text: string; forYou?: boolean }
export interface DayGuide { stage: string; headline: string; energy: number; items: GuideItem[]; expectedMoods: string[] }

const arr = (v: unknown): string[] => (Array.isArray(v) ? v : []);

export function dayGuide(s: CycleStats, a: Answers | null): DayGuide | null {
  if (!s.phase || !s.cycleDay) return null;
  const info = PHASE_INFO[s.phase];
  const toNext = s.daysUntilNext ?? 99;
  const pre = s.phase === "luteal" && toNext <= 6; // premenstrual days
  const concerns = a?.main_reason === "problem" ? arr(a.concerns) : [];
  const signs = arr(a?.body_signs);
  const acne = concerns.includes("acne") || signs.includes("acne");
  const pain = concerns.includes("pain") || a?.pain === "strong" || a?.pain === "disabling";
  const mood = concerns.includes("mood");
  const heavy = concerns.includes("heavy") || a?.pad_change === "1_2" || a?.pad_change === "lt1";
  const ttc = concerns.includes("ttc");
  const irregular = concerns.includes("irregular") || ["irregular", "missed", "none"].includes(String(a?.regularity));

  const stage = pre ? "Premenstrual days" : info.label;
  const headline = {
    menstrual: `Day ${s.cycleDay} of your period. Hormones are at their lowest, so go easy.`,
    follicular: "Oestrogen is climbing. Most women feel lighter and clearer this week.",
    ovulatory: "Around ovulation. This is usually the high point of the month.",
    luteal: pre ? `Your period is about ${toNext} day${toNext === 1 ? "" : "s"} away. Hormones are dropping, and you may feel it.` : "Progesterone is rising. A steadier, slower stretch.",
  }[s.phase];
  const energy = { menstrual: s.cycleDay <= 2 ? 2 : 3, follicular: 4, ovulatory: 5, luteal: pre ? 2 : 3 }[s.phase];
  const expectedMoods = {
    menstrual: ["low", "sensitive", "calm", "sad"], follicular: ["happy", "energetic", "calm"], ovulatory: ["happy", "energetic"],
    luteal: pre ? ["irritable", "anxious", "sad", "low", "sensitive"] : ["calm", "happy"],
  }[s.phase];

  const items: GuideItem[] = [];
  // --- what she told us about goes first
  if (mood && pre) items.push({ kind: "mood", label: "Mood", forYou: true, text: "This is the window you told us about. If your mood dips now and lifts once bleeding starts, that is your cycle talking. Log it today so we can show you the pattern." });
  else if (mood && s.phase === "follicular") items.push({ kind: "mood", label: "Mood", forYou: true, text: "This is usually your steadiest stretch. A good time for the things that feel hard before your period." });
  else items.push({ kind: "mood", label: "Mood", text: info.mood });

  items.push({ kind: "energy", label: "Energy", text: info.energy });

  if (acne && (pre || s.phase === "luteal")) items.push({ kind: "skin", label: "Skin", forYou: true, text: "Breakouts are most likely in these days, as oil production rises before your period. Keep the routine gentle and avoid picking. If they flare every month at this point, that is useful for a doctor to know." });
  else if (acne && s.phase === "follicular") items.push({ kind: "skin", label: "Skin", forYou: true, text: "Skin is usually at its calmest this week. If yours is not, note it: acne with no link to the cycle points to a different cause." });
  else items.push({ kind: "skin", label: "Skin", text: info.skin });

  if (pain && pre) items.push({ kind: "body", label: "Pain", forYou: true, text: `Cramps usually begin in about ${toNext} day${toNext === 1 ? "" : "s"}. Doctors advise taking your usual painkiller at the first twinge, not once the pain has built up. Keep a hot water bag ready.` });
  else if (pain && s.phase === "menstrual") items.push({ kind: "body", label: "Pain", forYou: true, text: "Heat on the lower belly works about as well as a painkiller for many women. Log how bad it is today: the day-by-day pattern is what a gynaecologist will ask for." });
  if (heavy && s.phase === "menstrual") items.push({ kind: "food", label: "Iron", forYou: true, text: "With heavier flow you lose more iron. Add dal, spinach, dates or jaggery today, with something sour (lemon, amla) to absorb it better." });
  else items.push({ kind: "food", label: "Food", text: info.appetite });

  if (ttc && s.fertileStart && s.fertileEnd)
    items.push({ kind: "fertility", label: "Fertile window", forYou: true, text: s.phase === "ovulatory" ? "You are likely in your fertile window now. These are the best days of the cycle to try." : `Your next fertile window is expected ${s.fertileStart.slice(8)}/${s.fertileStart.slice(5, 7)} to ${s.fertileEnd.slice(8)}/${s.fertileEnd.slice(5, 7)}.` });
  if (irregular) items.push({ kind: "body", label: "A note on timing", forYou: true, text: "Your cycles vary, so treat the phase dates as a rough guide. Each period you log makes them fit you better." });

  return { stage, headline, energy, items, expectedMoods };
}
