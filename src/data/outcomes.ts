import type { LearningOutcome, Misconception, OutcomeId } from "@/types/tmmi";
import { ref } from "./tmmi";

/** SENG 440 MR3: 3–5 measurable outcomes, at least two at apply / analyze / evaluate. */
export const OUTCOMES: Record<OutcomeId, LearningOutcome> = {
  LO1: {
    id: "LO1",
    bloom: "analyze",
    unit: "K1",
    text: "Analyze company documents to tell a test policy, a test strategy and test performance indicators apart, and check whether test goals trace back to business needs.",
    refs: [ref("TPS", "G1", "P1.1"), ref("TPS", "G1", "P1.2"), ref("TPS", "G2", "P2.1"), ref("TPS", "G3", "P3.1")],
  },
  LO2: {
    id: "LO2",
    bloom: "evaluate",
    unit: "K1",
    text: "Evaluate whether testing is institutionalized in a team by checking governance, training, resources, responsibilities and configuration management — not only whether a process document exists.",
    refs: [ref("IH", "G1", "P1.3"), ref("IH", "G2", "P2.2"), ref("IH", "G2", "P2.3"), ref("IH", "G2", "P2.4"), ref("IH", "G3", "P3.1")],
  },
  LO3: {
    id: "LO3",
    bloom: "apply",
    unit: "K2",
    text: "Apply likelihood and impact to prioritize product risks, and choose measurable entry and exit criteria for a test level.",
    refs: [ref("TPL", "G1", "P1.2"), ref("TPL", "G2", "P2.1"), ref("TPL", "G2", "P2.3"), ref("TPL", "G2", "P2.4")],
  },
  LO4: {
    id: "LO4",
    bloom: "evaluate",
    unit: "K2",
    text: "Evaluate test progress and product quality data against the plan and exit criteria, and select a corrective action that is agreed with stakeholders and followed to closure.",
    refs: [ref("TPL", "G5", "P5.1"), ref("TMC", "G2", "P2.2"), ref("TMC", "G2", "P2.4"), ref("TMC", "G3", "P3.1"), ref("TMC", "G3", "P3.2")],
  },
  LO5: {
    id: "LO5",
    bloom: "apply",
    unit: "K3",
    text: "Apply test design and environment practices: derive risk-based test conditions, decide whether the test object and environment are ready (smoke tests), and decide the disposition of test incidents.",
    refs: [ref("TDE", "G1", "P1.2"), ref("TDE", "G3", "P3.1"), ref("TDE", "G4", "P4.1"), ref("TEV", "G2", "P2.2"), ref("TEV", "G2", "P2.4")],
  },
};

export const OUTCOME_ORDER: OutcomeId[] = ["LO1", "LO2", "LO3", "LO4", "LO5"];

/** SENG 440 MR7: at least 3 deliberately built-in misconceptions. */
export const MISCONCEPTIONS: Record<string, Misconception> = {
  MC1: {
    id: "MC1",
    belief: "The test policy and the test strategy are the same document.",
    correction:
      "The test policy says why NOVA tests and what testing must achieve, aligned with the business (quality) policy. The test strategy says how: which test levels and types, their objectives, responsibilities and entry/exit criteria. The strategy is built on the policy.",
    refs: [ref("TPS", "G1", "P1.2"), ref("TPS", "G2", "P2.1")],
    appearsIn: ["m1-sort-tps"],
  },
  MC2: {
    id: "MC2",
    belief: "Once a test process is written down (or a tool is bought), it is implemented.",
    correction:
      "Implementation and Habit asks for more than a document: people are trained, responsibility and resources are provided, and the use of the process is monitored. A process that nobody follows is not institutionalized.",
    refs: [ref("IH", "G2", "P2.2"), ref("IH", "G2", "P2.3"), ref("IH", "G2", "P2.4")],
    appearsIn: ["m3-decision-training", "m3-decision-habit", "m5-decision-level"],
  },
  MC3: {
    id: "MC3",
    belief: "Good testing means testing every feature with the same depth.",
    correction:
      "Test Planning starts from a product risk assessment: risks are analysed for likelihood and impact and prioritized, and the test approach puts the most effort where the risk is highest — including deciding what is not tested.",
    refs: [ref("TPL", "G1", "P1.2"), ref("TPL", "G2", "P2.1"), ref("TPL", "G2", "P2.2")],
    appearsIn: ["m2-sort-risk", "m2-decision-approach"],
  },
  MC4: {
    id: "MC4",
    belief: "Testing is finished when the release date arrives.",
    correction:
      "Exit criteria (definition-of-done) are measurable conditions about the test process and product quality, such as coverage reached or high-priority risks mitigated. A date is a constraint, not an exit criterion; when criteria are not met, a corrective action is agreed.",
    refs: [ref("TPL", "G2", "P2.4"), ref("TMC", "G2", "P2.4"), ref("TMC", "G3", "P3.2")],
    appearsIn: ["m2-sort-criteria", "m4-decision-release"],
  },
  MC5: {
    id: "MC5",
    belief: "Every test incident is a defect that must be fixed right away.",
    correction:
      "An incident is a discrepancy between expected and actual results. Its disposition is decided and recorded with a rationale: it can be rejected (not a defect), deferred, or fixed.",
    refs: [ref("TDE", "G3", "P3.3"), ref("TDE", "G4", "P4.1")],
    appearsIn: ["m4-sort-incidents"],
  },
  MC6: {
    id: "MC6",
    belief: "If the build has arrived, testing can start — a broken environment just produces extra defects.",
    correction:
      "A smoke test of the environment (and of the test object) decides whether comprehensive testing can start. Environment problems are logged and managed as environment incidents, not as product defects.",
    refs: [ref("TEV", "G2", "P2.4"), ref("TEV", "G3", "P3.4"), ref("TDE", "G3", "P3.1")],
    appearsIn: ["m4-decision-smoke"],
  },
  MC7: {
    id: "MC7",
    belief: "Any number a tool can count is a good test performance indicator.",
    correction:
      "Test performance indicators are defined from the test policy, test goals and management information needs, with a procedure for collecting and reporting them. A count with no link to a goal shows activity, not value.",
    refs: [ref("TPS", "G3", "P3.1"), ref("IH", "G1", "P1.2")],
    appearsIn: ["m1-decision-indicators"],
  },
};
