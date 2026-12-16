import type { MissionId } from "./mission";
import type { OutcomeId, TmmiRef } from "./tmmi";

export type BuildingId = "hq" | "planning" | "team" | "lab" | "assessment";

export type CharacterId = "emma" | "david" | "lucas" | "sophia";

export interface Character {
  id: CharacterId;
  name: string;
  role: string;
  color: string;
  bio: string;
}

export interface Building {
  id: BuildingId;
  name: string;
  blurb: string;
  missionId: MissionId;
  /** Isometric grid position of the building footprint (column, row). */
  grid: { col: number; row: number };
  accent: string;
}

/** Company progress — a story measure of NOVA, separate from rewards and learning. */
export interface CompanyStats {
  clarity: number; // shared understanding of testing (policy/strategy)
  capability: number; // people, skills, resources
  confidence: number; // release confidence / product quality visibility
  trust: number; // stakeholder trust
}

export type CompanyStat = keyof CompanyStats;

export type MissionStatus = "locked" | "available" | "in_progress" | "completed";

export interface MissionProgress {
  status: MissionStatus;
  stepIndex: number;
  startedAt?: number;
  completedAt?: number;
}

/** The learner's committed answer for one interactive step. */
export type StepAnswer =
  | { kind: "evidence"; flagged: string[] }
  | { kind: "sort"; placement: Record<string, string> }
  | { kind: "decision"; optionId: string };

export interface StepResult {
  stepId: string;
  missionId: MissionId;
  answer: StepAnswer;
  /** 0..1 — learning score for this step. */
  score: number;
  at: number;
}

export interface QuizQuestion {
  id: string;
  outcome: OutcomeId;
  stem: string;
  options: { id: string; text: string }[];
  answer: string;
  why: string;
  refs: TmmiRef[];
}

export interface TestResult {
  answers: Record<string, string>;
  score: number; // number correct
  total: number;
  at: number;
}

export interface Rewards {
  xp: number;
  badges: string[];
}

export interface Settings {
  reducedMotion: "system" | "reduce" | "full";
  textScale: 1 | 1.125 | 1.25;
}

export interface LogEntry {
  at: number;
  missionId: MissionId;
  stepId: string;
  text: string;
}

export interface GameState {
  version: 1;
  learnerCode: string | null;
  startedAt: number | null;
  missions: Record<MissionId, MissionProgress>;
  results: Record<string, StepResult>;
  evidence: string[];
  flags: string[];
  company: CompanyStats;
  rewards: Rewards;
  preTest: TestResult | null;
  postTest: TestResult | null;
  settings: Settings;
  /** Misconception ids the learner ran into (chose or sorted into). */
  misconceptions: string[];
  log: LogEntry[];
}
