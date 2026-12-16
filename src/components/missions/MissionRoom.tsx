"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Lock, Clock } from "lucide-react";
import type { MissionId, MissionLayout } from "@/types/mission";
import type { StepAnswer } from "@/types/game";
import { MISSIONS, isInteractive } from "@/data/missions";
import { BUILDINGS } from "@/data/world";
import { lockReason } from "@/game/progression";
import { useGame } from "../game/GameProvider";
import { ScreenFrame } from "../screens/ScreenFrame";
import { FOCUS, KICKER, MUTED, PANEL, BTN_HAIR_INK } from "../screens/ui";
import { CARD, PRIMARY } from "./skin";
import { BuildingIcon } from "../city/BuildingIcon";
import { BriefingView, DecisionView, DialogueView, EvidenceView, SortView } from "./StepViews";

/** Each mission type gets its own room: different ground, label and accent stripe. */
const ROOM: Record<MissionLayout, { label: string; accent: string }> = {
  "document-desk": { label: "Document desk", accent: "#b9d4ea" },
  "planning-wall": { label: "Planning wall", accent: "#d9cff5" },
  "team-floor": { label: "Team floor", accent: "#f7c9bd" },
  "lab-console": { label: "Lab console", accent: "#bfe5de" },
  "board-room": { label: "Board room", accent: "#f8e2a6" },
};

export function MissionRoom({ missionId }: { missionId: MissionId }) {
  return (
    <ScreenFrame title={MISSIONS[missionId].title}>
      <div style={{ zoom: 0.85 }}>
        <Room missionId={missionId} />
      </div>
    </ScreenFrame>
  );
}

function Room({ missionId }: { missionId: MissionId }) {
  const { state, dispatch, reduceMotion } = useGame();
  const router = useRouter();
  const mission = MISSIONS[missionId];
  const progress = state.missions[missionId];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const room = ROOM[mission.layout];

  useEffect(() => {
    if (progress.status === "available") dispatch({ type: "START_MISSION", missionId });
  }, [progress.status, dispatch, missionId]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [progress.stepIndex]);

  if (progress.status === "locked") {
    return (
      <div className="mx-auto max-w-lg px-4 pt-14">
        <div className={`${PANEL} p-8 text-center`}>
          <Lock className="mx-auto text-sun" size={32} strokeWidth={1.75} aria-hidden />
          <h1 className="mt-3 font-display text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em]">
            {BUILDINGS[mission.building].name} is still under construction
          </h1>
          <p className={`mt-2 ${MUTED}`}>{lockReason(state, mission)}</p>
          <Link href="/campus/" className={`${PRIMARY} mt-6`}>
            <ArrowLeft size={18} aria-hidden /> Back to campus
          </Link>
        </div>
      </div>
    );
  }

  if (progress.status === "completed") {
    return (
      <div className="mx-auto max-w-lg px-4 pt-14">
        <div className={`${PANEL} p-8 text-center`}>
          <span className={`${KICKER} text-sun`}>{mission.chapterTitle}</span>
          <h1 className="mt-2 font-display text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em]">Chapter {mission.chapter} is complete</h1>
          <div className="mt-6 flex justify-center gap-3">
            <Link href={`/missions/${missionId}/results/`} className={PRIMARY}>
              See results
            </Link>
            <Link
              href="/campus/"
              className={`inline-flex min-h-11 items-center justify-center rounded-[10px] border border-white/70 px-4 py-2 font-bold transition-colors duration-300 hover:bg-white hover:text-navy ${FOCUS}`}
            >
              Campus
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const step = mission.steps[progress.stepIndex];
  if (!step) return null;
  const result = isInteractive(step) ? state.results[step.id] : undefined;
  const canContinue = !isInteractive(step) || !!result;
  const isLast = progress.stepIndex === mission.steps.length - 1;
  const answer = (a: StepAnswer) =>
    dispatch({ type: "ANSWER", missionId, stepId: step.id, answer: a });

  const advance = () => {
    const error = dispatch({ type: "ADVANCE", missionId });
    if (!error && isLast) router.push(`/missions/${missionId}/results/`);
    if (!error) window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6 sm:pt-10">
      <div className={`${PANEL} p-4 sm:p-6`}>
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-[12px] bg-white/95">
            <BuildingIcon id={mission.building} size={52} />
          </span>
          <div className="min-w-0">
            <span className={`${KICKER} text-sun`}>
              Chapter {mission.chapter} · {mission.chapterTitle}
            </span>
            <p className="mt-1 font-display text-[clamp(1.5rem,3.2vw,2.25rem)] leading-[1] font-extrabold tracking-[-0.025em]">{mission.title}</p>
            <p className={`mt-1 text-[0.9375rem] ${MUTED}`}>
              {BUILDINGS[mission.building].name} · {room.label}
            </p>
          </div>
          <p className={`ml-auto flex items-center gap-1.5 text-[0.9375rem] font-bold ${MUTED}`}>
            <Clock size={16} strokeWidth={1.75} aria-hidden /> ~{mission.minutes} min · {mission.units.join(" + ")}
          </p>
        </div>
        <ol className="mt-5 flex gap-1.5" aria-label="Mission steps">
          {mission.steps.map((s, i) => (
            <li
              key={s.id}
              title={s.title}
              aria-current={i === progress.stepIndex ? "step" : undefined}
              className={`h-2.5 flex-1 rounded-full ${i < progress.stepIndex ? "bg-sun" : i === progress.stepIndex ? "" : "bg-white/15"}`}
              style={i === progress.stepIndex ? { background: room.accent } : undefined}
            >
              <span className="sr-only">
                Step {i + 1}: {s.title}
                {i < progress.stepIndex ? " (done)" : i === progress.stepIndex ? " (current)" : ""}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <motion.section
        key={step.id}
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.165, 0.84, 0.44, 1] }}
        className="pt-8"
      >
        <span className={`${KICKER} text-[#33415f]`}>
          Step {progress.stepIndex + 1} of {mission.steps.length}
          {isInteractive(step) ? " · task" : ""}
        </span>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-1 mb-6 font-display text-[clamp(2rem,4.6vw,3.25rem)] leading-[0.98] font-extrabold tracking-[-0.03em] text-navy outline-none"
        >
          {step.title}
        </h1>

        <div className={`${CARD} p-4 sm:p-6`}>
          {step.kind === "dialogue" && <DialogueView step={step} flags={state.flags} />}
          {step.kind === "briefing" && <BriefingView step={step} />}
          {step.kind === "evidence" && <EvidenceView step={step} result={result} onAnswer={answer} />}
          {step.kind === "sort" && <SortView step={step} result={result} onAnswer={answer} />}
          {step.kind === "decision" && <DecisionView step={step} result={result} onAnswer={answer} />}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/campus/" className={`${BTN_HAIR_INK} text-[0.9375rem]`}>
            <ArrowLeft size={18} aria-hidden /> Campus <span className="font-normal">(progress is saved)</span>
          </Link>
          <button className={PRIMARY} disabled={!canContinue} onClick={advance}>
            {isLast ? "Finish chapter" : "Continue"} <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      </motion.section>
    </div>
  );
}
