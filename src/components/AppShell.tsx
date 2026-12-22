"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ClipboardList, HeartPulse, Home, LayoutDashboard, Mail, Newspaper, Shield, CalendarCheck, Users } from "lucide-react";
import { useUser } from "./UserProvider";
import { Logo } from "./Logo";
import { PixelIcon, type IconName } from "./pixel";
import { cx, Spinner } from "./ui";
import { supabase } from "@/lib/supabase";

type Icon = { pixel: IconName } | { lucide: React.ComponentType<{ className?: string }> };
type Item = { href: string; label: string } & Icon;

const USER_NAV: Item[] = [
  { href: "/dashboard", label: "Home", pixel: "home" },
  { href: "/tracker", label: "Period tracker", pixel: "calendar" },
  { href: "/consult", label: "Consult a gynae", pixel: "consult" },
  { href: "/appointments", label: "My appointments", pixel: "appointments" },
  { href: "/learn", label: "Learn", pixel: "learn" },
  { href: "/records", label: "Health records", pixel: "records" },
  { href: "/profile", label: "Profile & privacy", pixel: "profile" },
];
const SOON_NAV: Item[] = [
  { href: "/pcod", label: "PCOS / PCOD", pixel: "leaf" },
  { href: "/pregnancy", label: "Pregnancy", pixel: "sprout" },
  { href: "/menopause", label: "Menopause", pixel: "flower" },
];
const DOCTOR_NAV: Item[] = [
  { href: "/doctor", label: "Doctor dashboard", lucide: HeartPulse },
  { href: "/doctor/availability", label: "Availability", lucide: ClipboardList },
];
const ADMIN_NAV: Item[] = [
  { href: "/admin", label: "Overview", lucide: LayoutDashboard },
  { href: "/admin/doctors", label: "Doctor verification", lucide: Shield },
  { href: "/admin/appointments", label: "Appointments", lucide: CalendarCheck },
  { href: "/admin/waitlist", label: "Early access list", lucide: Mail },
  { href: "/admin/content", label: "Content", lucide: Newspaper },
  { href: "/admin/users", label: "Users", lucide: Users },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, signOut } = useUser();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(path)}`);
    else if (profile && !profile.onboarded_at && profile.role === "user" && !path.startsWith("/doctor")) router.replace("/onboarding");
  }, [loading, user, profile, path, router]);

  useEffect(() => {
    if (!user) return;
    supabase().from("notifications").select("id", { count: "exact", head: true })
      .eq("user_id", user.id).is("read_at", null).lte("scheduled_for", new Date().toISOString())
      .then(({ count }) => setUnread(count ?? 0));
  }, [user, path]);

  useEffect(() => setOpen(false), [path]);

  if (loading || !user || !profile) return <Spinner />;

  const isActive = (href: string) =>
    href === "/doctor" || href === "/admin" ? path === href : path === href || path.startsWith(href + "/");

  const section = (title: string | null, items: Item[], soon = false) => (
    <div className="mb-5">
      {title && <p className="mb-2 px-3 text-xs font-bold uppercase tracking-[0.15em] text-ova-400">{title}</p>}
      {items.map((it) => {
        const active = isActive(it.href);
        return (
          <Link key={it.href} href={it.href}
            className={cx("mb-0.5 flex items-center gap-3 px-3 py-2 text-base font-semibold",
              active ? "!rounded-full bg-ova-900 text-white" : soon ? "text-ova-900/55 hover:bg-ova-50" : "text-ova-900 hover:bg-ova-100")}>
            {"pixel" in it ? <PixelIcon name={it.pixel} /> : <it.lucide className="size-5" />}
            <span className="flex-1">{it.label}</span>
            {soon && <PixelIcon name="lock" className="size-3 opacity-60" />}
          </Link>
        );
      })}
    </div>
  );

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        {profile.role === "admin" && section("Admin", ADMIN_NAV)}
        {profile.role === "doctor" && section("Doctor portal", DOCTOR_NAV)}
        {section(profile.role === "user" ? null : "My health", USER_NAV)}
        {section("Coming soon", SOON_NAV, true)}
        {profile.role === "user" && (
          <Link href="/doctor" className="mx-1 mb-4 block bg-ova-50 p-3 text-sm text-ova-800 hover:bg-ova-100">
            Are you a gynaecologist? <span className="font-bold">Join Ova Cure</span>
          </Link>
        )}
      </div>
      <div className="border-t border-ova-100 pt-3">
        <p className="truncate px-3 text-base font-bold text-ova-900">{profile.full_name || "Welcome"}</p>
        <p className="truncate px-3 text-sm text-slate-500">{profile.phone ? `+${profile.phone}` : profile.email}</p>
        {/* the logo also goes there, but a named link is easier to find */}
        <Link href="/" className="mt-2 flex w-full items-center gap-3 px-3 py-2 text-base font-semibold text-slate-600 hover:bg-ova-50">
          <Home className="size-5" /> Home page
        </Link>
        <button onClick={signOut} className="flex w-full items-center gap-3 px-3 py-2 text-base font-semibold text-slate-600 hover:bg-ova-50">
          <PixelIcon name="logout" /> Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-ova-900/10 bg-[#f6efe9] !rounded-none p-4 lg:flex">
        <div className="mb-6 px-2"><Logo /></div>
        {nav}
      </aside>

      {open && (
        <div className="no-print fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ova-900/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-ova-100 bg-white p-4">
            <div className="mb-6 flex items-center justify-between px-2">
              <Logo />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="p-1 text-ova-900"><PixelIcon name="close" /></button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-ova-900/10 bg-cream/90 px-4 py-3 backdrop-blur-sm lg:px-8">
          <div className="flex items-center gap-3">
            <button className="p-1 text-ova-900 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><PixelIcon name="menu" /></button>
            <span className="lg:hidden"><Logo size="sm" /></span>
          </div>
          <Link href="/notifications" className="relative p-2 text-ova-800 hover:bg-ova-100" aria-label="Notifications">
            <PixelIcon name="bell" />
            {unread > 0 && <span className="absolute right-0 top-0 grid size-5 place-items-center bg-blush-500 text-xs font-bold text-white">{unread}</span>}
          </Link>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 lg:px-8 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
