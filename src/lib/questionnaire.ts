// Ova Cure health questionnaire (v1): profiling from the last ~6 months.
//
// Where the questions come from:
//   • FIGO AUB System 1 (2018), normal limits: cycle 24–38 days, bleeding ≤ 8 days,
//     shortest-vs-longest cycle difference ≤ 7–9 days (age dependent), plus intermenstrual bleeding.
//   • ACOG Committee Opinion 651, "the menstrual cycle as a vital sign": last period + pattern.
//   • SAMANTA heavy-menstrual-bleeding screener: changing protection hourly, clots, night leaks, double protection.
//   • Rotterdam criteria (PCOS): irregular/absent ovulation + clinical androgen signs (hair growth, acne, hair thinning);
//     acanthosis (dark velvety skin) as an insulin-resistance sign.
//   • PSST (premenstrual symptoms screening tool): impact of premenstrual mood changes on daily life.
// The answers drive profiling and "talk to a doctor" nudges. They are never a diagnosis.

export const QUESTIONNAIRE_VERSION = "v1";

export type Answer = string | string[] | number;
export type Answers = Record<string, Answer | undefined>;
export type Option = readonly [value: string, label: string];

export interface Question {
  key: string;
  q: string;
  help?: string;
  type?: "choice" | "number" | "text";
  multi?: boolean;
  options?: readonly Option[];
  unit?: string;
  min?: number;
  max?: number;
}

// ---------------------------------------------------------------------------
// First screen at sign-up: why is she here? (just tracking, or a problem she is facing)
// ---------------------------------------------------------------------------
export const QUEST_QUESTIONS: readonly Question[] = [
  {
    key: "main_reason",
    q: "What brings you here?",
    options: [
      ["track", "I just want to track my periods"],
      ["problem", "Something feels off and I want answers"],
    ],
  },
  {
    key: "concerns",
    q: "What's bothering you?",
    help: "Pick as many as you like.",
    multi: true,
    options: [
      ["acne", "Pimples / acne"],
      ["irregular", "Irregular or missed periods"],
      ["pain", "Period pain / cramps"],
      ["heavy", "Heavy bleeding"],
      ["hair", "Facial hair or hair fall"],
      ["weight", "Weight changes"],
      ["mood", "Mood swings / PMS"],
      ["ttc", "Planning a pregnancy"],
      ["other", "Something else"],
    ],
  },
];

/** Tags saved on the cycle profile, from the first-screen answers. */
export function goalsFromQuest(a: Answers): string[] {
  const concerns = Array.isArray(a.concerns) ? a.concerns : [];
  return a.main_reason === "problem" && concerns.length ? ["track", ...concerns] : ["track"];
}

