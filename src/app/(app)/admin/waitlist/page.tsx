"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { fmtDateTime, todayISO } from "@/lib/dates";
import { AdminGuard } from "@/components/AdminGuard";
import { INTERESTS } from "@/components/Waitlist";
import { Alert, Badge, Button, Card, Empty, PageHeader, Spinner, Stat } from "@/components/ui";

interface Row { id: string; name: string; email: string | null; phone: string | null; interests: string[]; message: string | null; source: string | null; created_at: string }
const LABEL = Object.fromEntries(INTERESTS) as Record<string, string>;

/** People who asked for early access to coming-soon features (contact form). */
function Waitlist() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    supabase().from("waitlist").select("*").order("created_at", { ascending: false }).then(({ data, error }) => {
      if (error) setError(error.message);
      setRows((data ?? []) as Row[]);
    });
  }, []);

  if (!rows) return <Spinner />;
  const list = filter === "all" ? rows : rows.filter((r) => r.interests.includes(filter));

  function downloadCsv() {
    const esc = (v: string | null) => `"${(v ?? "").replaceAll('"', '""')}"`;
    const lines = [["name", "email", "phone", "interests", "message", "source", "created_at"].join(",")]
      .concat(list.map((r) => [esc(r.name), esc(r.email), esc(r.phone), esc(r.interests.join(" ")), esc(r.message), esc(r.source), esc(r.created_at)].join(",")));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    a.download = `ova-cure-early-access-${todayISO()}.csv`;
    a.click();
  }

  return (
    <div className="space-y-7">
      <PageHeader title="Early access list" subtitle="From the coming-soon forms (landing page, PCOS, pregnancy, menopause)."
        action={rows.length > 0 && <Button variant="secondary" onClick={downloadCsv}>Download CSV</Button>} />
      {error && <Alert tone="warning" title="Can't load the list">{error}. Run the migration 20261208000000_health_profile_waitlist.sql in Supabase.</Alert>}
      <div className="grid gap-6 sm:grid-cols-4">
        {INTERESTS.map(([k, l]) => (
          <button key={k} onClick={() => setFilter(filter === k ? "all" : k)} className="text-left">
            <Stat label={l} value={rows.filter((r) => r.interests.includes(k)).length} sub={filter === k ? "showing only these" : "tap to filter"} />
          </button>
        ))}
      </div>
      {list.length ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-left text-base">
            <thead className="bg-ova-50 text-sm uppercase text-ova-800">
              <tr><th className="p-3">Name</th><th className="p-3">Contact</th><th className="p-3">Interested in</th><th className="p-3">Message</th><th className="p-3">When</th></tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id} className="border-t-2 border-ova-50 align-top">
                  <td className="p-3 font-bold text-ova-900">{r.name}<span className="block text-xs font-normal uppercase text-slate-400">{r.source}</span></td>
                  <td className="p-3">{r.email && <a href={`mailto:${r.email}`} className="block text-ova-700 underline">{r.email}</a>}{r.phone}</td>
                  <td className="p-3"><div className="flex flex-wrap gap-1">{r.interests.map((i) => <Badge key={i}>{LABEL[i] ?? i}</Badge>)}</div></td>
                  <td className="max-w-xs p-3 text-slate-700">{r.message}</td>
                  <td className="p-3 text-sm text-slate-500">{fmtDateTime(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <Empty title="No sign-ups yet" text="Entries appear here when someone fills the early-access form." />
      )}
    </div>
  );
}

export default function AdminWaitlistPage() {
  return <AdminGuard><Waitlist /></AdminGuard>;
}
