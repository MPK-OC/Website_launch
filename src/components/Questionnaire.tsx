"use client";
import { useEffect, useState } from "react";
import { isAnswered, toggleMulti, type Answer, type Answers, type Question } from "@/lib/questionnaire";
import { cx } from "@/lib/cx";
import { Glyph, PixelProgress } from "./pixel";
import { Button, Input, Textarea } from "./ui";

/** Big tappable answers (single or multi choice). */
export function OptionList({ question, value, onChange }: { question: Question; value: Answer | undefined; onChange: (v: Answer) => void }) {
  if (question.type === "number") {
    return (
      <div className="flex max-w-56 items-center gap-3">
        <Input type="number" inputMode="decimal" min={question.min} max={question.max} value={value ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} placeholder="—" />
        <span className="font-bold text-ova-800">{question.unit}</span>
      </div>
    );
  }
  if (question.type === "text") {
    return <Textarea value={typeof value === "string" ? value : ""} maxLength={500} onChange={(e) => onChange(e.target.value)} placeholder="e.g. Thyronorm 50 mcg, iron tablets" />;
  }
  const selected = (v: string) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <div className="grid gap-3 p-[3px]" role={question.multi ? "group" : "radiogroup"} aria-label={question.q}>
      {question.options?.map(([v, label]) => {
        const on = selected(v);
        return (
          <button key={v} type="button" role={question.multi ? "checkbox" : "radio"} aria-checked={on}
            onClick={() => onChange(question.multi ? toggleMulti(value, v) : v)}
            className={cx("flex w-full items-center gap-3 px-4 py-3 text-left text-base px-frame",
              on ? "bg-ova-600 text-white [--px-ink:var(--color-ova-900)]" : "bg-white text-ova-900 [--px-ink:var(--color-ova-200)] hover:bg-ova-50 hover:[--px-ink:var(--color-ova-500)]")}>
            <span className={cx("grid size-5 shrink-0 place-items-center", !question.multi && "!rounded-full", on ? "bg-white text-ova-700" : "bg-ova-100")}>
              {on && <Glyph name="check" className="h-2.5 w-3" />}
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}

/** One question per screen. Single-choice answers move on by themselves. */
export function QuickQuiz({ questions, answers, setAnswer, onDone, finishLabel = "See my summary" }: {
  questions: readonly Question[]; answers: Answers; setAnswer: (k: string, v: Answer) => void; onDone: () => void; finishLabel?: string;
}) {
  const [i, setI] = useState(0);
  const [advancing, setAdvancing] = useState(false);
  const q = questions[i];
  const last = i === questions.length - 1;
  const next = () => (last ? onDone() : setI((x) => x + 1));

  useEffect(() => {
    if (!advancing) return;
    const t = setTimeout(() => { setAdvancing(false); next(); }, 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [advancing]);

  if (!q) return null;
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <PixelProgress value={i + 1} total={questions.length} className="flex-1" />
        <span className="text-sm font-medium text-slate-500">{i + 1} of {questions.length}</span>
      </div>
      <div key={q.key} className="anim-rise">
        {q.why && <p className="mb-3 inline-block !rounded-full bg-blush-50 px-3 py-1 text-sm font-medium text-blush-700">{q.why}</p>}
        <h2 className="text-xl font-bold leading-snug text-ova-900 sm:text-2xl">{q.q}</h2>
        {q.help && <p className="mt-2 text-base text-slate-600">{q.help}</p>}
      </div>
      <OptionList question={q} value={answers[q.key]} onChange={(v) => {
        setAnswer(q.key, v);
        if (!q.multi && q.type !== "number" && q.type !== "text") setAdvancing(true);
      }} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {i > 0 && <Button variant="ghost" onClick={() => setI(i - 1)}><Glyph name="left" />Back</Button>}
          <Button variant="ghost" onClick={next}>Skip</Button>
        </div>
        {(q.multi || last || q.type) && (
          <Button onClick={next} disabled={!isAnswered(answers[q.key]) && !last}>{last ? finishLabel : "Next"} <Glyph name="play" /></Button>
        )}
      </div>
    </div>
  );
}
