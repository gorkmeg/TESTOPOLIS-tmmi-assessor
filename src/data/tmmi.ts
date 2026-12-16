import type { ProcessArea, ProcessAreaId, TmmiRef } from "@/types/tmmi";

/**
 * TMMi Framework v2.0 — Level 2 process areas in scope (K1, K2, K3).
 * Goal and practice headings are quoted from the framework; page numbers are the
 * printed page numbers (the page where the practice text starts under "Practices by Goal").
 * Purposes and goal summaries are the team's paraphrase.
 */
export const PROCESS_AREAS: Record<ProcessAreaId, ProcessArea> = {
  TPS: {
    id: "TPS",
    number: "2.1",
    name: "Test Policy and Strategy",
    unit: "K1",
    pages: [27, 32],
    purpose:
      "Agree on why the organization tests (test policy), turn that into an organization-wide way of testing (test strategy: levels, types, criteria), and measure whether testing improves (test performance indicators).",
    goals: [
      {
        id: "G1",
        title: "Establish a Test Policy",
        page: 28,
        summary: "A test policy aligned with the business (quality) policy is agreed by stakeholders, giving one common view of testing.",
        practices: [
          { id: "P1.1", title: "Define test goals", page: 28 },
          { id: "P1.2", title: "Define test policy", page: 29 },
          { id: "P1.3", title: "Distribute the test policy to stakeholders", page: 29 },
        ],
      },
      {
        id: "G2",
        title: "Establish a Test Strategy",
        page: 30,
        summary: "An organization- or program-wide test strategy defines test levels and types so that projects and teams do not reinvent the wheel.",
        practices: [
          { id: "P2.1", title: "Define test strategy", page: 30 },
          { id: "P2.2", title: "Distribute the test strategy to stakeholders", page: 31 },
        ],
      },
      {
        id: "G3",
        title: "Establish Test Performance Indicators",
        page: 31,
        summary: "Goal-oriented indicators, traceable to the test policy and management information needs, show the results of test improvement.",
        practices: [
          { id: "P3.1", title: "Define test performance indicators", page: 31 },
          { id: "P3.2", title: "Deploy test performance indicators", page: 32 },
        ],
      },
    ],
  },
  TPL: {
    id: "TPL",
    number: "2.2",
    name: "Test Planning",
    unit: "K2",
    pages: [33, 43],
    purpose:
      "Base the testing of a project or team on a product risk assessment, a test approach, estimates and a test plan that stakeholders commit to.",
    goals: [
      {
        id: "G1",
        title: "Perform a Product Risk Assessment",
        page: 34,
        summary: "Product risks are identified, analysed for likelihood and impact, categorized and prioritized to find the critical areas for testing.",
        practices: [
          { id: "P1.1", title: "Identify product risks", page: 34 },
          { id: "P1.2", title: "Analyze product risks", page: 35 },
        ],
      },
      {
        id: "G2",
        title: "Establish a Test Approach",
        page: 35,
        summary: "A risk-based test approach, with items to test (and not to test) and entry and exit criteria, is agreed with stakeholders.",
        practices: [
          { id: "P2.1", title: "Identify items and features to be tested", page: 35 },
          { id: "P2.2", title: "Define the test approach", page: 35 },
          { id: "P2.3", title: "Define entry criteria", page: 37 },
          { id: "P2.4", title: "Define exit criteria", page: 37 },
        ],
      },
      {
        id: "G3",
        title: "Establish Test Estimates",
        page: 38,
        summary: "Well-founded estimates of test work products, tasks, effort and cost are made as a basis for commitments.",
        practices: [
          { id: "P3.1", title: "Identify test work products to be developed and test tasks to be performed", page: 38 },
          { id: "P3.2", title: "Determine estimates for test effort and cost", page: 39 },
        ],
      },
      {
        id: "G4",
        title: "Develop a Test Plan",
        page: 40,
        summary: "A test plan covering schedule, staffing, stakeholder involvement and test project risks is established and maintained.",
        practices: [
          { id: "P4.1", title: "Establish the test schedule", page: 40 },
          { id: "P4.2", title: "Plan for test staffing", page: 40 },
          { id: "P4.3", title: "Plan stakeholder involvement", page: 40 },
          { id: "P4.4", title: "Identify test project risks", page: 41 },
          { id: "P4.5", title: "Establish the test plan", page: 41 },
        ],
      },
      {
        id: "G5",
        title: "Obtain Commitment to the Test Plan",
        page: 42,
        summary: "Stakeholders review the test plan and commit to it; work and resource levels are reconciled.",
        practices: [
          { id: "P5.1", title: "Review test plan and obtain commitments", page: 42 },
          { id: "P5.2", title: "Reconcile work and resource levels", page: 42 },
        ],
      },
    ],
  },
  TMC: {
    id: "TMC",
    number: "2.3",
    name: "Test Monitoring and Control",
    unit: "K2",
    pages: [44, 51],
    purpose:
      "Follow test progress and product quality against the plan and take corrective action, managed to closure, when they deviate significantly.",
    goals: [
      {
        id: "G1",
        title: "Monitor Test Progress",
        page: 45,
        summary: "Planning parameters, environment resources and test project risks are monitored and progress is reported and reviewed.",
        practices: [
          { id: "P1.1", title: "Monitor test planning parameters", page: 45 },
          { id: "P1.2", title: "Monitor test environment resources provided and used", page: 45 },
          { id: "P1.3", title: "Monitor test project risks", page: 46 },
          { id: "P1.4", title: "Report and discuss test progress", page: 46 },
          { id: "P1.5", title: "Conduct test progress milestone reviews", page: 47 },
        ],
      },
      {
        id: "G2",
        title: "Monitor Product Quality",
        page: 47,
        summary: "Entry criteria, defects, product risks and exit criteria are monitored and product quality is reported and reviewed.",
        practices: [
          { id: "P2.1", title: "Check against entry criteria", page: 47 },
          { id: "P2.2", title: "Monitor defects", page: 48 },
          { id: "P2.3", title: "Monitor product risks", page: 48 },
          { id: "P2.4", title: "Monitor exit criteria", page: 48 },
          { id: "P2.5", title: "Report and discuss product quality", page: 49 },
          { id: "P2.6", title: "Conduct product quality milestone reviews", page: 49 },
        ],
      },
      {
        id: "G3",
        title: "Manage Corrective Actions to Closure",
        page: 50,
        summary: "Issues are analysed, corrective actions are agreed and taken, and they are followed until closed and checked for effect.",
        practices: [
          { id: "P3.1", title: "Analyze issues", page: 50 },
          { id: "P3.2", title: "Take corrective action", page: 50 },
          { id: "P3.3", title: "Manage corrective action", page: 51 },
        ],
      },
    ],
  },
  TDE: {
    id: "TDE",
    number: "2.4",
    name: "Test Design and Execution",
    unit: "K3",
    pages: [52, 59],
    purpose:
      "Turn the test approach into prioritized test conditions and test cases, run them according to a schedule, and manage incidents to closure.",
    goals: [
      {
        id: "G1",
        title: "Perform Test Analysis and Design",
        page: 53,
        summary: "The test basis is analysed and test conditions, test cases and test data are derived with design techniques and prioritized by risk.",
        practices: [
          { id: "P1.1", title: "Study and analyze the test basis", page: 53 },
          { id: "P1.2", title: "Identify and prioritize test conditions", page: 53 },
          { id: "P1.3", title: "Identify and prioritize test cases", page: 54 },
          { id: "P1.4", title: "Identify specific test data", page: 54 },
          { id: "P1.5", title: "Maintain horizontal traceability with requirements", page: 55 },
        ],
      },
      {
        id: "G2",
        title: "Perform Test Implementation",
        page: 55,
        summary: "Test cases and specific test data are implemented, a smoke test is specified and an execution schedule is made.",
        practices: [
          { id: "P2.1", title: "Implement test cases", page: 55 },
          { id: "P2.2", title: "Create specific test data", page: 55 },
          { id: "P2.3", title: "Specify smoke test", page: 56 },
          { id: "P2.4", title: "Develop test execution schedule", page: 56 },
        ],
      },
      {
        id: "G3",
        title: "Perform Test Execution",
        page: 57,
        summary: "The smoke test and test cases are run by schedule; incidents are reported and test logs are kept.",
        practices: [
          { id: "P3.1", title: "Perform smoke test", page: 57 },
          { id: "P3.2", title: "Execute test cases", page: 57 },
          { id: "P3.3", title: "Report test incidents", page: 57 },
          { id: "P3.4", title: "Establish test log", page: 58 },
        ],
      },
      {
        id: "G4",
        title: "Manage Test Incidents to Closure",
        page: 58,
        summary: "A decision is recorded for each incident (e.g., fix, defer, reject), actions are taken and status is monitored until closure.",
        practices: [
          { id: "P4.1", title: "Decide on disposition of test incidents", page: 58 },
          { id: "P4.2", title: "Perform appropriate action to close test incidents", page: 59 },
          { id: "P4.3", title: "Monitor and communicate the status of test incidents", page: 59 },
        ],
      },
    ],
  },
  TEV: {
    id: "TEV",
    number: "2.5",
    name: "Test Environment",
    unit: "K3",
    pages: [60, 65],
    purpose:
      "Specify, build and run a test environment, including generic test data, in which tests can be executed in a manageable and repeatable way.",
    goals: [
      {
        id: "G1",
        title: "Develop Test Environment Requirements",
        page: 61,
        summary: "Needs, expectations and constraints for the environment and generic test data are collected and turned into prioritized requirements.",
        practices: [
          { id: "P1.1", title: "Elicit test environment and generic test data needs", page: 61 },
          { id: "P1.2", title: "Develop test environment and generic test data requirements", page: 61 },
          { id: "P1.3", title: "Analyze test environment and generic test data requirements", page: 62 },
        ],
      },
      {
        id: "G2",
        title: "Perform Test Environment Implementation",
        page: 62,
        summary: "The environment and generic test data are created, and an environment smoke test decides whether it is ready for testing.",
        practices: [
          { id: "P2.1", title: "Implement the test environment", page: 62 },
          { id: "P2.2", title: "Create generic test data", page: 63 },
          { id: "P2.3", title: "Specify test environment smoke test", page: 63 },
          { id: "P2.4", title: "Perform test environment smoke test", page: 63 },
        ],
      },
      {
        id: "G3",
        title: "Manage and Control Test Environments",
        page: 64,
        summary: "Environments and test data are managed, their use is coordinated, and environment incidents are reported and managed to closure.",
        practices: [
          { id: "P3.1", title: "Perform test environment management", page: 64 },
          { id: "P3.2", title: "Perform generic test data management", page: 64 },
          { id: "P3.3", title: "Coordinate the availability and usage of the test environments", page: 65 },
          { id: "P3.4", title: "Report and manage test environment incidents", page: 65 },
        ],
      },
    ],
  },
  IH: {
    id: "IH",
    number: "2.6",
    name: "Implementation and Habit",
    unit: "K1",
    pages: [66, 71],
    purpose:
      "Create the organizational conditions — governance, infrastructure (processes, training, resources) and configuration management — so that test processes are actually performed and become habitual.",
    goals: [
      {
        id: "G1",
        title: "Establish Governance",
        page: 67,
        summary: "Senior management sets test directives, uses test information, assigns authority and provides resources for test process improvement.",
        practices: [
          { id: "P1.1", title: "Define organizational test directives", page: 67 },
          { id: "P1.2", title: "Identify information needs and use collected information", page: 67 },
          { id: "P1.3", title: "Assign authority for test process improvement", page: 68 },
          { id: "P1.4", title: "Provide resources for test process improvement", page: 68 },
        ],
      },
      {
        id: "G2",
        title: "Implement Infrastructure",
        page: 68,
        summary: "Test processes are documented and kept current, people are trained, resources are provided and implementation is monitored.",
        practices: [
          { id: "P2.1", title: "Develop and maintain test processes", page: 68 },
          { id: "P2.2", title: "Train people", page: 69 },
          { id: "P2.3", title: "Provide resources to perform the test processes", page: 69 },
          { id: "P2.4", title: "Monitor implementation", page: 69 },
        ],
      },
      {
        id: "G3",
        title: "Manage Configurations",
        page: 70,
        summary: "Test work products are identified, version-controlled and change-controlled so the right version is used and work is not lost.",
        practices: [
          { id: "P3.1", title: "Develop a configuration and change management process", page: 70 },
          { id: "P3.2", title: "Identify test items to be placed under configuration management", page: 70 },
          { id: "P3.3", title: "Develop and use versions of test items under configuration management", page: 71 },
        ],
      },
    ],
  },
};

