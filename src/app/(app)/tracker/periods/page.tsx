"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTracker } from "@/lib/useTracker";
import { supabase, track } from "@/lib/supabase";
import { addDays, diffDays, fmtDate } from "@/lib/dates";
import type { PeriodRow } from "@/lib/cycle";
import { useUser } from "@/components/UserProvider";
import { PeriodEntry, periodEnd, type PeriodDraft } from "@/components/PeriodPicker";
import { Glyph } from "@/components/pixel";
import { Alert, Button, Card, Empty, PageHeader, Spinner } from "@/components/ui";

type Editing = { id: string | null; draft: PeriodDraft | null };

function PeriodsManager() {
  const { user } = useUser();
  const t = useTracker();
  const params = useSearchParams();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toDraft = (p: PeriodRow): PeriodDraft => ({
    start: p.start_date,
    len: p.end_date ? diffDays(p.start_date, p.end_date) + 1 : Math.max(1, diffDays(p.start_date, t.today) + 1),
  });

  // Open the editor from ?edit=<start date> (calendar "Edit"), or straight away when there is nothing yet.
  const editParam = params.get("edit");
  useEffect(() => {
    if (t.loading || editing) return;
    const p = editParam ? t.periods.find((x) => x.start_date === editParam) : null;
    if (p) setEditing({ id: p.id ?? null, draft: toDraft(p) });
    else if (!t.periods.length) setEditing({ id: null, draft: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t.loading, editParam]);

  if (t.loading) return <Spinner />;
  const newestFirst = [...t.periods].sort((a, b) => b.start_date.localeCompare(a.start_date));
  const others = (exceptId: string | null) => t.periods.filter((p) => p.id !== exceptId).map(toDraft);

  async function save() {
    if (!editing?.draft) return;
    setBusy(true);
    setError(null);
    const d = editing.draft;
    const end = periodEnd(d) >= t.today ? null : periodEnd(d);
    const sb = supabase();
    const res = editing.id
      ? await sb.from("periods").update({ start_date: d.start, end_date: end }).eq("id", editing.id)
      : await sb.from("periods").insert({ user_id: user!.id, start_date: d.start, end_date: end });
    setBusy(false);
    if (res.error) return setError(/duplicate|unique/i.test(res.error.message) ? "There's already a period starting on that day." : res.error.message);
    track(editing.id ? "period_edited" : "period_added", { backdated: true });
    setEditing(null);
    await t.reload();
  }
  async function remove() {
    if (!editing?.id) return;
    setBusy(true);
    await supabase().from("periods").delete().eq("id", editing.id);
    setBusy(false);
    setConfirmDelete(false);
    setEditing(null);
    await t.reload();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Past periods" subtitle="Add, fix or remove a period. Your predictions update straight away."
        action={!editing && <Button onClick={() => setEditing({ id: null, draft: null })}><Glyph name="plus" />Add a period</Button>} />

      {editing && (
        <Card className="space-y-5">
          <div>
            <h2 className="font-display text-sm leading-relaxed text-ova-900">{editing.id ? "Edit period" : "Add a period"}</h2>
            <p className="mt-2 text-base text-slate-600">Tap the first day, then set how many days it lasted. Use the month buttons to jump back.</p>
          </div>
          <PeriodEntry value={editing.draft} onChange={(draft) => setEditing({ ...editing, draft })} today={t.today}
            others={others(editing.id)} minDate={addDays(t.today, -730)} maxDate={t.today} focus={editing.draft?.start ?? t.today} />
          {error && <Alert tone="urgent">{error}</Alert>}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => { setEditing(null); setConfirmDelete(false); setError(null); }}>Cancel</Button>
              {editing.id && !confirmDelete && <Button variant="ghost" className="text-rose-700" onClick={() => setConfirmDelete(true)}>Delete</Button>}
            </div>
            <Button disabled={!editing.draft} loading={busy} onClick={save}>Save period <Glyph name="play" /></Button>
          </div>
          {confirmDelete && (
            <Alert tone="urgent" title="Delete this period?">
              <p>This removes it from your history and predictions. It can&apos;t be undone, but you can add it again.</p>
              <div className="mt-3 flex gap-4">
                <Button variant="danger" loading={busy} onClick={remove}>Yes, delete</Button>
                <Button variant="secondary" onClick={() => setConfirmDelete(false)}>Keep it</Button>
              </div>
            </Alert>
          )}
        </Card>
      )}

      {newestFirst.length ? (
        <div className="space-y-4 p-[3px]">
          {newestFirst.map((p, i) => {
            const older = newestFirst[i + 1];
            const cycle = older ? diffDays(older.start_date, p.start_date) : null;
            const len = p.end_date ? diffDays(p.start_date, p.end_date) + 1 : null;
            return (
              <div key={p.id ?? p.start_date} className="flex flex-wrap items-center gap-4 bg-white p-4 px-frame [--px-ink:var(--color-ova-200)]">
                <span className="h-10 w-2 bg-blush-500" />
                <div className="flex-1">
                  <p className="text-lg font-bold text-ova-900">
                    {fmtDate(p.start_date, { day: "numeric", month: "short", year: "numeric" })} → {p.end_date ? fmtDate(p.end_date, { day: "numeric", month: "short" }) : "ongoing"}
                  </p>
                  <p className="text-base text-slate-600">
                    {len ? `${len} day${len > 1 ? "s" : ""}` : "Still going"}{cycle ? ` · ${cycle}-day cycle before this` : ""}
                  </p>
                </div>
                <Button variant="secondary" className="py-1.5 text-sm" onClick={() => { setEditing({ id: p.id ?? null, draft: toDraft(p) }); setConfirmDelete(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</Button>
              </div>
            );
          })}
        </div>
      ) : (
        !editing && <Empty title="No periods yet" text="Add the ones you remember. Even one is enough to start predictions." />
      )}
    </div>
  );
}

export default function PeriodsPage() {
  return <Suspense fallback={<Spinner />}><PeriodsManager /></Suspense>;
}
