/**
 * What the learner last saw on the campus screen, kept in sessionStorage so the campus can
 * animate what changed since (a finished building, a company stat, XP). Purely visual:
 * this never touches the game state or the save.
 */
import type { BuildingId, CompanyStats } from "@/types/game";
import type { CampusStatus } from "@/components/city/campus3d/layout";

export interface CampusSeen {
  statuses?: Record<BuildingId, CampusStatus>;
  company?: CompanyStats;
  xp?: number;
  done?: number;
}

const KEY = "testopolis.campus.seen.v1";
/** One-shot request from another screen (e.g. the intro map) to fly to a building. */
export const FOCUS_KEY = "testopolis.campus.focus";

export function readSeen(): CampusSeen {
  if (typeof window === "undefined") return {};
  try {
    return (JSON.parse(window.sessionStorage.getItem(KEY) ?? "{}") as CampusSeen) ?? {};
  } catch {
    return {};
  }
}

export function writeSeen(patch: CampusSeen): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ ...readSeen(), ...patch }));
  } catch {
    /* storage full or blocked: animations simply start from the current values */
  }
}

export function takeFocusRequest(): BuildingId | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.sessionStorage.getItem(FOCUS_KEY);
    window.sessionStorage.removeItem(FOCUS_KEY);
    return v === "hq" || v === "planning" || v === "team" || v === "lab" || v === "assessment" ? v : null;
  } catch {
    return null;
  }
}

export function requestFocus(id: BuildingId): void {
  try {
    window.sessionStorage.setItem(FOCUS_KEY, id);
  } catch {
    /* ignore */
  }
}
