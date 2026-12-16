import type { CompanyStats, GameState, Settings, StepAnswer } from "@/types/game";
import type { MissionId } from "@/types/mission";
import { MISSIONS, isInteractive } from "@/data/missions";
import { EVIDENCE } from "@/data/evidence";
import { TEST_QUESTIONS } from "@/data/test";
import { createInitialState } from "./initial";
import { refreshUnlocks } from "./progression";
import { misconceptionsRevealed, scoreStep, scoreTest, validateAnswer } from "./scoring";
import { XP, addBadge, badgesOnMissionComplete } from "./rewards";

/**
 * The game engine: a pure function from (state, action) to a new state.
 * Invalid actions never throw; they return the unchanged state and an error.
 * Time (`at`) is always supplied by the caller so rules stay deterministic and testable.
 */
export type GameAction =
  | { type: "START_GAME"; learnerCode: string; at: number }
  | { type: "SUBMIT_TEST"; mode: "pre" | "post"; answers: Record<string, string>; at: number }
  | { type: "START_MISSION"; missionId: MissionId; at: number }
  | { type: "ANSWER"; missionId: MissionId; stepId: string; answer: StepAnswer; at: number }
  | { type: "ADVANCE"; missionId: MissionId; at: number }
  | { type: "UPDATE_SETTINGS"; settings: Partial<Settings> }
  | { type: "RESET" }
  | { type: "LOAD"; state: GameState };

export interface EngineResult {
  state: GameState;
  error?: string;
}

const fail = (state: GameState, error: string): EngineResult => ({ state, error });

const LEARNER_CODE = /^[A-Za-z0-9-]{2,16}$/;

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function applyCompany(company: CompanyStats, delta?: Partial<CompanyStats>): CompanyStats {
  if (!delta) return company;
  return {
    clarity: clamp(company.clarity + (delta.clarity ?? 0)),
    capability: clamp(company.capability + (delta.capability ?? 0)),
    confidence: clamp(company.confidence + (delta.confidence ?? 0)),
    trust: clamp(company.trust + (delta.trust ?? 0)),
  };
}

function union(a: string[], b: string[]): string[] {
  const out = [...a];
  for (const x of b) if (!out.includes(x)) out.push(x);
  return out;
}

