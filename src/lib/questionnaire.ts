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
  /** Follow-up questions only: shown above the question, e.g. "Because you mentioned acne". */
  why?: string;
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
// Exercise and diet: asked at sign-up and editable later in the health profile.
// Activity level, training load and eating pattern all change cycles (PCOS guideline 2023:
// regular activity; low energy availability can pause periods; iron intake with heavy flow).
// ---------------------------------------------------------------------------
const EXERCISE_Q: Question = {
  key: "exercise",
  q: "On how many days a week do you move for 30 minutes or more?",
  help: "Brisk walking, yoga, gym, dance and sports all count.",
  options: [["0", "None"], ["1_2", "1–2 days"], ["3_4", "3–4 days"], ["5plus", "5 or more"]],
};
const EXERCISE_TYPE_Q: Question = {
  key: "exercise_type",
  q: "What kind of exercise do you do?",
  multi: true,
  options: [
    ["walk", "Walking"],
    ["yoga", "Yoga or stretching"],
    ["strength", "Gym or weights"],
    ["cardio", "Running, cycling or HIIT"],
    ["sport", "Sports, dance or swimming"],
  ],
};
const DIET_Q: Question = {
  key: "diet",
  q: "What do you eat?",
  options: [["veg", "Vegetarian"], ["egg", "Eggetarian"], ["nonveg", "Non-vegetarian"], ["vegan", "Vegan"]],
};
const EATING_Q: Question = {
  key: "eating_habits",
  q: "Do any of these sound like your usual week?",
  help: "No judgement. Food shows up in your cycle, so it helps to know.",
  multi: true,
  options: [
    ["skip_meals", "I often skip breakfast or other meals"],
    ["outside", "Outside, fried or packaged food most days"],
    ["sugar", "Sweets, sugary tea or cold drinks most days"],
    ["dieting", "I am dieting or fasting often"],
    ["cravings", "Strong cravings before my period"],
    ["none", "None of these"],
  ],
};

// ---------------------------------------------------------------------------
// Quick questions at sign-up (~3 minutes, each one skippable)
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
  EXERCISE_Q,
  DIET_Q,
  EATING_Q,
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
      EXERCISE_Q,
      EXERCISE_TYPE_Q,
      { key: "stress", q: "How stressed have you felt in the last month?", options: [["low", "Hardly"], ["some", "Sometimes"], ["often", "Often"], ["always", "Almost all the time"]] },
      DIET_Q,
      EATING_Q,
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
// Follow-up questions: asked only when an earlier answer calls for them, the way a
// gynaecologist takes a history (site and timing of acne, character of pain, what changed
// before cycles became irregular, and so on).
// ---------------------------------------------------------------------------
interface FollowUp extends Question { when: (a: Answers) => boolean; after: string }

const concern = (a: Answers, v: string) => a.main_reason === "problem" && has(a, "concerns", v);
const profileQ = (key: string) => PROFILE_SECTIONS.flatMap((s) => s.questions).find((q) => q.key === key)!;
const irregularAns = (a: Answers) => ["irregular", "missed", "none"].includes(String(a.regularity));
const strongPain = (a: Answers) => a.pain === "strong" || a.pain === "disabling";
const active = (a: Answers) => typeof a.exercise === "string" && a.exercise !== "0";
const heavyAns = (a: Answers) => a.pad_change === "1_2" || a.pad_change === "lt1";