// ---------------------------------------------------------------------------
// Quick questions at sign-up (~2 minutes, each one skippable)
// ---------------------------------------------------------------------------
export const QUICK_QUESTIONS: readonly Question[] = [
  {
    key: "regularity",
    q: "Over the last 6 months, how regular were your periods?",
    options: [
      ["regular", "They came within a few days of when I expected"],
      ["week", "Sometimes about a week early or late"],
      ["irregular", "Very unpredictable"],
      ["missed", "I skipped one or more months (not pregnant)"],
      ["none", "No periods in the last 6 months"],
      ["unsure", "Not sure"],
    ],
  },
  {
    key: "cycle_length",
    q: "Usually, how many days are there from the first day of one period to the first day of the next?",
    help: "A rough guess is fine.",
    options: [
      ["lt21", "Less than 21 days"],
      ["21_23", "21–23 days"],
      ["24_30", "24–30 days"],
      ["31_38", "31–38 days"],
      ["39_60", "39–60 days"],
      ["gt60", "More than 60 days"],
      ["unsure", "Not sure"],
    ],
  },
  {
    key: "pad_change",
    q: "On your heaviest day, how often do you need to change your pad, tampon or cup?",
    help: "If you use a cup, think of how often it fills up.",
    options: [
      ["6plus", "Every 6 hours or more"],
      ["3_5", "Every 3–5 hours"],
      ["1_2", "Every 1–2 hours"],
      ["lt1", "More than once an hour"],
    ],
  },
  {
    key: "pain",
    q: "How bad is your period pain usually?",
    options: [
      ["none", "No pain, or mild"],
      ["manageable", "Painful, but a painkiller helps"],
      ["strong", "Painkillers barely help"],
      ["disabling", "I miss college, work or plans because of it"],
    ],
  },
  {
    key: "spotting",
    q: "In the last 6 months, any bleeding or spotting between periods or after sex?",
    options: [
      ["no", "No"],
      ["between", "Yes, between periods"],
      ["after_sex", "Yes, after sex"],
      ["both", "Both"],
      ["unsure", "Not sure"],
    ],
  },
  {
    key: "body_signs",
    q: "Have you noticed any of these?",
    help: "They can be linked to hormones (as in PCOS). Many women have one or two. This is not a diagnosis.",
    multi: true,
    options: [
      ["hair_growth", "Extra hair on face, chin, chest or belly"],
      ["acne", "Acne that doesn't go away"],
      ["hair_thinning", "Hair thinning on the scalp"],
      ["dark_patches", "Dark, velvety skin on neck or underarms"],
      ["weight", "Weight gain that's hard to lose"],
      ["none", "None of these"],
    ],
  },
  {
    key: "conditions",
    q: "Has a doctor ever told you that you have any of these?",
    multi: true,
    options: [
      ["pcos", "PCOS / PCOD"],
      ["thyroid", "Thyroid problem"],
      ["endometriosis", "Endometriosis"],
      ["fibroids", "Fibroids"],
      ["anaemia", "Anaemia (low haemoglobin)"],
      ["diabetes", "Diabetes or pre-diabetes"],
      ["none", "None of these"],
    ],
  },
  {
    key: "contraception",
    q: "Are you using any birth control or hormones right now?",
    help: "Hormonal methods change bleeding patterns, so this keeps predictions honest.",
    options: [
      ["none", "No"],
      ["condom", "Condoms"],
      ["pill", "Birth control pill"],
      ["iud", "Copper-T / IUD"],
      ["hormonal", "Hormonal IUD, implant or injection"],
      ["ec", "Took an emergency pill in the last 3 months"],
      ["other", "Something else"],
    ],
  },
];

// ---------------------------------------------------------------------------
// Longer health profile (later, from the dashboard)
// ---------------------------------------------------------------------------
export interface Section { key: string; title: string; intro: string; questions: readonly Question[] }