export function applyAction(state: GameState, action: GameAction): EngineResult {
  switch (action.type) {
    case "START_GAME": {
      if (state.learnerCode) return fail(state, "The game has already started. Reset progress to start again.");
      const code = action.learnerCode.trim();
      if (!LEARNER_CODE.test(code)) return fail(state, "Use a learner code of 2–16 letters, digits or dashes (no real names).");
      return { state: refreshUnlocks({ ...state, learnerCode: code, startedAt: action.at }) };
    }

    case "SUBMIT_TEST": {
      if (!state.learnerCode) return fail(state, "Start the game first.");
      const missing = TEST_QUESTIONS.filter((q) => !action.answers[q.id]);
      if (missing.length > 0) return fail(state, `Answer every question (${missing.length} left).`);
      for (const q of TEST_QUESTIONS) {
        if (!q.options.some((o) => o.id === action.answers[q.id])) return fail(state, `Unknown option for ${q.id}.`);
      }
      const { score, total } = scoreTest(action.answers);
      const result = { answers: { ...action.answers }, score, total, at: action.at };
      if (action.mode === "pre") {
        if (state.preTest) return fail(state, "The arrival check has already been taken.");
        const next: GameState = {
          ...state,
          preTest: result,
          rewards: { xp: state.rewards.xp + XP.test, badges: addBadge(state.rewards.badges, "first-day") },
        };
        return { state: refreshUnlocks(next) };
      }
      if (state.postTest) return fail(state, "The final check has already been taken.");
      if (!state.preTest) return fail(state, "Take the arrival check first.");
      if (state.missions["m5-quality-board"].status !== "completed") return fail(state, "Finish Quality Day before the final check.");
      return {
        state: {
          ...state,
          postTest: result,
          rewards: { xp: state.rewards.xp + XP.test, badges: addBadge(state.rewards.badges, "road-to-quality") },
        },
      };
    }

    case "START_MISSION": {
      const mission = MISSIONS[action.missionId];
      if (!mission) return fail(state, `Unknown mission "${action.missionId}".`);
      const progress = state.missions[action.missionId];
      if (progress.status === "in_progress") return { state };
      if (progress.status === "completed") return fail(state, "This mission is already completed.");
      if (progress.status === "locked") return fail(state, "This mission is still locked.");
      const missions = { ...state.missions, [action.missionId]: { status: "in_progress" as const, stepIndex: 0, startedAt: action.at } };
      return { state: { ...state, missions } };
    }

    case "ANSWER": {
      const mission = MISSIONS[action.missionId];
      if (!mission) return fail(state, `Unknown mission "${action.missionId}".`);
      const progress = state.missions[action.missionId];
      if (progress.status !== "in_progress") return fail(state, "This mission is not in progress.");
      const step = mission.steps[progress.stepIndex];
      if (!step || step.id !== action.stepId) return fail(state, "That is not the current step.");
      if (!isInteractive(step)) return fail(state, "This step does not take an answer.");
      if (state.results[step.id]) return fail(state, "This step has already been answered.");
      const invalid = validateAnswer(step, action.answer);
      if (invalid) return fail(state, invalid);

      const score = scoreStep(step, action.answer);
      let company = state.company;
      let flags = state.flags;
      let evidence = state.evidence;
      let logText = `${step.title}: ${Math.round(score * 100)}%`;

      if (step.kind === "decision" && action.answer.kind === "decision") {
        const answer = action.answer;
        const option = step.options.find((o) => o.id === answer.optionId)!;
        company = applyCompany(company, option.effects?.company);
        flags = union(flags, option.effects?.setFlags ?? []);
        logText = `${step.title}: chose “${option.label}”`;
      }
      if (step.kind === "evidence" && action.answer.kind === "evidence") {
        const targets = new Set(step.targets);
        const found = action.answer.flagged.filter((id) => targets.has(id));
        evidence = union(evidence, found);
        logText = `${step.title}: flagged ${found.length} of ${step.targets.length} key pieces of evidence`;
      }

      const next: GameState = {
        ...state,
        company,
        flags,
        evidence,
        misconceptions: union(state.misconceptions, misconceptionsRevealed(step, action.answer, score)),
        results: {
          ...state.results,
          [step.id]: { stepId: step.id, missionId: mission.id, answer: action.answer, score, at: action.at },
        },
        rewards: { ...state.rewards, xp: state.rewards.xp + Math.round(score * XP.perStep) },
        log: [...state.log, { at: action.at, missionId: mission.id, stepId: step.id, text: logText }],
      };
      return { state: next };
    }

    case "ADVANCE": {
      const mission = MISSIONS[action.missionId];
      if (!mission) return fail(state, `Unknown mission "${action.missionId}".`);
      const progress = state.missions[action.missionId];
      if (progress.status !== "in_progress") return fail(state, "This mission is not in progress.");
      const step = mission.steps[progress.stepIndex];
      if (!step) return fail(state, "No current step.");
      if (isInteractive(step) && !state.results[step.id]) return fail(state, "Answer this step before moving on.");

      const isLast = progress.stepIndex >= mission.steps.length - 1;
      if (!isLast) {
        const missions = { ...state.missions, [mission.id]: { ...progress, stepIndex: progress.stepIndex + 1 } };
        return { state: { ...state, missions } };
      }
      const completed: GameState = {
        ...state,
        missions: { ...state.missions, [mission.id]: { ...progress, status: "completed", completedAt: action.at } },
      };
      const withRewards: GameState = {
        ...completed,
        rewards: { xp: completed.rewards.xp + XP.missionComplete, badges: badgesOnMissionComplete(completed, mission.id) },
      };
      return { state: refreshUnlocks(withRewards) };
    }

    case "UPDATE_SETTINGS": {
      const s = action.settings;
      if (s.reducedMotion && !["system", "reduce", "full"].includes(s.reducedMotion)) return fail(state, "Unknown motion setting.");
      if (s.textScale && ![1, 1.125, 1.25].includes(s.textScale)) return fail(state, "Unknown text size.");
      return { state: { ...state, settings: { ...state.settings, ...s } } };
    }

    case "RESET": {
      // Keep accessibility settings: they belong to the person, not to the playthrough.
      return { state: { ...createInitialState(), settings: state.settings } };
    }

    case "LOAD": {
      return { state: refreshUnlocks(action.state) };
    }
  }
}

/** Convenience for components: evidence documents that a step lets the learner reopen. */
export function documentsFor(ids: string[] | undefined) {
  return (ids ?? []).map((id) => EVIDENCE[id]).filter(Boolean);
}
