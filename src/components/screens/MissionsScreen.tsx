"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, CircleDot, Clock, ClipboardCheck, Construction, Lock, Play, Target } from "lucide-react";
import { useGame } from "@/components/game/GameProvider";
import { BuildingIcon } from "@/components/city/BuildingIcon";
import { MISSIONS, MISSION_ORDER, interactiveSteps } from "@/data/missions";
import { BUILDINGS } from "@/data/world";
import { lockReason } from "@/game/progression";
import { missionScore } from "@/game/scoring";
import type { MissionStatus } from "@/types/game";
import type { MissionId } from "@/types/mission";
import { Horizon } from "./Horizon";
import { BTN_HAIR, FOCUS, KICKER, MUTED, PANEL, Bar, Reveal } from "./ui";

const STATUS_ICON: Record<MissionStatus, typeof Lock> = {
  completed: CheckCircle2,
  in_progress: CircleDot,
  locked: Lock,
  available: Circle,
};

const PRIMARY = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-sun bg-sun px-5 py-2 font-bold text-navy transition-colors duration-300 hover:border-[#ffd27a] hover:bg-[#ffd27a] ${FOCUS}`;

export function MissionsScreen() {
  const { state } = useGame();
  return (
    <div style={{ zoom: 0.85 }}>
      <div className="relative">
        <div className="relative z-10 mx-auto max-w-[1320px] px-4 pt-10 sm:px-6 sm:pt-16">
          <span className={`${KICKER} text-[#33415f]`}>Mission journal · five chapters</span>
          <h1 className="mt-2 font-display text-[clamp(3.75rem,12.5vw,10.5rem)] leading-[0.82] font-extrabold tracking-[-0.055em] text-navy">
            The Road
            <br />
            to Quality.
          </h1>
          <p className="mt-6 max-w-xl text-[1.125rem] leading-relaxed text-[#26365c]">
            Five chapters along the Road to Quality. Each one opens when the one before is done.
          </p>
          {!state.preTest && (
            <Reveal as="div" className="mt-8 flex flex-col gap-4 rounded-[14px] bg-sun p-6 text-navy sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-start gap-4">
                <ClipboardCheck size={36} strokeWidth={1.75} className="mt-1 shrink-0" aria-hidden />
                <div>
                  <span className={KICKER}>Before Chapter 1</span>
                  <p className="mt-1 font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-tight font-extrabold tracking-[-0.02em]">
                    The arrival check (10 questions, ~4 min)
                  </p>
                </div>
              </div>
              <Link
                href="/check/pre/"
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-navy px-5 py-2 font-bold transition-colors duration-300 hover:bg-navy hover:text-white ${FOCUS}`}
              >
                Take it now <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
              </Link>
            </Reveal>
          )}
        </div>
        <Horizon className="pointer-events-none relative mt-2 block h-[140px] w-full sm:h-[200px] print:hidden" />
      </div>

      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        {/* the season track: a campus road with a stop per chapter */}
        <ol className="relative flex flex-col gap-10 pl-10 sm:pl-16 lg:gap-14">
          <span aria-hidden className="absolute top-4 bottom-4 left-[10px] w-5 rounded-full bg-[#ede3cd] sm:left-[18px] sm:w-7 print:hidden">
            <span className="absolute inset-y-3 left-1/2 w-0 -translate-x-1/2 border-l-[3px] border-dashed border-white" />
          </span>
          {MISSION_ORDER.map((id, i) => (
            <ChapterStop key={id} id={id} index={i} />
          ))}
        </ol>
      </div>
    </div>
  );
}

function ChapterStop({ id, index }: { id: MissionId; index: number }) {
  const { state } = useGame();
  const m = MISSIONS[id];
  const p = state.missions[id];
  const b = BUILDINGS[m.building];
  const score = missionScore(state, interactiveSteps(m).map((s) => s.id));
  const Icon = STATUS_ICON[p.status];
  const locked = p.status === "locked";
  const flip = index % 2 === 1;
  const label = p.status.replace("_", " ");

  return (
    <Reveal as="li" className={`relative ${flip ? "lg:pl-[8%]" : "lg:pr-[8%]"}`} aria-labelledby={`${id}-title`}>
      {/* stop marker on the road */}
      <span
        aria-hidden
        className={`absolute top-6 -left-10 grid size-10 place-items-center rounded-full ring-4 ring-[#d3e2ee] sm:-left-16 sm:size-14 [print-color-adjust:exact] print:hidden ${
          locked ? "bg-[#e3e1dc] text-navy" : p.status === "completed" ? "bg-navy text-sun" : "bg-sun text-navy"
        }`}
      >
        <Icon size={22} strokeWidth={2} />
      </span>

      <article className={`grid gap-3 ${flip ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"}`}>
        {/* building field: accent colour, or hatched "under construction" when locked */}
        <div
          className={`relative flex min-h-[13rem] items-center justify-center overflow-hidden rounded-[14px] [print-color-adjust:exact] sm:min-h-[18rem] ${flip ? "lg:order-2" : ""}`}
          style={
            locked
              ? { background: "repeating-linear-gradient(135deg, #e9e6df 0 18px, #dcd8cf 18px 36px)" }
              : { background: b.accent }
          }
        >
          <span
            aria-hidden
            className={`absolute -bottom-5 left-3 font-display text-[9rem] leading-none font-extrabold tracking-[-0.06em] sm:text-[12rem] ${locked ? "text-navy/10" : "text-white/25"}`}
          >
            0{m.chapter}
          </span>
          {locked && (
            <span aria-hidden className="absolute inset-x-0 top-0 h-4 bg-[repeating-linear-gradient(135deg,#f2b640_0_14px,#14213d_14px_28px)] [print-color-adjust:exact]" />
          )}
          <span className="absolute top-6 left-4 inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-[0.9375rem] font-bold text-white">
            {locked ? <Construction size={17} strokeWidth={1.75} aria-hidden /> : <Icon size={17} strokeWidth={1.75} aria-hidden />}
            {locked ? "Under construction" : b.name}
          </span>
          <div className={`relative ${locked ? "opacity-70" : ""}`}>
            <BuildingIcon id={m.building} size={170} muted={locked} />
          </div>
        </div>

        <div className={`${PANEL} flex flex-col gap-5 p-6 sm:p-8 ${flip ? "lg:order-1" : ""}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className={`${KICKER} ${MUTED}`}>
                Chapter {m.chapter} · {m.chapterTitle} · {b.name}
              </span>
              <h2 id={`${id}-title`} className="mt-2 font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[0.92] font-extrabold tracking-[-0.035em]">
                {m.title}
              </h2>
            </div>
            <span aria-hidden className="hidden font-display text-[5.5rem] leading-[0.75] font-extrabold tracking-[-0.06em] text-sun sm:block print:text-navy">
              {m.chapter}
            </span>
          </div>
          <p className="max-w-xl text-[1.0625rem] leading-relaxed text-[#e3e9f4] print:text-navy">{m.tagline}</p>

          <ul className="flex flex-wrap gap-2 text-[0.9375rem] font-bold">
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/40 px-3 py-1 print:border-navy/40">
              <Target size={16} strokeWidth={1.75} aria-hidden /> Scope {m.units.join(" + ")}
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/40 px-3 py-1 print:border-navy/40">
              Outcomes {m.outcomes.join(", ")}
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/40 px-3 py-1 print:border-navy/40">
              <Clock size={16} strokeWidth={1.75} aria-hidden /> ~{m.minutes} min
            </li>
          </ul>

          {locked && (
            <p className="flex items-start gap-2 rounded-[10px] bg-[#ffb3a4] px-4 py-3 text-[1rem] leading-snug font-bold text-navy [print-color-adjust:exact]">
              <Lock size={18} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
              {lockReason(state, m)}
            </p>
          )}

          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-t border-white/15 pt-5 print:border-navy/20">
            <div className="flex min-w-[12rem] flex-1 flex-col gap-2">
              <p className="flex items-center gap-2 text-[1rem] font-bold capitalize">
                <Icon size={18} strokeWidth={2} className={locked ? "" : "text-sun print:text-navy"} aria-hidden />
                {label}
              </p>
              {score !== null && (
                <div className="flex items-center gap-3">
                  <span className={`text-[0.9375rem] font-bold ${MUTED}`}>Learning</span>
                  <div className="max-w-[12rem] flex-1">
                    <Bar value={score * 100} color="#f2b640" label={`${m.title} learning score`} height={10} />
                  </div>
                  <span className="font-display text-[1.35rem] font-extrabold tabular-nums">{Math.round(score * 100)}%</span>
                </div>
              )}
            </div>
            {p.status === "completed" && (
              <Link href={`/missions/${id}/results/`} className={BTN_HAIR}>
                <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden /> Results
              </Link>
            )}
            {(p.status === "available" || p.status === "in_progress") && (
              <Link href={`/missions/${id}/`} className={PRIMARY}>
                <Play size={18} strokeWidth={1.75} aria-hidden /> {p.status === "in_progress" ? "Resume" : "Start"}
              </Link>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}