export const PROFILE_SECTIONS: readonly Section[] = [
  {
    key: "periods",
    title: "Your periods",
    intro: "A few more details doctors usually ask about.",
    questions: [
      {
        key: "menarche_age",
        q: "How old were you when you got your first period?",
        options: [["lt10", "Before 10"], ["10_11", "10–11"], ["12_13", "12–13"], ["14_15", "14–15"], ["16plus", "16 or older"], ["unsure", "Don't remember"]],
      },
      {
        key: "heavy_signs",
        q: "Any of these during your periods?",
        multi: true,
        options: [
          ["clots", "Clots bigger than a ₹2 coin"],
          ["leak_night", "Leaking through clothes or bedsheet at night"],
          ["double", "Needing two pads (or pad + cup) together"],
          ["tired", "Feeling very tired, dizzy or breathless"],
          ["none", "None of these"],
        ],
      },
      {
        key: "pain_where",
        q: "Where do you feel pain around your period?",
        multi: true,
        options: [
          ["belly", "Lower belly"],
          ["back", "Lower back"],
          ["legs", "Thighs or legs"],
          ["sex", "During or after sex"],
          ["toilet", "When passing stool or urine during periods"],
          ["none", "No pain"],
        ],
      },
      {
        key: "pms_impact",
        q: "In the week before your period, how much do mood changes (irritability, sadness, anxiety) affect your day?",
        options: [["none", "Not at all"], ["little", "A little"], ["lot", "A lot"], ["severe", "Badly: relationships, work or studies suffer"]],
      },
    ],
  },
  {
    key: "body",
    title: "Body",
    intro: "Used only to estimate BMI, which affects cycles and PCOS risk.",
    questions: [
      { key: "height_cm", q: "Height", type: "number", unit: "cm", min: 120, max: 210 },
      { key: "weight_kg", q: "Weight", type: "number", unit: "kg", min: 25, max: 250 },
    ],
  },
  {
    key: "lifestyle",
    title: "Lifestyle",
    intro: "Sleep, stress and movement all show up in your cycle.",
    questions: [
      { key: "sleep", q: "How much do you usually sleep?", options: [["lt6", "Less than 6 hours"], ["6_7", "6–7 hours"], ["7_8", "7–8 hours"], ["8plus", "More than 8 hours"]] },
      { key: "exercise", q: "On how many days a week do you exercise for 30+ minutes?", options: [["0", "None"], ["1_2", "1–2 days"], ["3_4", "3–4 days"], ["5plus", "5 or more"]] },
      { key: "stress", q: "How stressed have you felt in the last month?", options: [["low", "Hardly"], ["some", "Sometimes"], ["often", "Often"], ["always", "Almost all the time"]] },
      { key: "diet", q: "What do you eat?", options: [["veg", "Vegetarian"], ["egg", "Eggetarian"], ["nonveg", "Non-vegetarian"], ["vegan", "Vegan"]] },
      { key: "habits", q: "Do you smoke or drink alcohol?", multi: true, options: [["smoke", "Smoke or vape"], ["alcohol", "Alcohol"], ["none", "Neither"]] },
    ],
  },
  {
    key: "pregnancy",
    title: "Pregnancy & sexual health",
    intro: "Private, and only shared with a doctor if you choose to.",
    questions: [
      { key: "sexually_active", q: "Are you sexually active?", options: [["yes", "Yes"], ["no", "No"], ["skip", "Prefer not to say"]] },
      { key: "pregnancies", q: "How many times have you been pregnant?", options: [["0", "Never"], ["1", "Once"], ["2", "Twice"], ["3plus", "3 or more"], ["skip", "Prefer not to say"]] },
      {
        key: "life_stage",
        q: "Does any of this apply to you now?",
        multi: true,
        options: [
          ["ttc", "Trying to get pregnant"],
          ["breastfeeding", "Breastfeeding"],
          ["postpartum", "Had a baby in the last year"],
          ["stopped_pill", "Stopped the pill in the last 3 months"],
          ["none", "None of these"],
        ],
      },
    ],
  },
  {
    key: "family",
    title: "Family history",
    intro: "Some conditions run in families.",
    questions: [
      {
        key: "family",
        q: "Does your mother or a sister have any of these?",
        multi: true,
        options: [
          ["pcos", "PCOS / PCOD"],
          ["diabetes", "Diabetes"],
          ["thyroid", "Thyroid problem"],
          ["endometriosis", "Endometriosis"],
          ["early_menopause", "Menopause before 45"],
          ["cancer", "Breast or ovarian cancer"],
          ["none", "None / don't know"],
        ],
      },
    ],
  },
  {
    key: "meds",
    title: "Medicines",
    intro: "Helps a doctor during a consultation.",
    questions: [{ key: "medications", q: "Any medicines or supplements you take regularly?", type: "text" }],
  },
];

export const PROFILE_QUESTION_COUNT = PROFILE_SECTIONS.reduce((n, s) => n + s.questions.length, 0);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
/** Multi-select toggle where "none" is exclusive. */
export function toggleMulti(current: Answer | undefined, value: string): string[] {
  const list = Array.isArray(current) ? current : [];
  if (value === "none") return list.includes("none") ? [] : ["none"];
  const rest = list.filter((x) => x !== "none");
  return rest.includes(value) ? rest.filter((x) => x !== value) : [...rest, value];
}

export function isAnswered(a: Answer | undefined) {
  if (a === undefined || a === "") return false;
  return Array.isArray(a) ? a.length > 0 : true;
}

const list = (a: Answer | undefined): string[] => (Array.isArray(a) ? a : typeof a === "string" ? [a] : []);
const has = (a: Answers, k: string, v: string) => list(a[k]).includes(v);

/** Typical cycle length from the answer (used when the calendar gave fewer than 2 cycles). */
export function cycleLengthFromAnswer(v: Answer | undefined): number | null {
  const m: Record<string, number> = { lt21: 20, "21_23": 22, "24_30": 28, "31_38": 34, "39_60": 45, gt60: 60 };
  return typeof v === "string" ? m[v] ?? null : null;
}

/** Map the answer to cycle_profiles.contraception values. */
export function contraceptionFromAnswer(v: Answer | undefined): string {
  const m: Record<string, string> = { none: "none", ec: "none", condom: "condom", pill: "pill", iud: "iud", hormonal: "injection", other: "other" };
  return typeof v === "string" ? m[v] ?? "none" : "none";
}

export interface ProfileFlag { flag_type: string; severity: "info" | "warning" | "urgent"; message: string }

