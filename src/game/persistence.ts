import type { GameState } from "@/types/game";
import { MISSION_ORDER } from "@/data/missions";
import { SAVE_VERSION, createInitialState } from "./initial";

/**
 * Persistence layer. The rest of the game never touches localStorage directly,
 * so the storage backend can be swapped (e.g. for tests or a future server save).
 */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const SAVE_KEY = "testopolis.save.v1";

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** Validates the parsed save and fills in fields added since it was written. Returns null if unusable. */
export function parseSave(raw: string | null): GameState | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObject(data) || data.version !== SAVE_VERSION) return null;
  if (!isObject(data.missions)) return null;
  for (const id of MISSION_ORDER) {
    const m = (data.missions as Record<string, unknown>)[id];
    if (!isObject(m) || typeof m.status !== "string" || typeof m.stepIndex !== "number") return null;
  }
  const base = createInitialState();
  const merged = { ...base, ...data } as GameState;
  return {
    ...merged,
    company: { ...base.company, ...(isObject(data.company) ? (data.company as object) : {}) },
    rewards: { ...base.rewards, ...(isObject(data.rewards) ? (data.rewards as object) : {}) },
    settings: { ...base.settings, ...(isObject(data.settings) ? (data.settings as object) : {}) },
    results: isObject(data.results) ? (data.results as GameState["results"]) : {},
    evidence: Array.isArray(data.evidence) ? (data.evidence as string[]) : [],
    flags: Array.isArray(data.flags) ? (data.flags as string[]) : [],
    misconceptions: Array.isArray(data.misconceptions) ? (data.misconceptions as string[]) : [],
    log: Array.isArray(data.log) ? (data.log as GameState["log"]) : [],
  };
}

export function loadGame(storage: StorageLike | null | undefined): GameState | null {
  if (!storage) return null;
  try {
    return parseSave(storage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}

export function saveGame(storage: StorageLike | null | undefined, state: GameState): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false; // quota exceeded or storage disabled: the game keeps running in memory
  }
}

export function clearGame(storage: StorageLike | null | undefined): void {
  if (!storage) return;
  try {
    storage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

export function browserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