export const PA_ORDER: ProcessAreaId[] = ["TPS", "IH", "TPL", "TMC", "TDE", "TEV"];

/** General model facts used in briefings, with their sources. */
export const MODEL_NOTES = [
  { text: "Level 2 (Managed) has six process areas in TMMi v2.0: 2.1 to 2.6.", source: "TMMi v2.0, p.26" },
  { text: "Goals are required model components, practices are expected, subpractices and examples are informative.", source: "TMMi v2.0, p.21" },
  { text: "TMMi is not a checklist: practices are judged by whether the goal is achieved in context.", source: "TMMi v2.0, p.15" },
  { text: "A formal maturity rating needs a formal TAMAR assessment; an informal check gives indications, not a rating.", source: "TAMAR R1.3, p.6 (1.3.1.1.2), p.9 (2.2.4)" },
  { text: "TAMAR rating scale: N 0–15%, P >15–50%, L >50–85%, F >85–100% achievement.", source: "TAMAR R1.3, p.14" },
];

/** Convenience builder for references; `verified` means checked against the PDF by the team. */
export function ref(pa: ProcessAreaId, goal: string, practice?: string, verified = true): TmmiRef {
  const area = PROCESS_AREAS[pa];
  const g = area.goals.find((x) => x.id === goal);
  if (!g) throw new Error(`Unknown TMMi goal ${pa} ${goal}`);
  if (practice) {
    const p = g.practices.find((x) => x.id === practice);
    if (!p) throw new Error(`Unknown TMMi practice ${pa} ${goal} ${practice}`);
    return { pa, goal, practice, page: p.page, verified };
  }
  return { pa, goal, page: g.page, verified };
}

export function formatRef(r: TmmiRef): string {
  const area = PROCESS_AREAS[r.pa];
  return `${area.number} ${area.name} · ${r.goal}${r.practice ? ` ${r.practice}` : ""} · p.${r.page}`;
}

export function refTitle(r: TmmiRef): string {
  const g = PROCESS_AREAS[r.pa].goals.find((x) => x.id === r.goal);
  if (!g) return r.goal;
  if (!r.practice) return g.title;
  return g.practices.find((p) => p.id === r.practice)?.title ?? g.title;
}
