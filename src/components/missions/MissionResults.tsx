"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Award, GraduationCap, Building2, Sparkles } from "lucide-react";
import type { MissionId } from "@/types/mission";
import { MISSIONS, MISSION_ORDER, interactiveSteps } from "@/data/missions";
import { OUTCOMES } from "@/data/outcomes";
import { BUILDINGS } from "@/data/world";
import { BADGES, MISSION_BADGE } from "@/game/rewards";
import { missionScore } from "@/game/scoring";
import { useGame } from "../game/GameProvider";
import { ScreenFrame } from "../screens/ScreenFrame";
import { BTN_HAIR_INK, KICKER } from "../screens/ui";
import { CARD, PRIMARY, SUB } from "./skin";
import { CompanyMeters } from "../game/CompanyMeters";
import { RefChips } from "./RefChips";

export function MissionResults({ missionId }: { missionId: MissionId }) {
  return (
    <ScreenFrame title="Results">
      <Results missionId={missionId} />
    </ScreenFrame>
  );
}

function Results({ missionId }: { missionId: MissionId }) {
  const { state, reduceMotion } = useGame();
  const mission = MISSIONS[missionId];
  if (state.missions[missionId].status !== "completed") {
    return (
      <p className={`${CARD} mx-auto mt-14 max-w-lg p-6 text-center`}>
        This chapter is not finished yet.{" "}
        <Link className="font-bold underline underline-offset-4" href={`/missions/${missionId}/`}>
          Go to the mission
        </Link>
      </p>
    );
  }
  const steps = interactiveSteps(mission);
  const score = missionScore(state, steps.map((s) => s.id)) ?? 0;
  const nextId = MISSION_ORDER[MISSION_ORDER.indexOf(missionId) + 1];
  const badge = BADGES[MISSION_BADGE[missionId]];

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 sm:pt-14">
      <motion.div
        initial={reduceMotion ? false : { scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.165, 0.84, 0.44, 1] }}
        className="rounded-[14px] bg-sun p-6 text-navy sm:p-8"
      >
        <span className={KICKER}>
          Chapter {mission.chapter} complete · {BUILDINGS[mission.building].name}
        </span>
        <h1 className="mt-2 font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.9] font-extrabold tracking-[-0.04em]">{mission.title}</h1>
      </motion.div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <section className={`${CARD} p-5`}>
          <h2 className="flex items-center gap-2 font-display text-[1.125rem] font-extrabold"><GraduationCap size={20} aria-hidden /> Learning</h2>
          <p className="mt-2 font-display text-[3rem] leading-none font-extrabold tracking-[-0.03em] tabular-nums">{Math.round(score * 100)}%</p>
          <p className="text-xs text-[#4a5778]">Average score on this chapter&apos;s tasks. Practises: {mission.outcomes.map((o) => o).join(", ")}.</p>
        </section>
        <section className={`${CARD} p-5`}>
          <h2 className="flex items-center gap-2 font-display text-[1.125rem] font-extrabold"><Sparkles size={20} aria-hidden /> Rewards</h2>
          <p className="mt-2 font-display text-[3rem] leading-none font-extrabold tracking-[-0.03em] tabular-nums">{state.rewards.xp} <span className="text-[1.25rem]">XP</span></p>
          <p className="mt-1 flex items-center gap-1 text-sm font-bold"><Award size={16} aria-hidden /> Badge: {badge.name}</p>
          {state.rewards.badges.includes("sharp-calls") && <p className="text-sm">+ {BADGES["sharp-calls"].name}</p>}
        </section>
        <div>
          <CompanyMeters company={state.company} compact />
        </div>
      </div>

      <section className="mt-10">
        <h2 className="flex items-center gap-2 font-display text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold tracking-[-0.02em] text-navy"><Building2 size={20} aria-hidden /> Your tasks, reviewed</h2>
        <ul className="mt-3 space-y-3">
          {steps.map((s) => {
            const r = state.results[s.id];
            return (
              <li key={s.id} className={`${CARD} p-4 sm:p-5`}>
                <div className="flex justify-between gap-3">
                  <p className="font-display text-[1.125rem] font-extrabold">{s.title}</p>
                  <span className="font-display text-[1.25rem] font-extrabold tabular-nums">{r ? Math.round(r.score * 100) : 0}%</span>
                </div>
                <p className={`mt-1 text-sm ${SUB}`}>{s.why}</p>
                {s.outcome && <p className="mt-1 text-xs text-[#4a5778]">{s.outcome}: {OUTCOMES[s.outcome].text}</p>}
                <RefChips refs={s.refs} />
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap justify-end gap-3">
        <Link href="/campus/" className={BTN_HAIR_INK}>Campus map</Link>
        {nextId ? (
          <Link href={`/missions/${nextId}/`} className={PRIMARY}>
            Next: Chapter {MISSIONS[nextId].chapter} <ArrowRight size={18} aria-hidden />
          </Link>
        ) : !state.postTest ? (
          <Link href="/check/post/" className={PRIMARY}>
            Take the final check <ArrowRight size={18} aria-hidden />
          </Link>
        ) : (
          <Link href="/reports/" className={PRIMARY}>Learning report</Link>
        )}
      </div>
    </div>
  );
}
