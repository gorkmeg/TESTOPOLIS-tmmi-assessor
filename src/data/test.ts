import type { QuizQuestion } from "@/types/game";
import { ref } from "./tmmi";

/**
 * Pre-/post-test (SENG 440 MR8: ≥ 8 questions mapped to outcomes, with answer key).
 * The same items are used before and after play so the gain can be compared.
 * Scenarios are deliberately different from the mission tasks (transfer, not recall).
 */
export const TEST_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    outcome: "LO1",
    stem: "A bank's document says: “Testing exists to protect customers' money and to give management a clear view of release risks.” What is this?",
    options: [
      { id: "a", text: "Part of a test policy" },
      { id: "b", text: "Part of a test strategy" },
      { id: "c", text: "A test performance indicator" },
      { id: "d", text: "An exit criterion" },
    ],
    answer: "a",
    why: "It states the objectives and added value of testing — test policy content built on test goals.",
    refs: [ref("TPS", "G1", "P1.2")],
  },
  {
    id: "q2",
    outcome: "LO1",
    stem: "Management wants to know whether testing is getting better at catching problems before customers do. Which indicator fits best?",
    options: [
      { id: "a", text: "Number of test cases written per month" },
      { id: "b", text: "Percentage of defects found before release (defect detection percentage)" },
      { id: "c", text: "Number of testers in the company" },
      { id: "d", text: "Hours spent in test meetings" },
    ],
    answer: "b",
    why: "Indicators are traced to test goals and management information needs; defect detection percentage answers exactly that need. The others measure activity.",
    refs: [ref("TPS", "G3", "P3.1")],
  },
  {
    id: "q3",
    outcome: "LO2",
    stem: "A team has a well-written test process document, but nobody has been trained on it and nobody checks whether it is followed. Which statement is most accurate?",
    options: [
      { id: "a", text: "The process is implemented because it is documented." },
      { id: "b", text: "The process is not yet institutionalized: training and monitoring of its use are missing." },
      { id: "c", text: "Training is optional at Level 2." },
      { id: "d", text: "Only a tool can make the process habitual." },
    ],
    answer: "b",
    why: "Implementation and Habit expects people to be trained and the implementation to be monitored, not just a document.",
    refs: [ref("IH", "G2", "P2.2"), ref("IH", "G2", "P2.4")],
  },
  {
    id: "q4",
    outcome: "LO2",
    stem: "Testers keep losing work because test scripts on a shared drive are overwritten. Which practice addresses the cause?",
    options: [
      { id: "a", text: "Put test work products under configuration management with identification, versions and change control" },
      { id: "b", text: "Ask testers to email files to each other" },
      { id: "c", text: "Write more test scripts" },
      { id: "d", text: "Add an exit criterion" },
    ],
    answer: "a",
    why: "Configuration management protects the integrity of test work products (IH G3).",
    refs: [ref("IH", "G3", "P3.1"), ref("IH", "G3", "P3.3")],
  },
  {
    id: "q5",
    outcome: "LO3",
    stem: "Risk A: likely, minor impact. Risk B: medium likelihood, severe impact. Risk C: unlikely, minor impact. With limited time, how should test depth be ordered?",
    options: [
      { id: "a", text: "A, B, C — most likely first" },
      { id: "b", text: "B first and deepest, then A, then C (or C not tested, documented)" },
      { id: "c", text: "Equal depth for all three" },
      { id: "d", text: "C, B, A — alphabetical reverse" },
    ],
    answer: "b",
    why: "Product risks are analysed for likelihood and impact and prioritized; the test approach follows the priority.",
    refs: [ref("TPL", "G1", "P1.2"), ref("TPL", "G2", "P2.2")],
  },
  {
    id: "q6",
    outcome: "LO3",
    stem: "Which one is a valid exit criterion for a system test level?",
    options: [
      { id: "a", text: "The sprint has ended." },
      { id: "b", text: "The test environment is available." },
      { id: "c", text: "All high-priority product risks have been mitigated." },
      { id: "d", text: "The build has passed the smoke test." },
    ],
    answer: "c",
    why: "Exit criteria are measurable conditions for completion. Environment availability and a passed smoke test are entry criteria; a sprint end is a time box.",
    refs: [ref("TPL", "G2", "P2.4"), ref("TPL", "G2", "P2.3")],
  },
  {
    id: "q7",
    outcome: "LO4",
    stem: "Two days before release, 3 critical defects are open and the exit criterion is “0 open critical defects”. What is the best next step?",
    options: [
      { id: "a", text: "Release anyway; the date is fixed." },
      { id: "b", text: "Change the criterion to “3 allowed” without telling anyone." },
      { id: "c", text: "Analyse the issue, propose corrective actions (fix, re-test, scope or date change), agree them with stakeholders and track them to closure." },
      { id: "d", text: "Stop reporting the defects until after release." },
    ],
    answer: "c",
    why: "Monitoring and Control analyses deviations and manages agreed corrective actions to closure.",
    refs: [ref("TMC", "G3", "P3.1"), ref("TMC", "G3", "P3.2"), ref("TMC", "G3", "P3.3")],
  },
  {
    id: "q8",
    outcome: "LO4",
    stem: "The test estimate is 40 days but only 25 days of testers are available. What does TMMi expect?",
    options: [
      { id: "a", text: "Reconcile work and resources with stakeholders (scope, resources, schedule) and obtain commitment to the plan" },
      { id: "b", text: "Keep the plan and hope testers work faster" },
      { id: "c", text: "Remove all testing of low-risk items without informing anyone" },
      { id: "d", text: "Skip the test plan and test ad hoc" },
    ],
    answer: "a",
    why: "Obtaining commitment includes reconciling differences between estimates and available resources with stakeholders.",
    refs: [ref("TPL", "G5", "P5.1"), ref("TPL", "G5", "P5.2")],
  },
  {
    id: "q9",
    outcome: "LO5",
    stem: "A new build arrives, but the payment service stub in the test environment is down. What should happen first?",
    options: [
      { id: "a", text: "Run all regression tests and log every failure as a product defect" },
      { id: "b", text: "Report an environment incident, and use smoke tests to decide when the environment and build are ready" },
      { id: "c", text: "Cancel the release" },
      { id: "d", text: "Test in production instead" },
    ],
    answer: "b",
    why: "Environment smoke tests decide readiness; environment problems are reported as environment incidents.",
    refs: [ref("TEV", "G2", "P2.4"), ref("TEV", "G3", "P3.4"), ref("TDE", "G3", "P3.1")],
  },
  {
    id: "q10",
    outcome: "LO5",
    stem: "An incident turns out to be caused by a wrong expected result in the test case; the software matches the specification. What disposition fits?",
    options: [
      { id: "a", text: "Fix the software" },
      { id: "b", text: "Defer to the next release" },
      { id: "c", text: "Reject the incident (not a defect) and correct the test case" },
      { id: "d", text: "Leave it as “New”" },
    ],
    answer: "c",
    why: "Incident disposition can be reject, defer or fix; this is not a product defect, so it is rejected with a recorded rationale.",
    refs: [ref("TDE", "G4", "P4.1")],
  },
];