const FOLLOW_UPS: readonly FollowUp[] = [
  {
    key: "acne_where", after: "body_signs", why: "Because you mentioned acne",
    when: (a) => concern(a, "acne") || has(a, "body_signs", "acne"),
    q: "Where do you mostly get the pimples?",
    help: "The location tells a doctor a lot about the cause.",
    options: [["jaw", "Jawline, chin or neck"], ["face", "Cheeks or forehead"], ["body", "Back or chest"], ["all", "All over"]],
  },
  {
    key: "acne_timing", after: "body_signs", why: "Because you mentioned acne",
    when: (a) => concern(a, "acne") || has(a, "body_signs", "acne"),
    q: "Do they flare up at a particular time?",
    options: [["before", "In the week before my period"], ["during", "During my period"], ["always", "They are always there"], ["random", "No pattern I can see"]],
  },
  {
    key: "longest_gap", after: "regularity", why: "Because your periods are not regular",
    when: (a) => irregularAns(a) || concern(a, "irregular"),
    q: "In the last year, what is the longest you have gone without a period?",
    options: [["lt35", "Less than 35 days"], ["35_60", "35 to 60 days"], ["60_90", "2 to 3 months"], ["gt90", "More than 3 months"], ["unsure", "Not sure"]],
  },
  {
    key: "recent_changes", after: "regularity", why: "Because your periods are not regular", multi: true,
    when: (a) => irregularAns(a) || concern(a, "irregular"),
    q: "Did anything change in the months before they became irregular?",
    help: "Cycles respond to what is happening in the rest of your life.",
    options: [
      ["stress", "A lot of stress (exams, work, family)"], ["weight_gain", "I gained weight"], ["weight_loss", "I lost weight or was dieting"],
      ["exercise", "Much more exercise than before"], ["sleep", "Night shifts or badly disturbed sleep"], ["medicine", "A new medicine or pill"],
      ["always", "They have always been like this"], ["none", "None of these"],
    ],
  },
  {
    key: "pain_timing", after: "pain", why: "Because your pain is strong",
    when: (a) => strongPain(a) || concern(a, "pain"),
    q: "When does the pain usually start?",
    options: [["before", "A day or two before bleeding starts"], ["first", "With the first day or two of bleeding"], ["throughout", "It lasts the whole period"], ["between", "I also get it between periods"]],
  },
  { ...profileQ("pain_where"), after: "pain", why: "Because your pain is strong", when: (a) => strongPain(a) || concern(a, "pain") },
  {
    key: "pain_trend", after: "pain", why: "Because your pain is strong",
    when: (a) => strongPain(a) || concern(a, "pain"),
    q: "Has the pain changed over the years?",
    options: [["same", "It has been about the same since my first periods"], ["worse", "It is getting worse with time"], ["new", "It started in the last year or two"], ["unsure", "Not sure"]],
  },
  { ...profileQ("heavy_signs"), after: "pad_change", why: "Because your flow sounds heavy", when: (a) => heavyAns(a) || concern(a, "heavy") },
  {
    key: "spotting_freq", after: "spotting", why: "Because you mentioned spotting",
    when: (a) => ["between", "after_sex", "both"].includes(String(a.spotting)),
    q: "How often has this happened?",
    options: [["once", "Once"], ["few", "A few times"], ["most", "Most months"]],
  },
  {
    key: "hair_onset", after: "body_signs", why: "Because you mentioned hair changes",
    when: (a) => concern(a, "hair") || has(a, "body_signs", "hair_growth") || has(a, "body_signs", "hair_thinning"),
    q: "When did you first notice the hair changes?",
    options: [["teens", "Since my teens"], ["gradual", "Slowly, over the last few years"], ["sudden", "Quite suddenly, in the last year"]],
  },
  {
    key: "mood_timing", after: "body_signs", why: "Because you mentioned mood swings",
    when: (a) => concern(a, "mood"),
    q: "When do the mood changes usually hit?",
    options: [["before", "The week or so before my period, then they lift"], ["during", "During my period"], ["all", "Most of the month"], ["unsure", "I have not noticed a pattern"]],
  },
  { ...profileQ("pms_impact"), after: "body_signs", why: "Because you mentioned mood swings", when: (a) => concern(a, "mood") },
  {
    key: "weight_change", after: "body_signs", why: "Because you mentioned weight",
    when: (a) => concern(a, "weight") || has(a, "body_signs", "weight"),
    q: "What has your weight done in the last 6 months?",
    options: [["gain_fast", "Gone up by 5 kg or more"], ["gain_slow", "Crept up slowly"], ["loss", "Dropped without my trying"], ["updown", "Up and down"], ["same", "About the same"]],
  },
  { ...EXERCISE_TYPE_Q, after: "exercise", why: "Because you exercise", when: (a) => active(a) },
  {
    key: "exercise_period", after: "exercise", why: "Because you exercise",
    when: (a) => active(a),
    q: "What happens to your exercise during your period?",
    options: [["same", "I carry on as usual"], ["lighter", "I switch to something lighter"], ["stop", "I stop until it is over"], ["pain", "I cannot, because of pain or heavy flow"]],
  },
  {
    key: "exercise_barrier", after: "exercise", why: "Because you are not exercising right now",
    when: (a) => a.exercise === "0",
    q: "What mostly gets in the way?",
    options: [["time", "No time"], ["tired", "Too tired"], ["pain", "Pain or heavy periods"], ["start", "I do not know where to start"], ["dislike", "I do not enjoy it"]],
  },
  {
    key: "diet_weight_loss", after: "eating_habits", why: "Because you mentioned dieting",
    when: (a) => has(a, "eating_habits", "dieting") || has(a, "eating_habits", "skip_meals"),
    q: "Have you lost weight in the last 6 months?",
    options: [["no", "No"], ["little", "A little (under 5 kg)"], ["lot", "5 kg or more"], ["unsure", "Not sure"]],
  },
  {
    key: "ttc_duration", after: "contraception", why: "Because you are planning a pregnancy",
    when: (a) => concern(a, "ttc"),
    q: "How long have you been trying to conceive?",
    options: [["not_yet", "Not started yet"], ["lt6", "Less than 6 months"], ["6_12", "6 to 12 months"], ["gt12", "More than a year"]],
  },
];

