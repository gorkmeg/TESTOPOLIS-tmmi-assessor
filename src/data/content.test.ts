import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { TmmiRef } from "@/types/tmmi";
import type { BriefingStep } from "@/types/mission";
import { MISSIONS, MISSION_ORDER, allInteractiveSteps, findStep } from "./missions";
import { EVIDENCE, findFragment } from "./evidence";
import { MISCONCEPTIONS, OUTCOMES, OUTCOME_ORDER } from "./outcomes";
import { TEST_QUESTIONS } from "./test";
import { PROCESS_AREAS } from "./tmmi";

const steps = allInteractiveSteps();

function refProblem(r: TmmiRef): string | null {
  const pa = PROCESS_AREAS[r.pa];
  if (!pa) return `unknown PA ${r.pa}`;
  const g = pa.goals.find((x) => x.id === r.goal);
  if (!g) return `unknown goal ${r.pa} ${r.goal}`;
  if (r.page < pa.pages[0] || r.page > pa.pages[1]) return `page ${r.page} outside ${r.pa} ${pa.pages.join("-")}`;
  if (r.practice) {
    const p = g.practices.find((x) => x.id === r.practice);
    if (!p) return `unknown practice ${r.pa} ${r.goal} ${r.practice}`;
    if (p.page !== r.page) return `${r.pa} ${r.practice} page ${r.page} != ${p.page}`;
  } else if (g.page !== r.page) return `${r.pa} ${r.goal} page ${r.page} != ${g.page}`;
  return null;
}

function allRefs(): { where: string; ref: TmmiRef }[] {
  const out: { where: string; ref: TmmiRef }[] = [];
  for (const s of steps) for (const r of s.refs) out.push({ where: `step ${s.id}`, ref: r });
  for (const o of Object.values(OUTCOMES)) for (const r of o.refs) out.push({ where: `outcome ${o.id}`, ref: r });
  for (const m of Object.values(MISCONCEPTIONS)) for (const r of m.refs) out.push({ where: `misconception ${m.id}`, ref: r });
  for (const q of TEST_QUESTIONS) for (const r of q.refs) out.push({ where: `question ${q.id}`, ref: r });
  for (const d of Object.values(EVIDENCE))
    for (const b of d.blocks) for (const p of b.parts) if (typeof p !== "string") for (const r of p.refs) out.push({ where: `fragment ${p.id}`, ref: r });
  return out;
}

describe("content integrity", () => {
  it("every interactive step has a why and at least one ref", () => {
    for (const s of steps) {
      expect(s.why.trim(), s.id).not.toBe("");
      expect(s.refs.length, s.id).toBeGreaterThanOrEqual(1);
    }
  });
  it("every ref points to an existing PA/goal/practice and page", () => {
    const problems = allRefs()
      .map(({ where, ref }) => [where, refProblem(ref)] as const)
      .filter(([, p]) => p)
      .map(([w, p]) => `${w}: ${p}`);
    expect(problems).toEqual([]);
  });
  it("evidence steps point to existing documents and fragments", () => {
    for (const s of steps) {
      if (s.kind !== "evidence") continue;
      expect(s.targets.length, s.id).toBeGreaterThan(0);
      for (const d of s.documents) expect(EVIDENCE[d], `${s.id} doc ${d}`).toBeDefined();
      for (const tId of s.targets) {
        const f = findFragment(tId);
        expect(f, `${s.id} target ${tId}`).not.toBeNull();
        expect(s.documents, `${s.id} target ${tId} doc`).toContain(f!.doc.id);
      }
    }
  });
  it("decision documents exist", () => {
    for (const s of steps) if (s.kind === "decision") for (const d of s.documents ?? []) expect(EVIDENCE[d], `${s.id} doc ${d}`).toBeDefined();
  });
  it("decision steps have exactly one best option", () => {
    for (const s of steps) if (s.kind === "decision") expect(s.options.filter((o) => o.correctness === "best").length, s.id).toBe(1);
  });
  it("sort items point to existing buckets", () => {
    for (const s of steps) {
      if (s.kind !== "sort") continue;
      const ids = s.buckets.map((b) => b.id);
      for (const i of s.items) expect(ids, `${s.id} item ${i.id}`).toContain(i.correct);
    }
  });
  it("step ids are unique", () => {
    const ids = MISSION_ORDER.flatMap((id) => MISSIONS[id].steps.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("has at least 6 evidence documents and 6 interactive steps", () => {
    expect(Object.keys(EVIDENCE).length).toBeGreaterThanOrEqual(6);
    expect(steps.length).toBeGreaterThanOrEqual(6);
  });
  it("has at least 8 test questions covering every outcome, with valid answers", () => {
    expect(TEST_QUESTIONS.length).toBeGreaterThanOrEqual(8);
    for (const o of OUTCOME_ORDER) expect(TEST_QUESTIONS.some((q) => q.outcome === o), o).toBe(true);
    for (const q of TEST_QUESTIONS) expect(q.options.map((o) => o.id), q.id).toContain(q.answer);
  });
  it("has 3–5 outcomes with at least 2 at apply/analyze/evaluate", () => {
    const outs = Object.values(OUTCOMES);
    expect(outs.length).toBeGreaterThanOrEqual(3);
    expect(outs.length).toBeLessThanOrEqual(5);
    expect(outs.filter((o) => ["apply", "analyze", "evaluate"].includes(o.bloom)).length).toBeGreaterThanOrEqual(2);
  });
  it("has at least 3 misconceptions, all wired to existing steps", () => {
    expect(Object.keys(MISCONCEPTIONS).length).toBeGreaterThanOrEqual(3);
    for (const m of Object.values(MISCONCEPTIONS)) {
      expect(m.appearsIn.length, m.id).toBeGreaterThan(0);
      for (const id of m.appearsIn) expect(findStep(id), `${m.id} appearsIn ${id}`).not.toBeNull();
    }
    const used = steps.flatMap((s) => [s.misconceptionId, ...(s.kind === "decision" ? s.options.map((o) => o.misconceptionId) : [])]).filter(Boolean) as string[];
    for (const id of used) expect(MISCONCEPTIONS[id], `misconception ${id}`).toBeDefined();
  });
  it("each scope unit has at least 2 distinct goals referenced by interactive steps", () => {
    for (const unit of ["K1", "K2", "K3"] as const) {
      const goals = new Set(steps.flatMap((s) => s.refs).filter((r) => PROCESS_AREAS[r.pa].unit === unit).map((r) => `${r.pa}:${r.goal}`));
      expect(goals.size, unit).toBeGreaterThanOrEqual(2);
    }
  });
  it("all 21 goals in scope are briefed (every PA appears in a briefing)", () => {
    const totalGoals = Object.values(PROCESS_AREAS).reduce((n, pa) => n + pa.goals.length, 0);
    expect(totalGoals).toBe(21);
    const briefed = new Set(
      MISSION_ORDER.flatMap((id) => MISSIONS[id].steps.filter((s): s is BriefingStep => s.kind === "briefing").flatMap((s) => s.processAreas)),
    );
    for (const pa of Object.keys(PROCESS_AREAS)) expect(briefed.has(pa as never), pa).toBe(true);
  });
  it("uses no R1.3 SG/SP naming anywhere in src/data", () => {
    const root = fileURLToPath(new URL(".", import.meta.url));
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.tsx?$/.test(f) && !f.endsWith(".test.ts")) files.push(p);
      }
    };
    walk(root);
    expect(files.length).toBeGreaterThan(0);
    const hits = files.filter((f) => /\bS[GP]\d/.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });
});
