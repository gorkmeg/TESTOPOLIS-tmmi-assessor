import type { GameState, StepAnswer, TestResult } from "@/types/game";
import type { Correctness, DecisionStep, EvidenceStep, InteractiveStep, SortStep } from "@/types/mission";
import type { OutcomeId } from "@/types/tmmi";
import { allInteractiveSteps } from "@/data/missions";
import { OUTCOME_ORDER } from "@/data/outcomes";
import { TEST_QUESTIONS } from "@/data/test";

export const CORRECTNESS_SCORE: Record<Correctness, number> = { best: 1, partial: 0.5, wrong: 0 };

/** Evidence: hits / (targets + false flags) — rewards finding evidence and penalizes flagging noise. */
export function scoreEvidence(step: EvidenceStep, flagged: string[]): number {
  const targets = new Set(step.targets);
  const unique = [...new Set(flagged)];
  const hits = unique.filter((id) => targets.has(id)).length;
  const falseFlags = unique.length - hits;
  const denom = targets.size + falseFlags;
  return denom === 0 ? 1 : hits / denom;
}

export function scoreSort(step: SortStep, placement: Record<string, string>): number {
  if (step.items.length === 0) return 1;
  const correct = step.items.filter((item) => placement[item.id] === item.correct).length;
  return correct / step.items.length;
}

export function scoreDecision(step: DecisionStep, optionId: string): number {
  const option = step.options.find((o) => o.id === optionId);
  return option ? CORRECTNESS_SCORE[option.correctness] : 0;
}

/** Returns an error message when the answer does not fit the step, otherwise null. */
export function validateAnswer(step: InteractiveStep, answer: StepAnswer): string | null {
  if (answer.kind !== step.kind) return `Answer kind "${answer.kind}" does not match step kind "${step.kind}".`;
  if (answer.kind === "decision" && step.kind === "decision") {
    return step.options.some((o) => o.id === answer.optionId) ? null : `Unknown option "${answer.optionId}".`;
  }
  if (answer.kind === "sort" && step.kind === "sort") {
    const buckets = new Set(step.buckets.map((b) => b.id));
    for (const item of step.items) {
      const placed = answer.placement[item.id];
      if (!placed) return `Item "${item.id}" has not been placed.`;
      if (!buckets.has(placed)) return `Unknown bucket "${placed}".`;
    }
    const known = new Set(step.items.map((i) => i.id));
    for (const key of Object.keys(answer.placement)) if (!known.has(key)) return `Unknown item "${key}".`;
    return null;
  }
  if (answer.kind === "evidence") {
    return null; // any set of fragment ids is a valid (possibly poor) answer
  }
  return "Invalid answer.";
}

export function scoreStep(step: InteractiveStep, answer: StepAnswer): number {
  if (answer.kind === "evidence" && step.kind === "evidence") return scoreEvidence(step, answer.flagged);
  if (answer.kind === "sort" && step.kind === "sort") return scoreSort(step, answer.placement);
  if (answer.kind === "decision" && step.kind === "decision") return scoreDecision(step, answer.optionId);
  return 0;
}

/** Misconceptions revealed by an answer (decision option, or a sort step answered weakly). */
export function misconceptionsRevealed(step: InteractiveStep, answer: StepAnswer, score: number): string[] {
  if (step.kind === "decision" && answer.kind === "decision") {
    const option = step.options.find((o) => o.id === answer.optionId);
    return option?.misconceptionId ? [option.misconceptionId] : [];
  }
  if (step.kind === "sort" && step.misconceptionId && score < 0.75) return [step.misconceptionId];
  return [];
}

export function scoreTest(answers: Record<string, string>): { score: number; total: number } {
  const score = TEST_QUESTIONS.filter((q) => answers[q.id] === q.answer).length;
  return { score, total: TEST_QUESTIONS.length };
}

export function testByOutcome(result: TestResult | null): Record<OutcomeId, { correct: number; total: number }> {
  const out = Object.fromEntries(OUTCOME_ORDER.map((o) => [o, { correct: 0, total: 0 }])) as Record<OutcomeId, { correct: number; total: number }>;
  for (const q of TEST_QUESTIONS) {
    out[q.outcome].total += 1;
    if (result && result.answers[q.id] === q.answer) out[q.outcome].correct += 1;
  }
  return out;
}

/** Learning achievement: average step score per outcome (null when no step answered yet). */
export function outcomeMastery(state: GameState): Record<OutcomeId, number | null> {
  const sums = Object.fromEntries(OUTCOME_ORDER.map((o) => [o, { sum: 0, n: 0 }])) as Record<OutcomeId, { sum: number; n: number }>;
  for (const step of allInteractiveSteps()) {
    if (!step.outcome) continue;
    const r = state.results[step.id];
    if (!r) continue;
    sums[step.outcome].sum += r.score;
    sums[step.outcome].n += 1;
  }
  return Object.fromEntries(OUTCOME_ORDER.map((o) => [o, sums[o].n ? sums[o].sum / sums[o].n : null])) as Record<OutcomeId, number | null>;
}

export function missionScore(state: GameState, stepIds: string[]): number | null {
  const scores = stepIds.map((id) => state.results[id]?.score).filter((s): s is number => typeof s === "number");
  if (scores.length === 0) return null;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}
