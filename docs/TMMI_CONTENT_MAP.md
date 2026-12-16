# TMMi content map — TESTOPOLIS

Source: **TMMi Framework v2.0** (TMMi Foundation). Page numbers are the printed page numbers; in the v2.0 PDF they equal the PDF page index. Assessment notes cite **TAMAR R1.3**.
Naming follows v2.0 (`G1`, `P1.1`). R1.3 "SG/SP" naming is not used anywhere (checked by `src/data/content.test.ts`).

Registered scope: **K1** (2.1 TPS, 2.6 IH), **K2** (2.2 TPL, 2.3 TMC), **K3** (2.4 TDE, 2.5 TEV). All Level 2.
Machine-readable source of truth: `src/data/tmmi.ts`. Every task's references are in `src/data/missions/*.ts`.

Legend: **T** = worked through with a task, **B** = introduced in a field-guide briefing, **E** = appears in evidence notes.

## 2.1 Test Policy and Strategy (TPS) — p.27–32 · K1
| Goal | Practices (page) | Coverage | Where |
|---|---|---|---|
| G1 Establish a Test Policy (p.28) | P1.1 Define test goals (28) · P1.2 Define test policy (29) · P1.3 Distribute (29) | T | M1 evidence, sort `m1-sort-tps`, decisions `m1-decision-goals`, `m1-decision-distribute` |
| G2 Establish a Test Strategy (p.30) | P2.1 Define test strategy (30) · P2.2 Distribute (31) | T | M1 sort, `m1-decision-distribute` |
| G3 Establish Test Performance Indicators (p.31) | P3.1 Define (31) · P3.2 Deploy (32) | T | `m1-decision-indicators`, M5 evidence board |

## 2.6 Implementation and Habit (IH) — p.66–71 · K1
| Goal | Practices (page) | Coverage | Where |
|---|---|---|---|
| G1 Establish Governance (p.67) | P1.1 (67) · P1.2 (67) · P1.3 (68) · P1.4 (68) | T | M1 evidence (E1), `m3-sort-roles` |
| G2 Implement Infrastructure (p.68) | P2.1 (68) · P2.2 Train people (69) · P2.3 Provide resources (69) · P2.4 Monitor implementation (69) | T | `m3-decision-training`, `m3-decision-habit`, `m3-sort-roles`, `m5-decision-level` |
| G3 Manage Configurations (p.70) | P3.1 (70) · P3.2 (70) · P3.3 (71) | T | `m3-decision-config` |

## 2.2 Test Planning (TPL) — p.33–43 · K2
| Goal | Practices (page) | Coverage | Where |
|---|---|---|---|
| G1 Perform a Product Risk Assessment (p.34) | P1.1 (34) · P1.2 (35) | T | M2 evidence, `m2-sort-risk` |
| G2 Establish a Test Approach (p.35) | P2.1 (35) · P2.2 (35) · P2.3 Entry criteria (37) · P2.4 Exit criteria (37) | T | `m2-decision-approach`, `m2-sort-criteria` |
| G3 Establish Test Estimates (p.38) | P3.1 (38) · P3.2 (39) | B, E | E5 estimate fragment, `m2-decision-commit` refs |
| G4 Develop a Test Plan (p.40) | P4.1 (40) · P4.2 Staffing (40) · P4.3 Stakeholder involvement (40) · P4.4 (41) · P4.5 (41) | T | `m3-sort-roles`, `m3-decision-training` |
| G5 Obtain Commitment to the Test Plan (p.42) | P5.1 (42) · P5.2 (42) | T | `m2-decision-commit` |

## 2.3 Test Monitoring and Control (TMC) — p.44–51 · K2
| Goal | Practices (page) | Coverage | Where |
|---|---|---|---|
| G1 Monitor Test Progress (p.45) | P1.1 (45) · P1.2 (45) · P1.3 (46) · P1.4 (46) · P1.5 (47) | T | M3 evidence (E10), `m3-sort-roles` |
| G2 Monitor Product Quality (p.47) | P2.1 (47) · P2.2 (48) · P2.3 (48) · P2.4 (48) · P2.5 (49) · P2.6 (49) | T | M4 evidence (E12), `m4-decision-release` |
| G3 Manage Corrective Actions to Closure (p.50) | P3.1 (50) · P3.2 (50) · P3.3 (51) | T | `m4-decision-release` |

## 2.4 Test Design and Execution (TDE) — p.52–59 · K3
| Goal | Practices (page) | Coverage | Where |
|---|---|---|---|
| G1 Perform Test Analysis and Design (p.53) | P1.1 (53) · P1.2 (53) · P1.3 (54) · P1.4 (54) · P1.5 (55) | T | `m4-decision-design` |
| G2 Perform Test Implementation (p.55) | P2.1 (55) · P2.2 (55) · P2.3 Specify smoke test (56) · P2.4 (56) | B | Briefing M4 |
| G3 Perform Test Execution (p.57) | P3.1 Smoke test (57) · P3.2 (57) · P3.3 Report incidents (57) · P3.4 Test log (58) | T | `m4-decision-smoke`, E13 |
| G4 Manage Test Incidents to Closure (p.58) | P4.1 Disposition (58) · P4.2 (59) · P4.3 (59) | T | `m4-sort-incidents` |

## 2.5 Test Environment (TEV) — p.60–65 · K3
| Goal | Practices (page) | Coverage | Where |
|---|---|---|---|
| G1 Develop Test Environment Requirements (p.61) | P1.1 (61) · P1.2 (61) · P1.3 (62) | T | `m5-decision-next` |
| G2 Perform Test Environment Implementation (p.62) | P2.1 (62) · P2.2 Generic test data (63) · P2.3 (63) · P2.4 Env. smoke test (63) | T | `m4-decision-data`, `m4-decision-smoke` |
| G3 Manage and Control Test Environments (p.64) | P3.1 (64) · P3.2 (64) · P3.3 (65) · P3.4 Env. incidents (65) | T | `m4-decision-smoke`, `m4-sort-incidents` |

**Result:** every one of the 21 goals is introduced; 19 are worked through with a task (requirement: ≥ 2 per unit — K1: 6, K2: 7, K3: 6).

## Model notes used in the game
| Statement | Source |
|---|---|
| Level 2 has six process areas (2.1–2.6) | TMMi v2.0 p.26 |
| Goals required, practices expected, subpractices informative | TMMi v2.0 p.21 (also p.15) |
| TMMi is not a checklist | TMMi v2.0 p.15 |
| Informal assessment gives no formal maturity rating | TAMAR R1.3 p.6 (1.3.1.1.2), p.9 (2.2.4) |
| Rating scale N/P/L/F | TAMAR R1.3 p.14 |

## Pending verification
All references were checked against the v2.0 text by the Project Lead while building (`verified: true`). **The team must re-check them by hand** before submission (SENG 440 rule: the mapping must be the team's own work).
