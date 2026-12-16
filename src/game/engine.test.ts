import { describe, expect, it } from "vitest";
import type { GameState, StepAnswer } from "@/types/game";
import type { DecisionStep, EvidenceStep, InteractiveStep, MissionId, SortStep } from "@/types/mission";
import { MISSIONS, MISSION_ORDER, isInteractive } from "@/data/missions";
import { TEST_QUESTIONS } from "@/data/test";
import { applyAction, type GameAction } from "./engine";
import { createInitialState } from "./initial";
import { MISSION_BADGE } from "./rewards";
import { scoreDecision, scoreEvidence, scoreSort } from "./scoring";

let clock = 1000;
const t = () => ++clock;

function ok(state: GameState, action: GameAction): GameState {
  const r = applyAction(state, action);
  expect(r.error, `unexpected error for ${action.type}`).toBeUndefined();
  return r.state;
}

function rejected(state: GameState, action: GameAction): string {
  const r = applyAction(state, action);
  expect(r.state).toBe(state);
  expect(typeof r.error).toBe("string");
  expect(r.error!.length).toBeGreaterThan(0);
  return r.error!;
}

const testAnswers = (correct = true) =>
  Object.fromEntries(TEST_QUESTIONS.map((q) => [q.id, correct ? q.answer : q.options.find((o) => o.id !== q.answer)!.id]));

function bestAnswer(step: InteractiveStep): StepAnswer {
  if (step.kind === "evidence") return { kind: "evidence", flagged: [...step.targets] };
  if (step.kind === "sort") return { kind: "sort", placement: Object.fromEntries(step.items.map((i) => [i.id, i.correct])) };
  return { kind: "decision", optionId: step.options.find((o) => o.correctness === "best")!.id };
}

function started(): GameState {
  return ok(createInitialState(), { type: "START_GAME", learnerCode: "QA-01", at: t() });
}

function withPreTest(): GameState {
  return ok(started(), { type: "SUBMIT_TEST", mode: "pre", answers: testAnswers(), at: t() });
}

/** Plays a mission to completion, using `pick` for each interactive step. */
function playMission(state: GameState, id: MissionId, pick: (s: InteractiveStep) => StepAnswer = bestAnswer): GameState {
  let s = ok(state, { type: "START_MISSION", missionId: id, at: t() });
  for (const step of MISSIONS[id].steps) {
    if (isInteractive(step)) s = ok(s, { type: "ANSWER", missionId: id, stepId: step.id, answer: pick(step), at: t() });
    s = ok(s, { type: "ADVANCE", missionId: id, at: t() });
  }
  return s;
}

/** Plays mission until the first interactive step is current; returns state and step. */
function toFirst<K extends InteractiveStep["kind"]>(state: GameState, id: MissionId, kind: K) {
  let s = ok(state, { type: "START_MISSION", missionId: id, at: t() });
  for (const step of MISSIONS[id].steps) {
    if (step.kind === kind) return { s, step: step as Extract<InteractiveStep, { kind: K }> };
    if (isInteractive(step)) s = ok(s, { type: "ANSWER", missionId: id, stepId: step.id, answer: bestAnswer(step), at: t() });
    s = ok(s, { type: "ADVANCE", missionId: id, at: t() });
  }
  throw new Error(`no ${kind} step in ${id}`);
}

function stepsOf<K extends InteractiveStep["kind"]>(kind: K) {
  return MISSION_ORDER.flatMap((id) => MISSIONS[id].steps.map((step) => ({ id, step }))).filter(
    (x): x is { id: MissionId; step: Extract<InteractiveStep, { kind: K }> } => x.step.kind === kind,
  );
}

describe("START_GAME", () => {
  it("accepts a valid learner code and records the start time", () => {
    const s = ok(createInitialState(), { type: "START_GAME", learnerCode: "  QA-01 ", at: 42 });
    expect(s.learnerCode).toBe("QA-01");
    expect(s.startedAt).toBe(42);
  });
  it("rejects codes with spaces or long real-name-like strings", () => {
    const init = createInitialState();
    rejected(init, { type: "START_GAME", learnerCode: "Ada Lovelace", at: 1 });
    rejected(init, { type: "START_GAME", learnerCode: "AdaLovelaceByronKing", at: 1 });
    rejected(init, { type: "START_GAME", learnerCode: "x", at: 1 });
    rejected(init, { type: "START_GAME", learnerCode: "", at: 1 });
  });
  it("rejects a second start", () => {
    rejected(started(), { type: "START_GAME", learnerCode: "QA-02", at: 2 });
  });
});

