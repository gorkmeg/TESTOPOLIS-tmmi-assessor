# KumbaraPay assessor — design file (DRAFT)

> **Read first.** The course guide says the TMMi mapping, the evidence, the expert answers and the misconceptions must be **the team's own work**. AI may be used for coding and language editing only. This file and `content.js` are a **starting draft**. Before submission, the team must:
>
> 1. Check every goal and practice name against the **TMMi v2.0 framework document**, and fill in the page numbers (marked `p. ?`). Pay special attention to **2.6 Implementation and Habit**: its goal and practice names here come from the lecture slide ("G1 Governance") and must be checked against the official text.
> 2. Rewrite the case, evidence, expert answers and misconceptions in your own words, and change them wherever you disagree.
> 3. Declare every AI tool you used, where and for what, on the declaration form.
> 4. Replace the placeholders (team, co-group, pilot data).

File names for submission: `COx_Gyy_DesignFile.pdf` and so on.

---

## 1. Design card (eight components)

| # | Component | Our answer |
|---|---|---|
| 1 | Target learner and context | A software engineering student who has taken Software Testing but does not know TMMi, or a newly hired test engineer. They work alone in a browser, on a laptop or phone, for 35–45 minutes. No installation is needed. |
| 2 | Scope | **K1** (2.1 Test Policy and Strategy · 2.6 Implementation and Habit), **K2** (2.2 Test Planning · 2.3 Test Monitoring and Control), **K3** (2.4 Test Design and Execution · 2.5 Test Environment). That is all of Level 2. |
| 3 | Learning outcomes | LO1–LO5 below. LO2, LO3 and LO4 are at the analyze, apply and evaluate levels. |
| 4 | TMMi content | 10 goals worked through in depth (≥2 per unit) plus a roll-up task. See the mapping table. |
| 5 | Case and evidence | Kumbara Teknoloji, a fictional mobile wallet company. A retry bug charged 2,340 customers twice. There are 12 evidence items: documents, emails, interviews, reports, a tool export, a ticket, a memo and metrics. |
| 6 | Task mechanic | **Evidence sorting / assessor.** For each goal the learner cites evidence from a binder, stamps an N/P/L/F rating and chooses a rationale, then does a roll-up to process areas and the maturity level. |
| 7 | Feedback and misconceptions | After each task the learner's path is shown next to the expert's path: evidence, rating and rationale. The feedback includes a "why" explanation and the TMMi basis. Seven misconceptions are built into the wrong rationale options. |
| 8 | Measurement and piloting | A 10-question pre-test and post-test (same items) built into the game, mapped to LO1–LO5. An anonymous results record can be copied for the pilot. |

### Learner profile (≤ half page)
The learner knows test levels, test design techniques (equivalence partitioning, boundary values), defect reports and Scrum basics. They have never read TMMi and have never done an assessment. They are motivated by a realistic case and by quick feedback. Likely difficulties: confusing documents with practice, trusting managers' statements, and treating rating as an overall impression.

## 2. Learning outcomes

| Code | Outcome | Bloom level |
|---|---|---|
| LO1 | Explain the purpose of the Level 2 process areas and the goals of 2.1–2.6 in scope. | Understand |
| LO2 | Distinguish a claim or document from evidence that a practice is performed. | Analyze |
| LO3 | Rate a TMMi goal N, P, L or F from a set of evidence and justify the rating. | Apply / evaluate |
| LO4 | Derive process-area ratings and the maturity level with the weakest-goal rule. | Apply / evaluate |
| LO5 | Distinguish monitoring from control, and test volume from test design quality. | Analyze |

## 3. TMMi mapping table

Page numbers: **TO FILL IN** from the TMMi v2.0 framework document.

