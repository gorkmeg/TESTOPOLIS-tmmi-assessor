import type { EvidenceDoc, EvidenceFragment } from "@/types/evidence";
import type { TmmiRef } from "@/types/tmmi";
import { ref } from "./tmmi";

/**
 * Evidence set for the NOVA Technologies case (fictional, written by the team).
 * SENG 440 MR5: at least 6 evidence items. Every flaggable fragment has an expert note.
 */
function f(id: string, text: string, note: string, refs: TmmiRef[]): EvidenceFragment {
  return { id, text, note, refs };
}

export const EVIDENCE: Record<string, EvidenceDoc> = {
  /* ───────────── Chapter 1 · Headquarters ───────────── */
  e1: {
    id: "e1",
    code: "E1",
    title: "CEO email — “After CareLink 2.8”",
    kind: "email",
    from: "Mira Castell, CEO",
    date: "6 Jan",
    blocks: [
      { type: "meta", parts: ["To: all CareLink staff · Subject: After CareLink 2.8"] },
      {
        type: "para",
        parts: [
          "Last month CareLink 2.8 sent duplicate appointment reminders to about 3,000 patients, and two clinics paused their contracts. ",
          f(
            "e1-directive",
            "From now on, no change that can affect a patient's booking or prescription reaches clinics without being tested for that risk.",
            "A management directive about testing. Test goals should be traceable to directives like this one, and senior management defining test directives is part of governance.",
            [ref("TPS", "G1", "P1.1"), ref("IH", "G1", "P1.1")],
          ),
        ],
      },
      {
        type: "para",
        parts: [
          f(
            "e1-info-need",
            "Each quarter I want to see one page that tells me whether testing is catching problems before clinics do.",
            "A management information need. Test performance indicators are defined from the test policy, test goals and management information needs.",
            [ref("TPS", "G3", "P3.1"), ref("IH", "G1", "P1.2")],
          ),
          " ",
          f(
            "e1-mood",
            "I know everyone worked very hard on 2.8.",
            "Not evidence of any practice. It is a statement of appreciation; effort alone tells us nothing about whether a goal is achieved.",
            [],
          ),
        ],
      },
      {
        type: "para",
        parts: [
          f(
            "e1-authority",
            "Alex Novak joins as Process Improvement Manager and has my mandate and a budget for one extra test engineer this year.",
            "Assigning authority for test process improvement and providing resources are governance practices of senior management.",
            [ref("IH", "G1", "P1.3"), ref("IH", "G1", "P1.4")],
          ),
        ],
      },
    ],
  },
  e2: {
    id: "e2",
    code: "E2",
    title: "Wiki — “How we test at NOVA” (last edited 2 years ago)",
    kind: "wiki",
    from: "NOVA Confluence space “QA”",
    date: "edited 14 Mar, two years ago",
    blocks: [
      { type: "heading", parts: ["How we test at NOVA"] },
      {
        type: "bullet",
        parts: [
          f(
            "e2-levels",
            "Developers write unit tests; the test team runs system tests; clinics do acceptance in their own practice.",
            "Test levels and who is responsible for them — this is test strategy content. It exists, but it is old and was never reviewed or distributed.",
            [ref("TPS", "G2", "P2.1")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e2-no-criteria",
            "Testing ends when the sprint ends.",
            "A strategy is expected to define entry and exit criteria per test level. “When the sprint ends” is a time box, not a criterion — this points to a gap.",
            [ref("TPS", "G2", "P2.1"), ref("TPL", "G2", "P2.4")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e2-tools",
            "We use TestRail and Jira; ask Lucas for a login.",
            "Tool access is useful, but it is not evidence of a policy, a strategy or indicators.",
            [],
          ),
        ],
      },
      {
        type: "para",
        parts: [
          f(
            "e2-views",
            "Page views in the last 12 months: 9.",
            "The strategy is not distributed or understood by stakeholders. TMMi expects the strategy to be presented and discussed so that people understand it.",
            [ref("TPS", "G2", "P2.2")],
          ),
        ],
      },
    ],
  },
  e3: {
    id: "e3",
    code: "E3",
    title: "Quality dashboard export, Q4",
    kind: "metric",
    from: "Jira dashboard “QA numbers”",
    date: "31 Dec",
    blocks: [
      { type: "row", parts: ["Metric", "Q4 value"] },
      {
        type: "row",
        parts: [
          f(
            "e3-cases",
            "Test cases written: 1,842",
            "A count of activity. It is not linked to any test goal or management information need, so on its own it is not a test performance indicator.",
            [ref("TPS", "G3", "P3.1")],
          ),
          "",
        ],
      },
      {
        type: "row",
        parts: [
          f(
            "e3-escaped",
            "Defects reported by clinics after release: 37",
            "Escaped defects is an example of a test performance indicator in TMMi, and it matches the CEO's question. It is collected, but nobody reports it to management.",
            [ref("TPS", "G3", "P3.1"), ref("TPS", "G3", "P3.2")],
          ),
          "",
        ],
      },
      {
        type: "row",
        parts: [
          f(
            "e3-jira",
            "Jira tickets closed: 2,310",
            "Mixes development and testing work. It says nothing about the value of testing.",
            [],
          ),
          "",
        ],
      },
      {
        type: "meta",
        parts: [
          f(
            "e3-no-report",
            "Report recipients: none (dashboard is pull-only).",
            "Indicators must be deployed: data obtained, analysed and reported to stakeholders periodically. A dashboard nobody receives is not deployed.",
            [ref("TPS", "G3", "P3.2")],
          ),
        ],
      },
    ],
  },
  e4: {
    id: "e4",
    code: "E4",
    title: "All-hands minutes, 9 Jan",
    kind: "minutes",
    from: "Notes by Sophia Reyes",
    date: "9 Jan",
    blocks: [
      {
        type: "bullet",
        parts: [
          f(
            "e4-no-policy",
            "Q from a developer: “What is testing actually supposed to achieve here?” — no answer agreed; to be discussed later.",
            "There is no agreed test policy: no common view of testing between stakeholders. This is exactly the gap a test policy closes.",
            [ref("TPS", "G1", "P1.2")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e4-independence",
            "Two squad leads want developers to test their own prescription code; Lucas disagrees.",
            "Independence of testing is a typical test policy topic. The disagreement shows the policy question is open.",
            [ref("TPS", "G1", "P1.2")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e4-pizza",
            "Pizza on Friday for the 2.8 hotfix team.",
            "Not evidence of a TMMi practice.",
            [],
          ),
        ],
      },
    ],
  },

  /* ───────────── Chapter 2 · Planning Center ───────────── */
  e5: {
    id: "e5",
    code: "E5",
    title: "CareLink 3.0 test plan, draft v0.3",
    kind: "plan",
    from: "Shared drive /CareLink/3.0/test-plan-v0.3.xlsx",
    date: "20 Jan",
    blocks: [
      { type: "heading", parts: ["Scope: test everything in 3.0"] },
      {
        type: "bullet",
        parts: [
          f(
            "e5-no-risk",
            "Risk assessment: n/a — all features are important.",
            "No product risk assessment was performed, so there is no basis for deciding where to test deeply. Test Planning starts from product risks.",
            [ref("TPL", "G1", "P1.1"), ref("TPL", "G1", "P1.2")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e5-exit-date",
            "Exit criteria: release date 14 March.",
            "A date is not an exit criterion. Exit criteria (definition-of-done) are measurable conditions about the test process and product quality.",
            [ref("TPL", "G2", "P2.4")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e5-estimate",
            "Estimate: 34 tester-days. Available: 22 tester-days (Emma, Lucas part-time).",
            "An estimate exists, and it shows a gap between work and resources. This must be reconciled with stakeholders, not hidden.",
            [ref("TPL", "G3", "P3.2"), ref("TPL", "G5", "P5.2")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e5-font",
            "Template font: Calibri 11.",
            "Formatting is not evidence.",
            [],
          ),
        ],
      },
      {
        type: "meta",
        parts: [
          f(
            "e5-no-signoff",
            "Reviewed by: — · Approved by: —",
            "Nobody has reviewed or committed to the plan. Obtaining commitment to the test plan is a separate Test Planning goal.",
            [ref("TPL", "G5", "P5.1")],
          ),
        ],
      },
    ],
  },
  e6: {
    id: "e6",
    code: "E6",
    title: "David's notes from clinic visits",
    kind: "notes",
    from: "David Okafor, Business Analyst",
    date: "17 Jan",
    blocks: [
      {
        type: "bullet",
        parts: [
          f(
            "e6-pharmacy",
            "Dr. Aydın: “If a prescription goes to the wrong pharmacy, the patient waits a day for medicine.”",
            "Stakeholder input on the impact of a product risk. Product risks are identified using input from stakeholders and requirements.",
            [ref("TPL", "G1", "P1.1")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e6-dosage",
            "Pharmacist: the old system once accepted “50 mg” typed as “500”.",
            "A likely failure with severe impact — input to the risk analysis (likelihood and impact).",
            [ref("TPL", "G1", "P1.2")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e6-coffee",
            "Clinic receptionists love the new booking colours.",
            "Positive feedback; it does not identify a risk.",
            [],
          ),
        ],
      },
    ],
  },
  e7: {
    id: "e7",
    code: "E7",
    title: "User story CL-311 · Send e-prescription",
    kind: "story",
    from: "Jira, written by David",
    date: "22 Jan",
    blocks: [
      { type: "quote", parts: ["As a doctor I want to send a prescription to the patient's chosen pharmacy so that the patient can collect it the same day."] },
      {
        type: "bullet",
        parts: [
          f(
            "e7-gwt",
            "Given a patient with a chosen pharmacy, when the doctor signs the prescription, then the pharmacy receives it within 2 minutes.",
            "Acceptance criteria in Given/When/Then format — an example of an entry criterion related to product quality, and a test basis for test design.",
            [ref("TPL", "G2", "P2.3"), ref("TDE", "G1", "P1.1")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e7-dose-range",
            "Dosage must be between 0.5 and 40 mg for this medicine group.",
            "A rule with clear boundaries: a test design technique such as boundary value analysis can derive test conditions from it.",
            [ref("TDE", "G1", "P1.2")],
          ),
        ],
      },
    ],
  },

  /* ───────────── Chapter 3 · Team Office ───────────── */
  e8: {
    id: "e8",
    code: "E8",
    title: "Team chat, #carelink-qa",
    kind: "chat",
    from: "Slack export",
    date: "3–5 Feb",
    blocks: [
      {
        type: "para",
        parts: [
          "Emma: ",
          f(
            "e8-overwrite",
            "Who overwrote regression_reminders.xlsx? My 40 updated cases are gone.",
            "Test work products are not under configuration management: no version or change control, so work is lost.",
            [ref("IH", "G3", "P3.1"), ref("IH", "G3", "P3.3")],
          ),
        ],
      },
      {
        type: "para",
        parts: [
          "Lucas: ",
          f(
            "e8-owner",
            "Not sure who owns the e-prescription tests. I thought David's team did?",
            "Responsibility for the specific test tasks has not been assigned. IH expects responsibility to be assigned and people to be available.",
            [ref("IH", "G2", "P2.3")],
          ),
        ],
      },
      {
        type: "para",
        parts: [
          "Emma: ",
          f(
            "e8-process",
            "Is anyone using the new “Test Process v1” PDF from HQ? I haven't opened it.",
            "A documented process that is not used. Implementation must be monitored; a document alone does not make a habit.",
            [ref("IH", "G2", "P2.4")],
          ),
        ],
      },
      {
        type: "para",
        parts: [
          "David: ",
          f(
            "e8-gif",
            "[gif of a cat pressing a button]",
            "Not evidence.",
            [],
          ),
        ],
      },
    ],
  },
  e9: {
    id: "e9",
    code: "E9",
    title: "Training records 2026",
    kind: "record",
    from: "HR learning portal",
    date: "4 Feb",
    blocks: [
      { type: "row", parts: ["Person", "Training completed"] },
      {
        type: "row",
        parts: [
          "Emma Lindqvist",
          f(
            "e9-emma",
            "Company onboarding (2 h). No test design or e-prescription domain training.",
            "Skills needed for the tasks have not been provided. People should be trained to perform the processes, and staffing plans include skill needs.",
            [ref("IH", "G2", "P2.2"), ref("TPL", "G4", "P4.2")],
          ),
        ],
      },
      {
        type: "row",
        parts: [
          "Lucas Moreau",
          f(
            "e9-lucas",
            "Certified tester advanced (external, 3 years ago).",
            "Lucas is skilled. That supports test leadership, but it does not show the team as a whole is trained.",
            [ref("IH", "G2", "P2.2")],
          ),
        ],
      },
    ],
  },
  e10: {
    id: "e10",
    code: "E10",
    title: "Sprint 14 test status (one line in the sprint review)",
    kind: "minutes",
    from: "Sprint review notes",
    date: "6 Feb",
    blocks: [
      {
        type: "bullet",
        parts: [
          f(
            "e10-fine",
            "Testing: “going fine, nearly done”.",
            "No measures, no comparison with plan. Test progress should be monitored against the plan and reported with measures so stakeholders can act.",
            [ref("TMC", "G1", "P1.1"), ref("TMC", "G1", "P1.4")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e10-david-absent",
            "Business representative not present (David at clinic visits).",
            "Stakeholder involvement was not planned. Test Planning includes a plan for stakeholder involvement.",
            [ref("TPL", "G4", "P4.3")],
          ),
        ],
      },
    ],
  },

  /* ───────────── Chapter 4 · Quality Lab ───────────── */
  e11: {
    id: "e11",
    code: "E11",
    title: "Test environment status log, TEST-2",
    kind: "log",
    from: "Ops channel bot",
    date: "Fri 28 Feb",
    blocks: [
      {
        type: "row",
        parts: [
          "08:02",
          f(
            "e11-prod-data",
            "DB refreshed from production snapshot (patient names, birth dates included).",
            "Real patient data in a test environment. Generic test data should be anonymized or masked in line with the privacy policy when real-life data is the source.",
            [ref("TEV", "G2", "P2.2"), ref("TEV", "G3", "P3.2")],
          ),
        ],
      },
      {
        type: "row",
        parts: [
          "08:40",
          f(
            "e11-gateway",
            "Pharmacy gateway stub: DOWN (connection refused).",
            "A test environment problem. It should be reported as an environment incident and managed to closure.",
            [ref("TEV", "G3", "P3.4")],
          ),
        ],
      },
      {
        type: "row",
        parts: [
          "08:41",
          f(
            "e11-no-smoke",
            "Environment smoke test: not defined for TEST-2.",
            "Without an environment smoke test nobody can decide whether TEST-2 is ready for comprehensive testing.",
            [ref("TEV", "G2", "P2.3"), ref("TEV", "G2", "P2.4")],
          ),
        ],
      },
      {
        type: "row",
        parts: [
          "09:15",
          f(
            "e11-cpu",
            "CPU 23%, memory 41%.",
            "Normal resource usage. Monitoring it is part of environment management, but these values show no problem.",
            [ref("TEV", "G3", "P3.1")],
          ),
        ],
      },
    ],
  },
  e12: {
    id: "e12",
    code: "E12",
    title: "Release dashboard, 3 days to go",
    kind: "metric",
    from: "Test progress report, Lucas",
    date: "Tue 11 Mar",
    blocks: [
      { type: "row", parts: ["Measure", "Plan", "Actual"] },
      {
        type: "row",
        parts: [
          f(
            "e12-executed",
            "Test cases executed: 90% planned, 70% actual",
            "Progress deviates from plan. Significant deviations are identified and become issues for corrective action.",
            [ref("TMC", "G1", "P1.1"), ref("TMC", "G3", "P3.1")],
          ),
          "",
          "",
        ],
      },
      {
        type: "row",
        parts: [
          f(
            "e12-sev1",
            "Open severity-1 defects: exit criterion 0, actual 2",
            "Exit criteria are not met. Monitoring exit criteria and defects against expectations is part of monitoring product quality.",
            [ref("TMC", "G2", "P2.2"), ref("TMC", "G2", "P2.4")],
          ),
          "",
          "",
        ],
      },
      {
        type: "row",
        parts: [
          f(
            "e12-risks",
            "High product risks covered: 5 of 6 (dosage limits not yet re-tested)",
            "Monitoring product risks against the plan shows one high risk still open.",
            [ref("TMC", "G2", "P2.3")],
          ),
          "",
          "",
        ],
      },
    ],
  },
  e13: {
    id: "e13",
    code: "E13",
    title: "Incident queue, CareLink 3.0-rc1",
    kind: "queue",
    from: "Jira filter “3.0 incidents”",
    date: "Tue 11 Mar",
    blocks: [
      {
        type: "bullet",
        parts: [
          f(
            "e13-template",
            "Every incident has: summary, steps, expected vs actual, environment, severity, priority.",
            "Incidents are recorded with an incident report template, including expected and actual results, environment, severity and priority.",
            [ref("TDE", "G3", "P3.3")],
          ),
        ],
      },
      {
        type: "bullet",
        parts: [
          f(
            "e13-no-decision",
            "Status of 14 incidents: “New” for more than 5 days; no decision recorded.",
            "No disposition decided and incidents not monitored. A decision with rationale should be recorded for each incident, and long-standing ones escalated.",
            [ref("TDE", "G4", "P4.1"), ref("TDE", "G4", "P4.3")],
          ),
        ],
      },
    ],
  },
};

export const EVIDENCE_ORDER = Object.keys(EVIDENCE);

export function findFragment(id: string): { doc: EvidenceDoc; fragment: EvidenceFragment } | null {
  for (const doc of Object.values(EVIDENCE)) {
    for (const block of doc.blocks) {
      for (const part of block.parts) {
        if (typeof part !== "string" && part.id === id) return { doc, fragment: part };
      }
    }
  }
  return null;
}

export function fragmentsOf(docId: string): EvidenceFragment[] {
  const doc = EVIDENCE[docId];
  if (!doc) return [];
  return doc.blocks.flatMap((b) => b.parts.filter((p): p is EvidenceFragment => typeof p !== "string"));
}