describe("pre-test", () => {
  it("is required before m1 unlocks", () => {
    const s = started();
    expect(s.missions["m1-strategy"].status).toBe("locked");
    rejected(s, { type: "START_MISSION", missionId: "m1-strategy", at: t() });
    const p = ok(s, { type: "SUBMIT_TEST", mode: "pre", answers: testAnswers(), at: t() });
    expect(p.missions["m1-strategy"].status).toBe("available");
    expect(p.missions["m2-release-plan"].status).toBe("locked");
    expect(p.preTest!.score).toBe(TEST_QUESTIONS.length);
    expect(p.preTest!.total).toBe(TEST_QUESTIONS.length);
    expect(p.rewards.badges).toContain("first-day");
  });
  it("cannot be submitted before the game starts", () => {
    rejected(createInitialState(), { type: "SUBMIT_TEST", mode: "pre", answers: testAnswers(), at: 1 });
  });
  it("rejects missing answers", () => {
    const a = testAnswers();
    delete a[TEST_QUESTIONS[0].id];
    rejected(started(), { type: "SUBMIT_TEST", mode: "pre", answers: a, at: t() });
  });
  it("rejects an unknown option", () => {
    const a = { ...testAnswers(), [TEST_QUESTIONS[0].id]: "zzz-not-an-option" };
    rejected(started(), { type: "SUBMIT_TEST", mode: "pre", answers: a, at: t() });
  });
  it("rejects a double submit", () => {
    rejected(withPreTest(), { type: "SUBMIT_TEST", mode: "pre", answers: testAnswers(), at: t() });
  });
  it("scores wrong answers as 0", () => {
    const s = ok(started(), { type: "SUBMIT_TEST", mode: "pre", answers: testAnswers(false), at: t() });
    expect(s.preTest!.score).toBe(0);
  });
});

describe("START_MISSION", () => {
  it("rejects a locked mission", () => {
    rejected(withPreTest(), { type: "START_MISSION", missionId: "m2-release-plan", at: t() });
  });
  it("starts an available mission at step 0", () => {
    const s = ok(withPreTest(), { type: "START_MISSION", missionId: "m1-strategy", at: 77 });
    expect(s.missions["m1-strategy"]).toMatchObject({ status: "in_progress", stepIndex: 0, startedAt: 77 });
  });
  it("rejects a completed mission", () => {
    const s = playMission(withPreTest(), "m1-strategy");
    rejected(s, { type: "START_MISSION", missionId: "m1-strategy", at: t() });
  });
  it("rejects an unknown mission id", () => {
    rejected(withPreTest(), { type: "START_MISSION", missionId: "m9-nope" as MissionId, at: t() });
  });
});

describe("ANSWER / ADVANCE validation", () => {
  it("rejects answering a mission that is not in progress", () => {
    const s = withPreTest();
    const step = MISSIONS["m1-strategy"].steps.find(isInteractive)!;
    rejected(s, { type: "ANSWER", missionId: "m1-strategy", stepId: step.id, answer: bestAnswer(step), at: t() });
  });
  it("rejects a step id that is not the current step", () => {
    const { s } = toFirst(withPreTest(), "m1-strategy", "sort");
    const ev = MISSIONS["m1-strategy"].steps.find((x) => x.kind === "evidence") as EvidenceStep;
    rejected(s, { type: "ANSWER", missionId: "m1-strategy", stepId: ev.id, answer: bestAnswer(ev), at: t() });
    rejected(s, { type: "ANSWER", missionId: "m1-strategy", stepId: "no-such-step", answer: { kind: "evidence", flagged: [] }, at: t() });
  });
  it("rejects answering a non-interactive step", () => {
    const s = ok(withPreTest(), { type: "START_MISSION", missionId: "m1-strategy", at: t() });
    const first = MISSIONS["m1-strategy"].steps[0];
    expect(isInteractive(first)).toBe(false);
    rejected(s, { type: "ANSWER", missionId: "m1-strategy", stepId: first.id, answer: { kind: "evidence", flagged: [] }, at: t() });
  });
  it("rejects answering twice", () => {
    const { s, step } = toFirst(withPreTest(), "m1-strategy", "evidence");
    const a = ok(s, { type: "ANSWER", missionId: "m1-strategy", stepId: step.id, answer: bestAnswer(step), at: t() });
    rejected(a, { type: "ANSWER", missionId: "m1-strategy", stepId: step.id, answer: bestAnswer(step), at: t() });
  });
  it("rejects the wrong answer kind", () => {
    const { s, step } = toFirst(withPreTest(), "m1-strategy", "evidence");
    rejected(s, { type: "ANSWER", missionId: "m1-strategy", stepId: step.id, answer: { kind: "decision", optionId: "a" }, at: t() });
  });
  it("rejects a decision with an unknown option", () => {
    const { s, step } = toFirst(withPreTest(), "m1-strategy", "decision");
    rejected(s, { type: "ANSWER", missionId: "m1-strategy", stepId: step.id, answer: { kind: "decision", optionId: "nope" }, at: t() });
  });
  it("rejects a sort with an unplaced item or an unknown bucket", () => {
    const { s, step } = toFirst(withPreTest(), "m1-strategy", "sort");
    const full = (bestAnswer(step) as Extract<StepAnswer, { kind: "sort" }>).placement;
    const missing = { ...full };
    delete missing[step.items[0].id];
    rejected(s, { type: "ANSWER", missionId: "m1-strategy", stepId: step.id, answer: { kind: "sort", placement: missing }, at: t() });
    const badBucket = { ...full, [step.items[0].id]: "no-such-bucket" };
    rejected(s, { type: "ANSWER", missionId: "m1-strategy", stepId: step.id, answer: { kind: "sort", placement: badBucket }, at: t() });
  });
  it("blocks ADVANCE before an interactive step is answered", () => {
    const { s } = toFirst(withPreTest(), "m1-strategy", "evidence");
    rejected(s, { type: "ADVANCE", missionId: "m1-strategy", at: t() });
  });
  it("rejects ADVANCE on a mission not in progress", () => {
    rejected(withPreTest(), { type: "ADVANCE", missionId: "m1-strategy", at: t() });
  });
});