| Task | Unit | Process area | Goal | Practices relied on | Page |
|---|---|---|---|---|---|
| T1 | K1 | 2.1 Test Policy and Strategy | G1 Establish a test policy | Define test goals · Define the test policy · Distribute the test policy | p. ? |
| T2 | K1 | 2.1 Test Policy and Strategy | G3 Establish test performance indicators | Define indicators · Deploy indicators | p. ? |
| T3 | K1 | 2.6 Implementation and Habit | G1 Governance (**verify name**) | Assign responsibility · Provide resources · Review status with management (**verify**) | p. ? |
| T4 | K2 | 2.2 Test Planning | G3 Establish test estimates | Work breakdown structure · Test lifecycle · Effort and cost estimates | p. ? |
| T5 | K2 | 2.2 Test Planning | G5 Obtain commitment to the test plan | Plan reviews · Reconcile work and resources · Obtain commitments | p. ? |
| T6 | K2 | 2.3 Test Monitoring and Control | G1 Monitor test progress against plan | Monitor planning parameters · Commitments and risks · Progress reviews | p. ? |
| T7 | K2 | 2.3 Test Monitoring and Control | G3 Manage corrective actions to closure | Analyze issues · Take corrective action · Manage to closure | p. ? |
| T8 | K3 | 2.4 Test Design and Execution | G1 Test analysis and design using test design techniques | Test conditions · Test cases with techniques · Test data · Traceability | p. ? |
| T9 | K3 | 2.4 Test Design and Execution | G4 Manage test incidents to closure | Disposition · Fix and retest · Track status | p. ? |
| T10 | K3 | 2.5 Test Environment | G1 Develop test environment requirements | Elicit needs · Develop requirements · Analyze requirements | p. ? |
| T11 | all | Rating rules (TAMAR / lecture) | Practices → goal → area → level | Weakest goal decides; area satisfied at L/F; all areas of a level | TAMAR p. ? |

The other goals (2.1 G2, 2.2 G1/G2/G4, 2.3 G2, 2.4 G2/G3, 2.5 G2/G3) are introduced in the briefing and appear with given ratings in T11.

## 4. Case profile and evidence set

**Kumbara Teknoloji** (fictional) makes KumbaraPay, a mobile wallet and bill payment app. It has 120 employees, 410,000 users, 4 Scrum squads, 5 testers and a QA lead.
**Incident:** in release 3.2, a bank API that answered slowly made the app retry the payment without an idempotency key. 2,340 customers were charged twice and ₺1.9M was refunded. The partner bank asks for evidence of a managed test process.
**Request:** the CEO wants TMMi Level 2 in 9 months. The learner does an informal Level 2 assessment.

| ID | Type | Evidence | Used in |
|---|---|---|---|
| E1 | Document | Test policy v1.0, approved, 4 page views (QA only) | T1, T2 |
| E2 | Document | Test strategy draft v0.4, risks "TBD" | support, T11 |
| E3 | Document | Release 3.3 test plan: estimate "TBD", signed by the author only | T4, T5 |
| E4 | Email | CTO: "consider it approved"; PO: "haven't read it" | T5 |
| E5 | Interview | QA lead: no test tasks in planning, gut estimates, 64% release, TMMi on Fridays | T3, T4, T6, T7 |
| E6 | Report | Weekly progress reports, 93% → 64%, "Action taken" always empty | T6, T7 |
| E7 | Tool export | Defect log: 7 severity labels, 5/12 closed without retest, DEF-412 "cannot reproduce" | T9 |
| E8 | Test design | 46 "Pay bill" cases: 43 happy path, 0 timeout, no technique, 30/46 traced | T8 |
| E9 | Ticket | "Staging like prod": stub always succeeds in 200 ms, production data copy | T10 |
| E10 | Memo | CEO: Level 2 in 9 months, "within existing budgets", no owner role | T3 |
| E11 | Metrics | Automated tests 310 → 420 while production defects 2 → 7, no targets | T2 |
| E12 | Interview | Dev lead: discussed timeouts but "assumed QA would cover it", never saw the policy | T1, T8 |

The evidence is **subtle on purpose**, so learners must tell partial from full achievement. For example, 2.3 G1 is genuinely **L** (real weekly monitoring), while 2.3 G3 from the same reports is **N**.

## 5. Flow map

```
Intro (case + learner code)
  → Pre-test (10 Q, no feedback)
  → Briefing (Level 2 areas, N-P-L-F scale, roll-up rules, two traps)
  → T1 … T10: for each goal
        open binder → cite evidence → stamp N/P/L/F → choose rationale → submit
        → feedback: your path vs expert path, why, TMMi basis, misconception box
  → T11 roll-up: rate 2.3 and 2.4, choose the level, rationale → feedback
  → Assessment report (score, area profile, misconceptions met, goal-by-goal table)
  → Post-test (10 Q with answers and explanations)
  → Results: pre vs post by outcome + anonymous record to copy for the pilot
```

