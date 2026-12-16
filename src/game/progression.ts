import type { GameState, MissionProgress } from "@/types/game";
import type { Mission, MissionId } from "@/types/mission";
import { MISSIONS, MISSION_ORDER } from "@/data/missions";

/** Why a mission is locked, or null when it can be played. */
export function lockReason(state: GameState, mission: Mission): string | null {
  if (!state.learnerCode) return "Start the game first.";
  if (mission.requiresPreTest && !state.preTest) return "Take the arrival check (pre-test) first.";
  const missing = mission.requires.filter((id) => state.missions[id]?.status !== "completed");
  if (missing.length > 0) {
    const names = missing.map((id) => `Chapter ${MISSIONS[id].chapter}: ${MISSIONS[id].title}`);
    return `Complete ${names.join(", ")} first.`;
  }
  return null;
}

/** Recompute locked/available for every mission without touching in-progress or completed ones. */
export function refreshUnlocks(state: GameState): GameState {
  let changed = false;
  const missions = { ...state.missions };
  for (const id of MISSION_ORDER) {
    const current = missions[id];
    if (current.status === "in_progress" || current.status === "completed") continue;
    const next: MissionProgress["status"] = lockReason(state, MISSIONS[id]) ? "locked" : "available";
    if (next !== current.status) {
      missions[id] = { ...current, status: next };
      changed = true;
    }
  }
  return changed ? { ...state, missions } : state;
}

export function currentMission(state: GameState): MissionId | null {
  const inProgress = MISSION_ORDER.find((id) => state.missions[id].status === "in_progress");
  if (inProgress) return inProgress;
  return MISSION_ORDER.find((id) => state.missions[id].status === "available") ?? null;
}

export function completedCount(state: GameState): number {
  return MISSION_ORDER.filter((id) => state.missions[id].status === "completed").length;
}

export function isGameComplete(state: GameState): boolean {
  return completedCount(state) === MISSION_ORDER.length && state.postTest !== null;
}

/** The next thing the learner should do, for the campus HUD. */
export function nextObjective(state: GameState): { label: string; href: string } {
  if (!state.learnerCode) return { label: "Start your first day", href: "/" };
  if (!state.preTest) return { label: "Take the arrival check", href: "/check/pre/" };
  const id = currentMission(state);
  if (id) {
    const m = MISSIONS[id];
    return { label: `Chapter ${m.chapter}: ${m.title}`, href: `/missions/${id}/` };
  }
  if (!state.postTest) return { label: "Take the final check", href: "/check/post/" };
  return { label: "Read your learning report", href: "/reports/" };
}