describe("full playthrough with best answers", () => {
  const pre = withPreTest();
  let s = pre;
  const statusAfter: Record<string, string>[] = [];
  for (const id of MISSION_ORDER) {
    s = playMission(s, id);
    statusAfter.push(Object.fromEntries(MISSION_ORDER.map((m) => [m, s.missions[m].status])));
  }
  const end = s;

  it("completes every mission", () => {
    for (const id of MISSION_ORDER) expect(end.missions[id].status).toBe("completed");
  });
  it("unlocks m5 only after m1–m4 are completed", () => {
    for (let i = 0; i < 3; i++) expect(statusAfter[i]["m5-quality-board"]).toBe("locked");
    expect(statusAfter[3]["m5-quality-board"]).toBe("available");
  });
  it("unlocks missions in order", () => {
    expect(pre.missions["m2-release-plan"].status).toBe("locked");
    expect(statusAfter[0]["m2-release-plan"]).toBe("available");
    expect(statusAfter[0]["m3-broken-team"]).toBe("locked");
  });
  it("awards all mission badges plus sharp-calls and evidence-hunter", () => {
    for (const id of MISSION_ORDER) expect(end.rewards.badges).toContain(MISSION_BADGE[id]);
    expect(end.rewards.badges).toContain("sharp-calls");
    expect(end.rewards.badges).toContain("evidence-hunter");
    expect(end.rewards.xp).toBeGreaterThan(0);
  });
  it("keeps company stats in 0..100", () => {
    for (const v of Object.values(end.company)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
  });
  it("sets the decision flags", () => {
    for (const f of ["strategy_shared", "plan_committed", "corrective_action"]) expect(end.flags).toContain(f);
    expect(end.flags).not.toContain("released_unready");
  });
  it("scores every interactive step 1 and records no misconceptions", () => {
    for (const r of Object.values(end.results)) expect(r.score).toBe(1);
    expect(end.misconceptions).toEqual([]);
    expect(end.evidence.length).toBeGreaterThan(0);
  });
  it("allows the post-test only after m5 and the pre-test", () => {
    const beforeM5 = playMission(playMission(playMission(playMission(withPreTest(), "m1-strategy"), "m2-release-plan"), "m3-broken-team"), "m4-quality-crisis");
    rejected(beforeM5, { type: "SUBMIT_TEST", mode: "post", answers: testAnswers(), at: t() });
    const noPre: GameState = { ...end, preTest: null };
    rejected(noPre, { type: "SUBMIT_TEST", mode: "post", answers: testAnswers(), at: t() });
    const post = ok(end, { type: "SUBMIT_TEST", mode: "post", answers: testAnswers(), at: t() });
    expect(post.postTest).not.toBeNull();
    expect(post.rewards.badges).toContain("road-to-quality");
    rejected(post, { type: "SUBMIT_TEST", mode: "post", answers: testAnswers(), at: t() });
  });
});

describe("scoring", () => {
  it("evidence = hits / (targets + false flags)", () => {
    const { step } = stepsOf("evidence")[0];
    expect(step.targets.length).toBeGreaterThanOrEqual(2);
    expect(scoreEvidence(step, step.targets)).toBe(1);
    expect(scoreEvidence(step, [])).toBe(0);
    const n = step.targets.length;
    expect(scoreEvidence(step, [step.targets[0]])).toBeCloseTo(1 / n);
    expect(scoreEvidence(step, [...step.targets, "noise-1", "noise-2"])).toBeCloseTo(n / (n + 2));
    expect(scoreEvidence(step, [step.targets[0], step.targets[0]])).toBeCloseTo(1 / n);
  });
  it("evidence score through the engine and evidence collection", () => {
    const { s, step } = toFirst(withPreTest(), "m1-strategy", "evidence");
    const a = ok(s, { type: "ANSWER", missionId: "m1-strategy", stepId: step.id, answer: { kind: "evidence", flagged: [step.targets[0], "noise"] }, at: t() });
    expect(a.results[step.id].score).toBeCloseTo(1 / (step.targets.length + 1));
    expect(a.evidence).toEqual([step.targets[0]]);
  });
  it("sort = fraction of correctly placed items", () => {
    const { step } = stepsOf("sort")[0];
    const placement = Object.fromEntries(step.items.map((i) => [i.id, i.correct]));
    expect(scoreSort(step, placement)).toBe(1);
    const other = step.buckets.find((b) => b.id !== step.items[0].correct)!.id;
    expect(scoreSort(step, { ...placement, [step.items[0].id]: other })).toBeCloseTo((step.items.length - 1) / step.items.length);
  });
  it("decision best/partial/wrong = 1/0.5/0", () => {
    const all = stepsOf("decision").map((x) => x.step);
    for (const c of ["best", "partial", "wrong"] as const) {
      const step = all.find((d) => d.options.some((o) => o.correctness === c));
      expect(step, `a decision with a ${c} option`).toBeDefined();
      const o = step!.options.find((x) => x.correctness === c)!;
      expect(scoreDecision(step!, o.id)).toBe({ best: 1, partial: 0.5, wrong: 0 }[c]);
    }
  });
});

describe("misconceptions", () => {
  it("are recorded when a decision option with misconceptionId is chosen", () => {
    const found = stepsOf("decision").find((x) => x.id === "m1-strategy" && x.step.options.some((o) => o.misconceptionId));
    expect(found).toBeDefined();
    const step = found!.step as DecisionStep;
    const opt = step.options.find((o) => o.misconceptionId)!;
    let s = ok(withPreTest(), { type: "START_MISSION", missionId: "m1-strategy", at: t() });
    for (const st of MISSIONS["m1-strategy"].steps) {
      if (st.id === step.id) break;
      if (isInteractive(st)) s = ok(s, { type: "ANSWER", missionId: "m1-strategy", stepId: st.id, answer: bestAnswer(st), at: t() });
      s = ok(s, { type: "ADVANCE", missionId: "m1-strategy", at: t() });
    }
    s = ok(s, { type: "ANSWER", missionId: "m1-strategy", stepId: step.id, answer: { kind: "decision", optionId: opt.id }, at: t() });
    expect(s.misconceptions).toContain(opt.misconceptionId);
  });
  it("are recorded when a sort step with misconceptionId scores < 0.75, not otherwise", () => {
    const { s, step } = toFirst(withPreTest(), "m1-strategy", "sort");
    const sort = step as SortStep;
    expect(sort.misconceptionId).toBeTruthy();
    // place everything in a wrong bucket where possible
    const wrong = Object.fromEntries(sort.items.map((i) => [i.id, sort.buckets.find((b) => b.id !== i.correct)!.id]));
    const bad = ok(s, { type: "ANSWER", missionId: "m1-strategy", stepId: sort.id, answer: { kind: "sort", placement: wrong }, at: t() });
    expect(bad.results[sort.id].score).toBeLessThan(0.75);
    expect(bad.misconceptions).toContain(sort.misconceptionId);
    const good = ok(s, { type: "ANSWER", missionId: "m1-strategy", stepId: sort.id, answer: bestAnswer(sort), at: t() });
    expect(good.misconceptions).not.toContain(sort.misconceptionId);
  });
});

describe("RESET / UPDATE_SETTINGS", () => {
  it("RESET keeps settings and clears progress", () => {
    let s = playMission(withPreTest(), "m1-strategy");
    s = ok(s, { type: "UPDATE_SETTINGS", settings: { reducedMotion: "reduce", textScale: 1.25 } });
    const r = ok(s, { type: "RESET" });
    expect(r.settings).toEqual({ reducedMotion: "reduce", textScale: 1.25 });
    expect(r.learnerCode).toBeNull();
    expect(r.preTest).toBeNull();
    expect(r.results).toEqual({});
    expect(r.rewards).toEqual({ xp: 0, badges: [] });
    expect(r.flags).toEqual([]);
    for (const id of MISSION_ORDER) expect(r.missions[id].status).toBe("locked");
  });
  it("UPDATE_SETTINGS rejects invalid values", () => {
    const s = started();
    rejected(s, { type: "UPDATE_SETTINGS", settings: { reducedMotion: "fast" as never } });
    rejected(s, { type: "UPDATE_SETTINGS", settings: { textScale: 3 as never } });
    expect(ok(s, { type: "UPDATE_SETTINGS", settings: { textScale: 1.125 } }).settings.textScale).toBe(1.125);
  });
});
