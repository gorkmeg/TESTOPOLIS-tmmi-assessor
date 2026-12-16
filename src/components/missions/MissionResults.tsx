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
import { Shell, WhenReady } from "../game/Shell";
import { CompanyMeters } from "../game/CompanyMeters";
import { RefChips } from "./RefChips";

export function MissionResults({ missionId }: { missionId: MissionId }) {
  return (
    <Shell title="Results">
      <WhenReady>
        <Results missionId={missionId} />
      </WhenReady>
    </Shell>
  );
}

function Results({ missionId }: { missionId: MissionId }) {
  const { state, reduceMotion } = useGame();
  const mission = MISSIONS[missionId];
  if (state.missions[missionId].status !== "completed") {
    return (
      <p className="mt-10 text-center">
        This chapter is not finished yet. <Link className="underline" href={`/missions/${missionId}/`}>Go to the mission</Link>
      </p>
    );
  }
  const steps = interactiveSteps(mission);
  const score = missionScore(state, steps.map((s) => s.id)) ?? 0;
  const nextId = MISSION_ORDER[MISSION_ORDER.indexOf(missionId) + 1];
  const badge = BADGES[MISSION_BADGE[missionId]];

  return (
    <div>
      <motion.div
        initial={reduceMotion ? false : { scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="border-2 border-navy bg-sun p-5 shadow-[4px_4px_0_0_var(--navy)]"
      >
        <p className="font-mono text-xs uppercase">Chapter {mission.chapter} complete · {BUILDINGS[mission.building].name}</p>
        <h1 className="text-3xl font-extrabold">{mission.title}</h1>
      </motion.div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <section className="border-2 border-navy bg-paper-2 p-4">
          <h2 className="flex items-center gap-2 font-display font-extrabold"><GraduationCap size={20} aria-hidden /> Learning</h2>
          <p className="mt-1 text-4xl font-extrabold">{Math.round(score * 100)}%</p>
          <p className="text-xs text-muted">Average score on this chapter&apos;s tasks. Practises: {mission.outcomes.map((o) => o).join(", ")}.</p>
        </section>
        <section className="border-2 border-navy bg-paper-2 p-4">
          <h2 className="flex items-center gap-2 font-display font-extrabold"><Sparkles size={20} aria-hidden /> Rewards</h2>
          <p className="mt-1 text-4xl font-extrabold">{state.rewards.xp} XP</p>
          <p className="mt-1 flex items-center gap-1 text-sm font-bold"><Award size={16} aria-hidden /> Badge: {badge.name}</p>
          {state.rewards.badges.includes("sharp-calls") && <p className="text-sm">+ {BADGES["sharp-calls"].name}</p>}
        </section>
        <div>
          <CompanyMeters company={state.company} compact />
        </div>
      </div>

      <section className="mt-6">
        <h2 className="flex items-center gap-2 text-xl font-extrabold"><Building2 size={20} aria-hidden /> Your tasks, reviewed</h2>
        <ul className="mt-3 space-y-3">
          {steps.map((s) => {
            const r = state.results[s.id];
            return (
              <li key={s.id} className="border-2 border-navy bg-paper-2 p-3">
                <div className="flex justify-between gap-3">
                  <p className="font-bold">{s.title}</p>
                  <span className="font-mono">{r ? Math.round(r.score * 100) : 0}%</span>
                </div>
                <p className="text-sm">{s.why}</p>
                {s.outcome && <p className="mt-1 text-xs text-muted">{s.outcome}: {OUTCOMES[s.outcome].text}</p>}
                <RefChips refs={s.refs} />
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Link href="/campus/" className="btn-ink bg-sky">Campus map</Link>
        {nextId ? (
          <Link href={`/missions/${nextId}/`} className="btn-ink bg-sun">
            Next: Chapter {MISSIONS[nextId].chapter} <ArrowRight size={18} aria-hidden />
          </Link>
        ) : !state.postTest ? (
          <Link href="/check/post/" className="btn-ink bg-sun">
            Take the final check <ArrowRight size={18} aria-hidden />
          </Link>
        ) : (
          <Link href="/reports/" className="btn-ink bg-sun">Learning report</Link>
        )}
      </div>
    </div>
  );
}
