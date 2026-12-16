# TESTOPOLIS — QA report

Date: 2026-12-16 · Branch: `testopolis` · Author: qa-accessibility-engineer

## Commands run

```
npx vitest run      # 3 files, 60 tests, all passed
npx tsc --noEmit    # exit 0, no errors
npx eslint          # exit 0, no findings
```

`npm run build` and the dev server were not run here; the Project Lead runs them.

## Results per check

| Check | File | Result |
|---|---|---|
| Type check | — | PASS |
| Lint | — | PASS |
| START_GAME: valid code, spaces / long name rejected, double start | `src/game/engine.test.ts` | PASS |
| Pre-test needed before m1; missing answer, unknown option, double submit | engine.test.ts | PASS |
| START_MISSION on locked / available / completed / unknown | engine.test.ts | PASS |
| ANSWER: wrong step, twice, non-interactive step, wrong kind, unknown option, sort unplaced item / unknown bucket | engine.test.ts | PASS |
| ADVANCE blocked before answering; blocked when not in progress | engine.test.ts | PASS |
| Full playthrough (best answers): all completed, m5 only after m1–m4, all badges + sharp-calls + evidence-hunter, xp > 0, company 0..100, flags set | engine.test.ts | PASS |
| Post-test only after m5 and pre-test; no double submit | engine.test.ts | PASS |
| Scoring: evidence hits/(targets+false flags), sort fraction, decision 1/0.5/0 | engine.test.ts | PASS |
| Misconceptions: decision option; sort < 0.75 only | engine.test.ts | PASS |
| RESET keeps settings and clears progress; UPDATE_SETTINGS rejects bad values | engine.test.ts | PASS |
| Invalid actions return the same state reference plus an error | engine.test.ts (`rejected()` helper, every negative case) | PASS |
| Save/load round trip, corrupt JSON, wrong version, missing mission, setItem throws, default arrays, clearGame | `src/game/persistence.test.ts` | PASS |
| Every interactive step has `why` and ≥1 ref | `src/data/content.test.ts` | PASS |
| Every ref (steps, outcomes, misconceptions, questions, fragments) points to a real PA/goal/practice, page inside the PA range and equal to the practice (or goal) page | content.test.ts | PASS |
| Evidence targets and documents exist (targets are in the step's documents) | content.test.ts | PASS |
| Exactly one `best` option per decision | content.test.ts | PASS |
| Sort items point to existing buckets | content.test.ts | PASS |
| ≥6 evidence docs, ≥6 interactive steps | content.test.ts | PASS |
| ≥8 test questions, every outcome covered, answer is a real option | content.test.ts | PASS |
| 3–5 outcomes, ≥2 at apply/analyze/evaluate | content.test.ts | PASS |
| ≥3 misconceptions; `appearsIn` ids exist; every used misconception id exists | content.test.ts | PASS |
| K1/K2/K3 each have ≥2 distinct goals in interactive steps | content.test.ts | PASS |
| 21 goals in scope; every PA briefed | content.test.ts | PASS |
| No R1.3 "SG1"/"SP1" naming in `src/data` | content.test.ts | PASS |
| Static build (`npm run build`) | — | NOT RUN (Project Lead) |
| Accessibility audit (keyboard, focus, contrast, motion) | — | NOT RUN (not in this task) |

## Defects

None found in engine, persistence or content.

## Notes (not defects)

- Vite warns that `vitest.config.ts` uses ESM syntax in a file loaded as CommonJS, because `package.json` has no `"type": "module"`. Tests run fine. Owner: Project Lead (adding `"type": "module"` would silence it; check that Next.js still builds).
- `m5-quality-board` has no briefing step. All six process areas are briefed in m1–m4, so the coverage check passes.