Scoring per task (10 points): evidence 0–3 (key evidence cited, −1 per irrelevant citation), rating 4 for an exact match or 1 for one step away, rationale 3.

## 6. Misconception table

| Code | Misconception | Where it is built in | Correction given |
|---|---|---|---|
| M1 | A document or tool proves the practice | T1 a, T2 c, T4 a, T9 a, T10 a | A document shows existence, not use; look for records of use |
| M2 | A claim, signature or visibility proves commitment | T3 a, T5 a/c, T7 c | Claims need corroboration; commitment comes from the affected people |
| M3 | Reporting a deviation is controlling it | T7 a | Monitoring ≠ control: analyse, decide, act, close |
| M4 | More tests means better testing | T2 a, T8 a | Volume ≠ technique; indicators need goals and targets |
| M5 | Rate by overall impression or a bad outcome | T1 c, T6 a, T8 c, T9 c, T11 c | Rate each goal on its own evidence |
| M6 | Average the goal ratings | T11 a | The weakest goal decides; satisfied only at L/F |
| M7 | Agile teams are exempt from planning practices | T4 c | TMMi applies in agile; test work must be estimated |

## 7. Alignment table

| Learning outcome | TMMi basis | Task | Feedback and misconception | Test question |
|---|---|---|---|---|
| LO1 Explain Level 2 areas and goals | 2.1–2.6 purpose and goals | Briefing; goal box in every task | "Why" text per task; T3 c (2.6 is Level 2) | Q1, Q2 |
| LO2 Claim/document vs evidence of practice | 2.1 G1, 2.2 G5, 2.6 G1 | T1, T3, T5 | M1, M2 | Q3, Q4 |
| LO3 Rate a goal N/P/L/F and justify it | N-P-L-F scale; all task goals | T1–T10 | Side-by-side expert path; M5 | Q5, Q6 |
| LO4 Roll up to area and level | Rating rules (TAMAR) | T11 | M6 | Q7, Q8 |
| LO5 Monitoring vs control; volume vs design | 2.3 G1/G3, 2.1 G3, 2.4 G1 | T2, T6, T7, T8 | M3, M4 | Q9, Q10 |

## 8. Pre-/post-test with answer key

The same 10 items are used before and after (shown in `content.js` → `test`).

| Q | Outcome | Key | Short rationale |
|---|---|---|---|
| 1 | LO1 | 2.6 Implementation and Habit | New in v2.0; is the process lived |
| 2 | LO1 | 2.3 G1 | Comparing actual with plan = monitoring |
| 3 | LO2 | The claim is not corroborated | The author's own signature is not commitment |
| 4 | LO2 | People explain it and plans refer to it | Distribution is shown by use |
| 5 | LO3 | P | 9/40 = 22.5% |
| 6 | LO3 | F | 17/18 ≈ 94% |
| 7 | LO4 | P, not satisfied | The weakest goal decides |
| 8 | LO4 | Level 2 not reached (Level 1) | Every area must be L/F |
| 9 | LO5 | 2.3 G3 | Seen but not acted on |
| 10 | LO5 | A test count is not an indicator | Indicators must be linked to goals and targets |

## 9. Pilot notes (template)

- Pilot date: ____ · Participants: ≥3 (other team in the co-group + ____), anonymous codes P1, P2, P3…
- Procedure: each participant plays alone. One observer per participant takes notes and does not help.
- Data: the copied results record from each participant (pre, post, per-task points, misconceptions, minutes).

| Code | Pre (/10) | Post (/10) | Minutes | Task points (/110) | Observation |
|---|---|---|---|---|---|
| P1 | | | | | |
| P2 | | | | | |
| P3 | | | | | |

**Findings → changes made** (fill in after the pilot):

| Finding | Evidence | Change made |
|---|---|---|
| | | |

## 10. Contribution split (suggestion)
Each member owns at least two tasks from start to finish, for example Member A: T1–T3 (K1), Member B: T4–T7 (K2), Member C: T8–T11 (K3 + roll-up).
