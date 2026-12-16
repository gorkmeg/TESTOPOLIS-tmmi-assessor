/**
 * TMMi v2.0 model types. Only the Level 2 process areas in the registered scope
 * (K1, K2, K3) are modelled. Naming follows v2.0: goals are "G1", practices "P1.1".
 * Never use the R1.3 "SG/SP" naming here (SENG 440 version trap).
 */

export type ScopeUnit = "K1" | "K2" | "K3";

export type ProcessAreaId = "TPS" | "TPL" | "TMC" | "TDE" | "TEV" | "IH";

/** A practice heading as printed in the TMMi Framework v2.0. */
export interface TmmiPractice {
  id: string; // "P1.1"
  title: string;
  page: number;
}

export interface TmmiGoal {
  id: string; // "G1"
  title: string;
  page: number;
  /** One-sentence paraphrase of the goal statement, written by the team. */
  summary: string;
  practices: TmmiPractice[];
}

export interface ProcessArea {
  id: ProcessAreaId;
  number: string; // "2.1"
  name: string;
  unit: ScopeUnit;
  pages: [number, number];
  /** Paraphrase of the "Purpose" section. */
  purpose: string;
  goals: TmmiGoal[];
}

/**
 * Pointer from a piece of game content into the TMMi v2.0 text.
 * `verified` is true only when a person has checked the page against the PDF.
 */
export interface TmmiRef {
  pa: ProcessAreaId;
  goal: string;
  practice?: string;
  page: number;
  verified: boolean;
}

export type OutcomeId = "LO1" | "LO2" | "LO3" | "LO4" | "LO5";

export type BloomLevel = "understand" | "apply" | "analyze" | "evaluate";

export interface LearningOutcome {
  id: OutcomeId;
  text: string;
  bloom: BloomLevel;
  unit: ScopeUnit;
  refs: TmmiRef[];
}

export interface Misconception {
  id: string; // "MC1"
  belief: string;
  correction: string;
  refs: TmmiRef[];
  /** Step ids where the misconception is deliberately built in. */
  appearsIn: string[];
}
