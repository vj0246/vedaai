"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { useAssignmentStore } from "@/store/assignmentStore";

const NAV = [
  { label: "Home",               href: "/",            icon: IcoHome },
  { label: "My Groups",          href: "/groups",       icon: IcoGroups },
  { label: "Assignments",        href: "/assignments",  icon: IcoAssignments },
  { label: "AI Teacher's Toolkit", href: "/toolkit",   icon: IcoToolkit },
  { label: "My Library",         href: "/library",      icon: IcoLibrary },
];

export function Sidebar() {
  const pathname    = usePathname();
  const assignments = useAssignmentStore((s) => s.assignments);
  const count       = assignments.length;

  return (
    <aside className="fixed inset-y-0 left-0 w-[224px] bg-white border-r border-gray-200 flex flex-col z-30">
      {/* Logo */}
      <div className="px-5 pt-5 pb-4 flex-shrink-0">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center shadow-sm">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-semibold text-[15px] text-gray-900 tracking-tight">VedaAI</span>
        </Link>
      </div>

      {/* CTA */}
      <div className="px-4 mb-3 flex-shrink-0">
        <Link href="/assignments/create"
          className="flex items-center justify-center gap-2 w-full py-2.5 bg-gray-900 text-white text-[13px] font-medium rounded-full hover:bg-gray-700 transition-colors active:scale-[0.98]">
          <span className="text-[17px] leading-none font-light">+</span>
          Create Assignment
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = href === "/"
            ? pathname === "/"
            : pathname.startsWith(href);
          return (
            <Link key={href} href={href}
              className={clsx("nav-item", active && "active")}>
              <Icon />
              <span className="flex-1 truncate">{label}</span>
              {label === "Assignments" && count > 0 && (
                <span className="ml-auto bg-brand text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="flex-shrink-0 border-t border-gray-100">
        <div className="px-3 py-1.5">
          <button className="nav-item w-full">
            <IcoSettings />
            Settings
          </button>
        </div>
        <div className="px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-light border border-brand-border flex items-center justify-center flex-shrink-0">
            <span className="text-brand text-xs font-bold">D</span>
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-gray-900 truncate">Delhi Public School</p>
            <p className="text-[11px] text-gray-500 truncate">Bokaro Steel City</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

/* ── Icons ─────────────────────────────────────────────────────────────────── */
function IcoHome() {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
    <path d="M3 9.5L10 3l7 6.5M5 8v8.5h4v-4h2v4h4V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}
function IcoGroups() {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
    <circle cx="7" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
    <circle cx="13.5" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M1 17c0-2.8 2.5-4.5 6-4.5M19 17c0-2.8-2.5-4.5-6-4.5M13 17c0-2.8-2.5-4.5-6-4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
  </svg>;
}
function IcoAssignments() {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
    <rect x="3" y="2" width="14" height="16" rx="2" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
  </svg>;
}
function IcoToolkit() {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
    <path d="M10 18a8 8 0 100-16 8 8 0 000 16z" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M10 6.5v4l2.5 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
  </svg>;
}
function IcoLibrary() {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
    <path d="M3 17V3.5M7.5 17V3.5M12 17V7l6-2.5V17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}
function IcoSettings() {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
    <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M10 3v1.5M10 15.5V17M3 10h1.5M15.5 10H17M5.1 5.1l1.1 1.1M13.8 13.8l1.1 1.1M5.1 14.9l1.1-1.1M13.8 6.2l1.1-1.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
  </svg>;
}
