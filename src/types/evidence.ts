import type { TmmiRef } from "./tmmi";

export type EvidenceKind = "email" | "wiki" | "metric" | "minutes" | "plan" | "notes" | "story" | "chat" | "record" | "log" | "queue";

/** A sentence the learner can flag as evidence. Whether it is relevant is decided per step. */
export interface EvidenceFragment {
  id: string;
  text: string;
  /** Expert note shown after the learner submits: why this is (or is not) evidence. */
  note: string;
  refs: TmmiRef[];
}

export type EvidencePart = string | EvidenceFragment;

export interface EvidenceBlock {
  type: "heading" | "para" | "bullet" | "quote" | "row" | "meta";
  parts: EvidencePart[];
}

export interface EvidenceDoc {
  id: string;
  code: string; // "E1"
  title: string;
  kind: EvidenceKind;
  from: string;
  date: string;
  blocks: EvidenceBlock[];
}
