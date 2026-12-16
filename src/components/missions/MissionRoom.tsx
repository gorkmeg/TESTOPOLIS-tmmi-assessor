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
import { Shell, WhenReady } from "../game/Shell";
import { BuildingIcon } from "../city/BuildingIcon";
import { BriefingView, DecisionView, DialogueView, EvidenceView, SortView } from "./StepViews";

/** Each mission type gets its own room: different ground, label and accent. */
const ROOM: Record<MissionLayout, { label: string; ground: string; accent: string }> = {
  "document-desk": { label: "Document desk", ground: "bg-[#eef4fb]", accent: "var(--sky)" },
  "planning-wall": { label: "Planning wall", ground: "bg-[#f1ecfb]", accent: "#d9cff5" },
  "team-floor": { label: "Team floor", ground: "bg-[#fdeee9]", accent: "#f7c9bd" },
  "lab-console": { label: "Lab console", ground: "bg-[#e7f5f2]", accent: "#bfe5de" },
  "board-room": { label: "Board room", ground: "bg-[#fdf5e1]", accent: "#f8e2a6" },
};

export function MissionRoom({ missionId }: { missionId: MissionId }) {
  return (
    <WhenReady>
      <Room missionId={missionId} />
    </WhenReady>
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
      <Shell title={mission.title}>
        <div className="mx-auto mt-10 max-w-lg border-2 border-navy bg-paper-2 p-6 text-center">
          <Lock className="mx-auto" aria-hidden />
          <h1 className="mt-2 text-2xl font-bold">{BUILDINGS[mission.building].name} is still under construction</h1>
          <p className="mt-2">{lockReason(state, mission)}</p>
          <Link href="/campus/" className="btn-ink mt-4 bg-sky">
            <ArrowLeft size={18} aria-hidden /> Back to campus
          </Link>
        </div>
      </Shell>
    );
  }

  if (progress.status === "completed") {
    return (
      <Shell title={mission.title}>
        <div className="mx-auto mt-10 max-w-lg border-2 border-navy bg-paper-2 p-6 text-center">
          <h1 className="text-2xl font-bold">Chapter {mission.chapter} is complete</h1>
          <div className="mt-4 flex justify-center gap-3">
            <Link href={`/missions/${missionId}/results/`} className="btn-ink bg-sun">
              See results
            </Link>
            <Link href="/campus/" className="btn-ink bg-sky">
              Campus
            </Link>
          </div>
        </div>
      </Shell>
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
    <Shell title={mission.title}>
      <div className={`-mx-4 -mt-4 border-b-2 border-navy px-4 py-4 ${room.ground}`}>
        <div className="flex flex-wrap items-center gap-3">
          <BuildingIcon id={mission.building} size={48} />
          <div>
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              Chapter {mission.chapter} · {mission.chapterTitle} · {BUILDINGS[mission.building].name} · {room.label}
            </p>
            <p className="font-display text-xl font-extrabold">{mission.title}</p>
          </div>
          <p className="ml-auto flex items-center gap-1 text-sm text-muted">
            <Clock size={14} aria-hidden /> ~{mission.minutes} min · {mission.units.join(" + ")}
          </p>
        </div>
        <ol className="mt-3 flex gap-1" aria-label="Mission steps">
          {mission.steps.map((s, i) => (
            <li
              key={s.id}
              title={s.title}
              aria-current={i === progress.stepIndex ? "step" : undefined}
              className="h-2.5 flex-1 border border-navy"
              style={{ background: i < progress.stepIndex ? "var(--navy)" : i === progress.stepIndex ? room.accent : "var(--paper-2)" }}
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
          transition={{ duration: 0.22 }}
          className="pt-5"
        >
          <p className="font-mono text-xs text-muted">
            Step {progress.stepIndex + 1} of {mission.steps.length}
            {isInteractive(step) ? " · task" : ""}
          </p>
          <h1 ref={headingRef} tabIndex={-1} className="mb-4 text-2xl font-extrabold outline-none sm:text-3xl">
            {step.title}
          </h1>

          {step.kind === "dialogue" && <DialogueView step={step} flags={state.flags} />}
          {step.kind === "briefing" && <BriefingView step={step} />}
          {step.kind === "evidence" && <EvidenceView step={step} result={result} onAnswer={answer} />}
          {step.kind === "sort" && <SortView step={step} result={result} onAnswer={answer} />}
          {step.kind === "decision" && <DecisionView step={step} result={result} onAnswer={answer} />}

          <div className="mt-6 flex items-center justify-between border-t-2 border-dashed border-navy/30 pt-4">
            <Link href="/campus/" className="flex items-center gap-1 text-sm underline">
              <ArrowLeft size={16} aria-hidden /> Campus (progress is saved)
            </Link>
            <button className="btn-ink bg-sun" disabled={!canContinue} onClick={advance}>
              {isLast ? "Finish chapter" : "Continue"} <ArrowRight size={18} aria-hidden />
            </button>
          </div>
        </motion.section>
    </Shell>
  );
}