/** Doctor nudges from the answers (stored in health_flags with source = 'profile'). */
export function profileFlags(a: Answers): ProfileFlag[] {
  const out: ProfileFlag[] = [];
  const spotting = a.spotting;
  if (spotting === "between" || spotting === "after_sex" || spotting === "both")
    out.push({ flag_type: "profile_intermenstrual", severity: "warning", message: "You mentioned bleeding between periods or after sex. This is worth getting checked by a gynaecologist, even if it happens only sometimes." });

  const heavy = a.pad_change === "1_2" || a.pad_change === "lt1" || has(a, "heavy_signs", "clots") || has(a, "heavy_signs", "leak_night") || has(a, "heavy_signs", "double");
  if (heavy)
    out.push({
      flag_type: "profile_heavy_bleeding", severity: "warning",
      message: `Changing protection every 1–2 hours, big clots or leaking at night can mean heavy menstrual bleeding, which often lowers iron. A gynaecologist can help.${has(a, "heavy_signs", "tired") ? " Feeling dizzy or breathless too? Get your haemoglobin checked soon." : ""}`,
    });

  if (a.pain === "disabling")
    out.push({ flag_type: "profile_severe_pain", severity: "warning", message: "Period pain that stops you from going about your day is not something you have to live with. A gynaecologist can look for causes such as endometriosis." });
  else if (has(a, "pain_where", "sex") || has(a, "pain_where", "toilet"))
    out.push({ flag_type: "profile_pain_pattern", severity: "info", message: "Pain during sex, or when passing stool or urine during periods, is worth mentioning to a gynaecologist." });

  if (a.regularity === "missed" || a.regularity === "none")
    out.push({ flag_type: "profile_missed_periods", severity: "warning", message: "Going months without a period (when you're not pregnant) should be checked. Common causes include PCOS, thyroid problems, stress and weight changes." });

  if (a.cycle_length === "lt21")
    out.push({ flag_type: "profile_short_cycles", severity: "warning", message: "Cycles shorter than 21 days are worth discussing with a gynaecologist." });
  if (a.cycle_length === "39_60" || a.cycle_length === "gt60")
    out.push({ flag_type: "profile_long_cycles", severity: "warning", message: "Cycles longer than 38 days are outside the usual range. A gynaecologist can check for causes like PCOS or thyroid problems." });

  const signs = list(a.body_signs).filter((x) => x !== "none").length;
  const irregular = ["irregular", "missed", "none"].includes(String(a.regularity)) || a.cycle_length === "39_60" || a.cycle_length === "gt60";
  if ((signs >= 2 || (signs >= 1 && irregular)) && !has(a, "conditions", "pcos"))
    out.push({ flag_type: "profile_pcos_signs", severity: "warning", message: "Some of your answers match common signs of PCOS. Only a doctor can diagnose it (usually with a blood test and an ultrasound). A consultation can help you know for sure." });

  if (a.pms_impact === "severe")
    out.push({ flag_type: "profile_pmdd", severity: "warning", message: "Mood changes before your period that hurt your relationships, work or studies can be PMDD, which is treatable. Consider talking to a gynaecologist." });
  return out;
}

/** FIGO System 1 comparison for the cycle card. */
export function figoCheck(cycleLengths: number[], periodLengths: number[]) {
  const rows: { label: string; value: string; normal: string; ok: boolean | null }[] = [];
  if (cycleLengths.length) {
    const lo = Math.min(...cycleLengths), hi = Math.max(...cycleLengths);
    rows.push({ label: "Days between periods", value: lo === hi ? `${lo}` : `${lo}–${hi}`, normal: "24–38", ok: lo >= 24 && hi <= 38 });
  }
  if (periodLengths.length) {
    const hi = Math.max(...periodLengths), lo = Math.min(...periodLengths);
    rows.push({ label: "Days of bleeding", value: lo === hi ? `${lo}` : `${lo}–${hi}`, normal: "up to 8", ok: hi <= 8 });
  }
  if (cycleLengths.length >= 2) {
    const diff = Math.max(...cycleLengths) - Math.min(...cycleLengths);
    rows.push({ label: "Shortest vs longest cycle", value: `${diff} day${diff === 1 ? "" : "s"} apart`, normal: "up to 7–9", ok: diff <= 9 });
  }
  return rows;
}
