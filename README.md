# TESTOPOLIS — The Road to Quality

An educational campus game about **TMMi v2.0 Level 2** (SENG 440 learning material). You are Alex, the new Process Improvement Manager at the fictional NOVA Technologies. Across five buildings and five chapters you review evidence, sort, decide and live with the consequences — learning Test Policy and Strategy, Implementation and Habit, Test Planning, Test Monitoring and Control, Test Design and Execution, and Test Environment.

Scope units: K1 · K2 · K3. Play time: 30–45 minutes.

## Run
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # engine, persistence, content-integrity tests
npm run build      # static site in out/
```
Hosting under a sub-path (e.g. GitHub Pages): `NEXT_PUBLIC_BASE_PATH=/repo-name npm run build`.

## Docs
- `docs/PROJECT_ANALYSIS.md` — decisions and course-requirement coverage
- `docs/TMMI_CONTENT_MAP.md` — every goal/practice with v2.0 page numbers
- `docs/LEARNING_DESIGN.md` — outcomes, alignment, misconceptions, answer key
- `docs/TECHNICAL_ARCHITECTURE.md` — code structure
- `docs/QA_REPORT.md` — test results
- `CLAUDE.md` and `.claude/agents/` — multi-agent workflow

NOVA Technologies, CareLink and all characters are fictional. Game scores are not TMMi or TAMAR ratings. TMMi® is a registered trademark of the TMMi Foundation.
