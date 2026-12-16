"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Gamepad2, Map as MapIcon, ScrollText, Settings, Sparkles, Users } from "lucide-react";
import { useGame } from "@/components/game/GameProvider";
import { WhenReady } from "@/components/game/Shell";
import { completedCount } from "@/game/progression";
import { MISSION_ORDER } from "@/data/missions";
import { FOCUS, PANEL } from "./ui";

const NAV = [
  { href: "/campus/", label: "Map", icon: MapIcon },
  { href: "/missions/", label: "Missions", icon: ScrollText },
  { href: "/team/", label: "Team", icon: Users },
  { href: "/reports/", label: "Reports", icon: BarChart3 },
];

/**
 * Page frame for full-page screens, in the campus HUD language: a sunlit sky ground,
 * a floating navy top bar (wordmark, XP, chapters, settings) and a floating bottom nav.
 * Both bars are hidden in print.
 */
export function ScreenFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#d3e2ee] text-navy print:bg-white">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[44rem] bg-[linear-gradient(180deg,#b9d4ea_0%,#d3e2ee_100%)] print:hidden" />
      <div aria-hidden className="pointer-events-none absolute top-24 right-[8%] size-28 rounded-full bg-[#f7d27c] sm:size-40 print:hidden" />
      <div aria-hidden className="pointer-events-none absolute top-[7.5rem] right-[calc(8%+1rem)] size-20 rounded-full bg-[#fbe3a8] sm:top-[7rem] sm:right-[calc(8%+1.75rem)] sm:size-24 print:hidden" />

      <TopBar title={title} />

      <main id="main" className="relative z-10 pb-36 print:pb-0">
        <WhenReady>{children}</WhenReady>
      </main>

      <BottomNav />
    </div>
  );
}

function TopBar({ title }: { title: string }) {
  const { state, ready } = useGame();
  const done = completedCount(state);
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4 print:static print:hidden">
      <div className={`${PANEL} mx-auto flex max-w-[1400px] items-center gap-3 py-2 pr-2 pl-4 sm:gap-5 sm:pl-5`}>
        <Link href="/" className={`group shrink-0 rounded-md ${FOCUS}`} aria-label="TESTOPOLIS main menu">
          <span className="block font-display text-[1.35rem] leading-none font-extrabold tracking-[0.01em] sm:text-[1.6rem]">TESTOPOLIS</span>
          <span aria-hidden className="mt-1.5 block h-[4px] w-10 rounded-full bg-sun transition-[width] duration-500 group-hover:w-full" />
        </Link>
        <span className="hidden text-[1rem] text-[#c9d4e8] md:inline">
          <span aria-hidden>/ </span>
          {title}
        </span>

        {ready && (
          <div className="ml-auto flex items-center gap-3 sm:gap-5">
            <p className="hidden items-center gap-2 lg:flex" aria-label={`Player ${state.learnerCode ?? "Alex"}, playing as Alex`}>
              <Gamepad2 size={20} strokeWidth={1.75} className="text-sun" aria-hidden />
              <span aria-hidden className="font-display text-[1.15rem] font-extrabold">{state.learnerCode ?? "Alex"}</span>
              <span aria-hidden className="text-[0.9375rem] text-[#c9d4e8]">as Alex</span>
            </p>
            <p className="flex items-baseline gap-1.5" aria-label={`${state.rewards.xp} experience points (game reward)`}>
              <Sparkles size={20} strokeWidth={1.75} className="self-center text-sun" aria-hidden />
              <span aria-hidden className="font-display text-[1.35rem] leading-none font-extrabold tabular-nums sm:text-[1.6rem]">
                {state.rewards.xp}
              </span>
              <span aria-hidden className="text-[0.9375rem] font-bold text-[#c9d4e8]">
                XP
              </span>
            </p>
            <p className="flex items-baseline gap-1.5" aria-label={`${done} of ${MISSION_ORDER.length} chapters completed`}>
              <span aria-hidden className="mr-1 hidden gap-1 self-center sm:inline-flex">
                {MISSION_ORDER.map((id, i) => (
                  <span key={id} className={`size-[9px] rotate-45 border-[1.5px] ${i < done ? "border-sun bg-sun" : "border-white/60"}`} />
                ))}
              </span>
              <span aria-hidden className="font-display text-[1.35rem] leading-none font-extrabold tabular-nums sm:text-[1.6rem]">
                {done}
                <span className="text-[1.05rem] text-[#c9d4e8]">/{MISSION_ORDER.length}</span>
              </span>
              <span aria-hidden className="hidden text-[0.9375rem] font-bold text-[#c9d4e8] sm:inline">
                chapters
              </span>
            </p>
            <Link
              href="/settings/"
              aria-label="Settings and help"
              className={`grid size-11 place-items-center rounded-[10px] border border-white/45 transition-colors duration-300 hover:bg-white hover:text-navy ${FOCUS}`}
            >
              <Settings size={22} strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

function BottomNav() {
  const pathname = usePathname();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-3 sm:pb-5 print:hidden">
      <nav aria-label="Main" className={`${PANEL} pointer-events-auto flex w-full gap-1 p-1.5 sm:w-auto`}>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href.replace(/\/$/, ""));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-[10px] border px-2 py-1.5 text-[0.9375rem] font-bold transition-colors duration-300 sm:flex-none sm:flex-row sm:gap-2 sm:px-4 ${
                active ? "border-white/70 hover:bg-white hover:text-navy" : "border-transparent hover:border-white/70"
              } ${FOCUS}`}
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
