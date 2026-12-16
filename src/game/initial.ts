import type { CompanyStats, GameState, MissionProgress } from "@/types/game";
import type { MissionId } from "@/types/mission";
import { MISSION_ORDER } from "@/data/missions";

export const SAVE_VERSION = 1 as const;

export const INITIAL_COMPANY: CompanyStats = {
  clarity: 25,
  capability: 30,
  confidence: 25,
  trust: 35,
};

export function initialMissions(): Record<MissionId, MissionProgress> {
  return Object.fromEntries(MISSION_ORDER.map((id) => [id, { status: "locked", stepIndex: 0 }])) as Record<MissionId, MissionProgress>;
}

export function createInitialState(): GameState {
  return {
    version: SAVE_VERSION,
    learnerCode: null,
    startedAt: null,
    missions: initialMissions(),
    results: {},
    evidence: [],
    flags: [],
    company: { ...INITIAL_COMPANY },
    rewards: { xp: 0, badges: [] },
    preTest: null,
    postTest: null,
    settings: { reducedMotion: "system", textScale: 1 },
    misconceptions: [],
    log: [],
  };
}
