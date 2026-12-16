import type { InteractiveStep, Mission, MissionId, MissionStep } from "@/types/mission";
import { m1 } from "./m1-strategy";
import { m2 } from "./m2-release-plan";
import { m3 } from "./m3-broken-team";
import { m4 } from "./m4-quality-crisis";
import { m5 } from "./m5-quality-board";

export const MISSIONS: Record<MissionId, Mission> = {
  "m1-strategy": m1,
  "m2-release-plan": m2,
  "m3-broken-team": m3,
  "m4-quality-crisis": m4,
  "m5-quality-board": m5,
};

export const MISSION_ORDER: MissionId[] = ["m1-strategy", "m2-release-plan", "m3-broken-team", "m4-quality-crisis", "m5-quality-board"];

export function isInteractive(step: MissionStep): step is InteractiveStep {
  return step.kind === "evidence" || step.kind === "sort" || step.kind === "decision";
}

export function interactiveSteps(mission: Mission): InteractiveStep[] {
  return mission.steps.filter(isInteractive);
}

export function allInteractiveSteps(): InteractiveStep[] {
  return MISSION_ORDER.flatMap((id) => interactiveSteps(MISSIONS[id]));
}

export function findStep(stepId: string): { mission: Mission; step: MissionStep; index: number } | null {
  for (const id of MISSION_ORDER) {
    const mission = MISSIONS[id];
    const index = mission.steps.findIndex((s) => s.id === stepId);
    if (index >= 0) return { mission, step: mission.steps[index], index };
  }
  return null;
}
