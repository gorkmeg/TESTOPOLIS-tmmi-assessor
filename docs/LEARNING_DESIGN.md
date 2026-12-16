# Learning design — TESTOPOLIS

## 1. Target learner (MR2)
A software engineering student who has taken Software Testing but does not know TMMi, or a newly hired test engineer. Plays alone in a browser, **30–45 minutes** (pre-check 4, chapters 8+8+8+10+6, post-check 4).

## 2. Scope (MR1)
K1 (2.1 TPS, 2.6 IH), K2 (2.2 TPL, 2.3 TMC), K3 (2.4 TDE, 2.5 TEV) — TMMi v2.0 Level 2. Material type: branching simulation / interactive case study in a campus game.

## 3. Learning outcomes (MR3)
| ID | Outcome | Bloom | Unit |
|---|---|---|---|
| LO1 | Analyze company documents to tell a test policy, a test strategy and test performance indicators apart, and check whether test goals trace back to business needs. | analyze | K1 |
| LO2 | Evaluate whether testing is institutionalized by checking governance, training, resources, responsibilities and configuration management — not only whether a document exists. | evaluate | K1 |
| LO3 | Apply likelihood and impact to prioritize product risks, and choose measurable entry and exit criteria. | apply | K2 |
| LO4 | Evaluate progress and quality data against plan and exit criteria, and select an agreed corrective action managed to closure. | evaluate | K2 |
| LO5 | Apply test design and environment practices: risk-based test conditions, smoke-test readiness, incident disposition. | apply | K3 |

## 4. Case and evidence (MR5)
NOVA Technologies (fictional), product CareLink: clinic booking + e-prescriptions. Trigger: CareLink 2.8 sent duplicate reminders to ~3,000 patients. 13 evidence documents (`src/data/evidence.ts`): CEO email, wiki, dashboard, minutes, test plan, clinic notes, user story, team chat, training records, sprint review, environment log, release dashboard, incident queue. Each contains relevant fragments **and** deliberate noise, so learners must discriminate.

## 5. Task mechanic (MR6) — 19 task points
| Chapter (building) | Tasks |
|---|---|
| 1 HQ — The Missing Strategy | evidence review · sort policy/strategy/indicator · 3 decisions |
| 2 Planning Center — The Release Plan | evidence review · risk sort · approach decision · entry/exit sort · commitment decision |
| 3 Team Office — The Broken Team | evidence review · responsibility drag-and-drop · 3 decisions |
| 4 Quality Lab — The Quality Crisis | evidence review · 3 decisions · incident disposition sort · release decision |
| 5 Assessment Center — Quality Day | evidence board sort · 2 decisions |

Decisions set flags that change later dialogue (e.g. `regression_cut` in Ch.2 makes the reminder bug return in Ch.4; `plan_committed` changes Sophia's stance).

## 6. Feedback and misconceptions (MR7)
Every task shows an expert "why" and its TMMi references (PA · goal · practice · page). Decision options each have their own feedback; sort cards explain the right column; evidence fragments each carry a note.

| ID | Misconception | Built into | Correction basis |
|---|---|---|---|
| MC1 | Policy and strategy are the same document | m1-sort-tps | TPS G1 P1.2 p.29, G2 P2.1 p.30 |
| MC2 | Written process (or a tool) = implemented process | m3-decision-training, m3-decision-habit, m5-decision-level | IH G2 P2.2–P2.4 p.69 |
| MC3 | Test every feature with equal depth | m2-sort-risk, m2-decision-approach | TPL G1 P1.2 p.35, G2 P2.1–2.2 p.35 |
| MC4 | Testing ends at the release date | m2-sort-criteria, m4-decision-release | TPL G2 P2.4 p.37, TMC G3 P3.2 p.50 |
| MC5 | Every incident is a defect to fix now | m4-sort-incidents | TDE G4 P4.1 p.58 |
| MC6 | Start testing as soon as the build arrives | m4-decision-smoke | TEV G2 P2.4 p.63, TDE G3 P3.1 p.57 |
| MC7 | Any countable number is a good indicator | m1-decision-indicators | TPS G3 P3.1 p.31 |

## 7. Measurement (MR8)
Same 10-question check before and after (`src/data/test.ts`), 2 questions per outcome, new scenarios (transfer, not recall). Answer key and explanations appear only after the post-check. The learning report shows pre/post per outcome and task mastery per outcome.

### Answer key
q1 a · q2 b · q3 b · q4 a · q5 b · q6 c · q7 c · q8 a · q9 b · q10 c

## 8. Alignment table
| Outcome | TMMi basis | Tasks | Misconception | Test |
|---|---|---|---|---|
| LO1 | TPS G1–G3 (p.28–32) | m1-evidence, m1-sort-tps, m1-decision-goals/indicators/distribute | MC1, MC7 | q1, q2 |
| LO2 | IH G1–G3 (p.67–71), TPL G4 P4.2 (p.40) | m3-evidence, m3-sort-roles, m3-decision-training/config/habit, m5-decision-level | MC2 | q3, q4 |
| LO3 | TPL G1–G2 (p.34–38) | m2-evidence, m2-sort-risk, m2-decision-approach, m2-sort-criteria | MC3, MC4 | q5, q6 |
| LO4 | TPL G5 (p.42), TMC G2–G3 (p.47–51) | m2-decision-commit, m4-decision-release | MC4 | q7, q8 |
| LO5 | TDE G1, G3, G4 (p.53–59), TEV G1–G3 (p.61–65) | m4-evidence, m4-decision-data/smoke/design, m4-sort-incidents, m5-decision-next | MC5, MC6 | q9, q10 |

## 9. Pilot (MR9) — to do by the team
Pilot with ≥ 3 people from the co-group. Record learner codes only (no names). Export each learner's report (Reports → Print / save PDF). Document pre/post results, observation notes and the changes made.

## 10. Separation of scores
- **Learning achievement**: step scores, outcome mastery, pre/post check.
- **Company progress**: NOVA clarity, capability, confidence, trust (story).
- **Rewards**: XP and badges.
None is a TMMi/TAMAR rating.
