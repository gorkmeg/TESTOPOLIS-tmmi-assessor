"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Map, ScrollText, Users, BarChart3, Settings, Sparkles } from "lucide-react";
import { useGame } from "./GameProvider";
import { completedCount } from "@/game/progression";
import { MISSION_ORDER } from "@/data/missions";

const NAV = [
  { href: "/campus/", label: "Map", icon: Map },
  { href: "/missions/", label: "Missions", icon: ScrollText },
  { href: "/team/", label: "Team", icon: Users },
  { href: "/reports/", label: "Reports", icon: BarChart3 },
];

export function Shell({ children, title }: { children: React.ReactNode; title?: string }) {
  const { state } = useGame();
  const pathname = usePathname();
  const done = completedCount(state);

  return (
    <div className="paper-ground flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b-2 border-navy bg-paper-2">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2">
          <Link href="/" className="font-display text-lg font-extrabold tracking-tight">
            TESTOPOLIS
          </Link>
          {title && <span className="hidden text-sm text-muted sm:inline">/ {title}</span>}
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden font-mono sm:inline" title="Learner code">
              {state.learnerCode ?? "—"}
            </span>
            <span className="flex items-center gap-1 rounded-sm border-2 border-navy bg-sun px-2 py-0.5 font-bold" title="Experience points (game reward)">
              <Sparkles size={14} strokeWidth={2} aria-hidden /> {state.rewards.xp} XP
            </span>
            <span className="rounded-sm border-2 border-navy bg-sky px-2 py-0.5 font-bold" title="Chapters completed">
              {done}/{MISSION_ORDER.length}
            </span>
            <Link href="/settings/" aria-label="Settings and help" className="rounded-sm p-1 hover:bg-sky-2">
              <Settings size={20} strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4">{children}</main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-navy bg-paper-2">
        <ul className="mx-auto grid max-w-md grid-cols-4">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname?.startsWith(href.replace(/\/$/, ""));
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 py-2 text-xs font-bold ${active ? "text-purple-ink" : "text-navy"}`}
                >
                  <span className={`rounded-sm px-3 py-0.5 ${active ? "bg-[#e6defa] outline-2 outline-navy" : ""}`}>
                    <Icon size={20} strokeWidth={1.75} aria-hidden />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

/** Wait for the save to load before rendering state-dependent screens (avoids hydration flicker). */
export function WhenReady({ children }: { children: React.ReactNode }) {
  const { ready } = useGame();
  if (!ready) return <p className="p-8 text-center text-muted">Loading NOVA campus…</p>;
  return <>{children}</>;
}
