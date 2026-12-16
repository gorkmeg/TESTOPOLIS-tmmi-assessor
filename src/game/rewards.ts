import type { GameState } from "@/types/game";
import type { MissionId } from "@/types/mission";
import { MISSIONS, interactiveSteps } from "@/data/missions";

/** Game rewards are separate from learning scores and from NOVA's company stats. */
export interface BadgeDef {
  id: string;
  name: string;
  description: string;
}

export const BADGES: Record<string, BadgeDef> = {
  "first-day": { id: "first-day", name: "First Day", description: "Took the arrival check." },
  "policy-architect": { id: "policy-architect", name: "Policy Architect", description: "Completed Chapter 1." },
  "risk-reader": { id: "risk-reader", name: "Risk Reader", description: "Completed Chapter 2." },
  "team-builder": { id: "team-builder", name: "Team Builder", description: "Completed Chapter 3." },
  "crisis-navigator": { id: "crisis-navigator", name: "Crisis Navigator", description: "Completed Chapter 4." },
  "quality-day": { id: "quality-day", name: "Quality Day", description: "Faced the Quality Board." },
  "sharp-calls": { id: "sharp-calls", name: "Sharp Calls", description: "Made the best call in every decision of a chapter." },
  "evidence-hunter": { id: "evidence-hunter", name: "Evidence Hunter", description: "Scored 80% or more on every evidence review." },
  "road-to-quality": { id: "road-to-quality", name: "Road to Quality", description: "Finished the game and the final check." },
};

export const MISSION_BADGE: Record<MissionId, string> = {
  "m1-strategy": "policy-architect",
  "m2-release-plan": "risk-reader",
  "m3-broken-team": "team-builder",
  "m4-quality-crisis": "crisis-navigator",
  "m5-quality-board": "quality-day",
};

export const XP = {
  perStep: 100, // multiplied by the step score
  missionComplete: 50,
  test: 50,
} as const;

function addBadge(badges: string[], id: string): string[] {
  return badges.includes(id) ? badges : [...badges, id];
}

/** Badges earned when a mission is completed. */
export function badgesOnMissionComplete(state: GameState, missionId: MissionId): string[] {
  let badges = addBadge(state.rewards.badges, MISSION_BADGE[missionId]);
  const steps = interactiveSteps(MISSIONS[missionId]);
  const decisions = steps.filter((s) => s.kind === "decision");
  if (decisions.length > 0 && decisions.every((s) => state.results[s.id]?.score === 1)) {
    badges = addBadge(badges, "sharp-calls");
  }
  const evidenceSteps = Object.values(MISSIONS).flatMap((m) => interactiveSteps(m)).filter((s) => s.kind === "evidence");
  const allDone = evidenceSteps.every((s) => state.results[s.id]);
  if (allDone && evidenceSteps.every((s) => (state.results[s.id]?.score ?? 0) >= 0.8)) {
    badges = addBadge(badges, "evidence-hunter");
  }
  return badges;
}

export { addBadge };
