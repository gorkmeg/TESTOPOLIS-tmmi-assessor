import { describe, expect, it } from "vitest";
import { applyAction } from "./engine";
import { createInitialState } from "./initial";
import { SAVE_KEY, clearGame, loadGame, parseSave, saveGame, type StorageLike } from "./persistence";

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe("persistence", () => {
  it("round-trips a saved game", () => {
    const store = memoryStorage();
    const state = applyAction(createInitialState(), { type: "START_GAME", learnerCode: "QA-01", at: 5 }).state;
    expect(saveGame(store, state)).toBe(true);
    expect(loadGame(store)).toEqual(state);
  });
  it("returns null for missing storage or key", () => {
    expect(loadGame(null)).toBeNull();
    expect(loadGame(memoryStorage())).toBeNull();
  });
  it("returns null for corrupt JSON", () => {
    const store = memoryStorage();
    store.setItem(SAVE_KEY, "{not json");
    expect(loadGame(store)).toBeNull();
  });
  it("returns null for a wrong version", () => {
    expect(parseSave(JSON.stringify({ ...createInitialState(), version: 2 }))).toBeNull();
  });
  it("returns null when a mission entry is missing", () => {
    const s = createInitialState();
    const missions: Record<string, unknown> = { ...s.missions };
    delete missions["m3-broken-team"];
    expect(parseSave(JSON.stringify({ ...s, missions }))).toBeNull();
  });
  it("returns false when setItem throws", () => {
    const store: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {},
    };
    expect(saveGame(store, createInitialState())).toBe(false);
    expect(saveGame(null, createInitialState())).toBe(false);
  });
  it("fills missing optional arrays with defaults", () => {
    const s: Record<string, unknown> = { ...createInitialState() };
    for (const k of ["evidence", "flags", "misconceptions", "log", "results", "settings"]) delete s[k];
    const loaded = parseSave(JSON.stringify(s))!;
    expect(loaded).not.toBeNull();
    expect(loaded.evidence).toEqual([]);
    expect(loaded.flags).toEqual([]);
    expect(loaded.misconceptions).toEqual([]);
    expect(loaded.log).toEqual([]);
    expect(loaded.results).toEqual({});
    expect(loaded.settings).toEqual(createInitialState().settings);
  });
  it("clearGame removes the key", () => {
    const store = memoryStorage();
    saveGame(store, createInitialState());
    expect(store.data.has(SAVE_KEY)).toBe(true);
    clearGame(store);
    expect(store.data.has(SAVE_KEY)).toBe(false);
    expect(loadGame(store)).toBeNull();
  });
});