export const FOLLOW_UP_QUESTIONS: readonly Question[] = FOLLOW_UPS;

/** The sign-up question list for this person: the core questions, each followed by any follow-ups her answers call for. */
export function buildQuiz(a: Answers, knowsCycleLength: boolean): Question[] {
  const out: Question[] = [];
  for (const q of QUICK_QUESTIONS) {
    if (q.key === "cycle_length" && knowsCycleLength) continue;
    out.push(q);
    for (const f of FOLLOW_UPS) if (f.after === q.key && f.when(a)) out.push(f);
  }
  return out;
}

export interface Insight { title: string; text: string; tone: "good" | "note" }

/** Plain-language observations for the summary, the way a doctor would reflect a history back. Not a diagnosis. */
export function insights(a: Answers, cycle: { allUsual: boolean; cycles: number }): Insight[] {
  const out: Insight[] = [];
  if (a.acne_where === "jaw" || a.acne_timing === "before")
    out.push({ tone: "note", title: "Your acne follows a hormonal pattern", text: `Pimples ${[a.acne_where === "jaw" && "along the jawline and chin", a.acne_timing === "before" && "that flare in the week before your period"].filter(Boolean).join(" ")} are the kind doctors link to hormones rather than skincare alone. That usually means they can be treated from the inside too.` });
  if (a.pain_trend === "worse" || a.pain_trend === "new" || a.pain_timing === "throughout" || a.pain_timing === "between")
    out.push({ tone: "note", title: "This is more than ordinary cramps", text: "Pain that is getting worse over the years, started recently, or lasts well beyond the first two days is a pattern gynaecologists take seriously. They usually check for conditions such as endometriosis or adenomyosis." });
  else if (a.pain_trend === "same" && (a.pain_timing === "first" || a.pain_timing === "before"))
    out.push({ tone: "good", title: "Your pain has the common pattern", text: "Pain that has been the same since your first periods and peaks in the first day or two is the most common kind. It is treatable: anti-inflammatory painkillers work best when started at the first sign, not once the pain has built up." });
  const ch = list(a.recent_changes);
  if (ch.includes("stress") || ch.includes("weight_loss") || ch.includes("weight_gain") || ch.includes("exercise") || ch.includes("sleep")) {
    const what = [ch.includes("stress") && "stress", (ch.includes("weight_loss") || ch.includes("weight_gain")) && "a change in weight", ch.includes("exercise") && "more exercise", ch.includes("sleep") && "disturbed sleep"].filter(Boolean).join(", ");
    out.push({ tone: "note", title: "There may be a trigger", text: `Your cycles changed around the time of ${what}. The brain signals that run the cycle are sensitive to exactly these things, and periods often settle once they do. Tracking will show whether that happens.` });
  }
  if (a.mood_timing === "before")
    out.push({ tone: "note", title: "Your mood follows your cycle", text: "Mood changes that arrive in the week before your period and lift once bleeding starts are the classic premenstrual pattern. Logging your mood daily for two cycles is how doctors confirm it, and Ova Cure will show you the pattern." });
  else if (a.mood_timing === "all")
    out.push({ tone: "note", title: "This may not be your cycle", text: "Low or unsteady mood through most of the month is less likely to be caused by your cycle. It deserves attention in its own right, and a doctor can help with that too." });
  if (a.weight_change === "loss" || (a.weight_change === "gain_fast" && irregularAns(a)))
    out.push({ tone: "note", title: "Worth a thyroid check", text: "A clear change in weight together with cycle changes is a combination doctors usually investigate with a simple blood test for thyroid and other hormones." });
  if (a.hair_onset === "sudden")
    out.push({ tone: "note", title: "Sudden hair changes should be checked soon", text: "Hair changes that came on quickly are looked at sooner than slow ones, usually with a hormone blood test." });
  if (a.ttc_duration === "gt12")
    out.push({ tone: "note", title: "Time for a fertility check", text: "After a year of trying (six months if you are over 35), doctors recommend a check-up for both partners. It is a routine first step, not bad news." });
  if (a.spotting_freq === "most")
    out.push({ tone: "note", title: "Regular spotting needs a look", text: "Bleeding between periods that happens most months should be examined, even when it is light." });
  // --- exercise and diet
  const hardTraining = a.exercise === "5plus" && (has(a, "exercise_type", "cardio") || has(a, "exercise_type", "strength") || has(a, "exercise_type", "sport"));
  const eatingLittle = has(a, "eating_habits", "dieting") || a.diet_weight_loss === "lot";
  const pcosPicture = has(a, "conditions", "pcos") || has(a, "body_signs", "weight") || has(a, "body_signs", "dark_patches");
  if (irregularAns(a) && (hardTraining || eatingLittle))
    out.push({ tone: "note", title: "Your body may be short of fuel", text: `${hardTraining && eatingLittle ? "Training hard while eating less" : hardTraining ? "Training hard most days" : "Dieting, fasting or losing weight quickly"} can make the body pause periods to save energy. Doctors ask about this first, because cycles usually return once food and training are back in balance.` });
  else if (a.exercise === "0" && (pcosPicture || irregularAns(a)))
    out.push({ tone: "note", title: "Movement is part of the treatment", text: `For irregular cycles and PCOS, regular activity is one of the first things doctors prescribe, because it helps the body use insulin better. ${a.exercise_barrier === "pain" ? "Since pain or heavy flow holds you back, that is worth raising with a doctor first." : "A 30-minute brisk walk on most days is enough to start."}` });
  else if (active(a) && a.exercise !== "1_2" && !irregularAns(a))
    out.push({ tone: "good", title: "Your activity is working for you", text: "Moving on three or more days a week is linked to lighter cramps, steadier mood before periods and more regular cycles." });
  if ((a.diet === "veg" || a.diet === "vegan") && (heavyAns(a) || has(a, "conditions", "anaemia")))
    out.push({ tone: "note", title: "Keep an eye on iron", text: "Heavier periods use up iron, and plant foods give less of it. Dal, chana, spinach, dates and jaggery help, more so with lemon or amla. A haemoglobin test will tell you whether you need a supplement." });
  if (has(a, "eating_habits", "sugar") && pcosPicture)
    out.push({ tone: "note", title: "Sugar matters more for you", text: "With the signs you mentioned, the body often handles sugar less well. Cutting down sweet drinks and sweets is one of the changes doctors see help most." });
  if (cycle.allUsual && cycle.cycles >= 1 && !out.some((i) => i.tone === "note"))
    out.push({ tone: "good", title: "Your cycle looks healthy", text: "Your cycle length, bleeding days and regularity are all inside the range gynaecologists consider usual." });
  return out;
}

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
