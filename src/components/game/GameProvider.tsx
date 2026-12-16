"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { GameState } from "@/types/game";
import { applyAction, type GameAction } from "@/game/engine";
import { createInitialState } from "@/game/initial";
import { browserStorage, clearGame, loadGame, saveGame } from "@/game/persistence";

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type DispatchAction = DistributiveOmit<GameAction, "at">;

interface GameContextValue {
  state: GameState;
  ready: boolean;
  dispatch: (action: DispatchAction) => string | undefined;
  reduceMotion: boolean;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(createInitialState);
  const [ready, setReady] = useState(false);
  const systemReduce = useReducedMotion() ?? false;

  useEffect(() => {
    const saved = loadGame(browserStorage());
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage after mount
    if (saved) setState(applyAction(saved, { type: "LOAD", state: saved }).state);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (state.learnerCode === null && state.startedAt === null) clearGame(browserStorage());
    saveGame(browserStorage(), state);
  }, [state, ready]);

  const reduceMotion = state.settings.reducedMotion === "reduce" || (state.settings.reducedMotion === "system" && systemReduce);

  useEffect(() => {
    document.documentElement.style.setProperty("--text-scale", String(state.settings.textScale));
    document.documentElement.dataset.motion = reduceMotion ? "reduce" : "full";
  }, [state.settings.textScale, reduceMotion]);

  const dispatch = useCallback(
    (action: DispatchAction) => {
      const result = applyAction(state, { ...action, at: Date.now() } as GameAction);
      if (result.state !== state) setState(result.state);
      return result.error;
    },
    [state],
  );

  const value = useMemo(() => ({ state, ready, dispatch, reduceMotion }), [state, ready, dispatch, reduceMotion]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
