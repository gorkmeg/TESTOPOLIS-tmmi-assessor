import type { OutcomeId, TmmiRef } from "./tmmi";
import type { BuildingId, CharacterId, CompanyStats } from "./game";

export type MissionId = "m1-strategy" | "m2-release-plan" | "m3-broken-team" | "m4-quality-crisis" | "m5-quality-board";

export type Speaker = CharacterId | "alex" | "narrator";

/** Story text can vary with earlier decisions (flags). */
export interface Conditional {
  ifFlag?: string;
  ifNotFlag?: string;
}

export interface DialogueLine extends Conditional {
  speaker: Speaker;
  text: string;
}

/** Shared fields every interactive step carries (MR7: every task has a why + TMMi basis). */
interface StepBase {
  id: string;
  title: string;
  outcome?: OutcomeId;
  refs: TmmiRef[];
  /** Expert explanation shown after the learner answers. */
  why: string;
  misconceptionId?: string;
}

export interface DialogueStep {
  kind: "dialogue";
  id: string;
  title: string;
  lines: DialogueLine[];
}

/** A briefing card that introduces the purpose and goals of a process area. */
export interface BriefingStep {
  kind: "briefing";
  id: string;
  title: string;
  processAreas: TmmiRef["pa"][];
  note: string;
}

/** Learner reads documents and flags the fragments that are evidence. */
export interface EvidenceStep extends StepBase {
  kind: "evidence";
  prompt: string;
  documents: string[]; // evidence document ids
  /** Fragment ids that the expert considers relevant. */
  targets: string[];
}

export interface SortBucket {
  id: string;
  label: string;
  hint?: string;
}

export interface SortItem {
  id: string;
  label: string;
  detail?: string;
  correct: string; // bucket id
  why: string;
}

/** Drag-and-drop (or keyboard pick-and-place) classification. */
export interface SortStep extends StepBase {
  kind: "sort";
  prompt: string;
  buckets: SortBucket[];
  items: SortItem[];
}

export type Correctness = "best" | "partial" | "wrong";

export interface DecisionOption {
  id: string;
  label: string;
  correctness: Correctness;
  feedback: string;
  effects?: {
    company?: Partial<CompanyStats>;
    setFlags?: string[];
  };
  /** Set when choosing this option reveals a built-in misconception. */
  misconceptionId?: string;
}

/** A committed choice with story consequences. */
export interface DecisionStep extends StepBase {
  kind: "decision";
  prompt: string;
  speaker?: Speaker;
  context?: string;
  /** Evidence document ids the learner can reopen while deciding. */
  documents?: string[];
  options: DecisionOption[];
}

export type MissionStep = DialogueStep | BriefingStep | EvidenceStep | SortStep | DecisionStep;

export type InteractiveStep = EvidenceStep | SortStep | DecisionStep;

export type MissionLayout = "document-desk" | "planning-wall" | "team-floor" | "lab-console" | "board-room";

export interface Mission {
  id: MissionId;
  chapter: number;
  chapterTitle: string;
  title: string;
  tagline: string;
  building: BuildingId;
  layout: MissionLayout;
  units: ("K1" | "K2" | "K3")[];
  outcomes: OutcomeId[];
  minutes: number;
  /** Missions that must be completed first. */
  requires: MissionId[];
  /** Pre-test must be done before this mission opens. */
  requiresPreTest?: boolean;
  host: CharacterId;
  steps: MissionStep[];
}
