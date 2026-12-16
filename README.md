# TESTOPOLIS — The Road to Quality

An educational 3D campus game about **TMMi v2.0 Level 2 (Managed)**, built as SENG 440 learning material.

You play as the new **Process Improvement Manager** at **NOVA Technologies**, a fictional healthcare-software company. Its last release, CareLink 2.8, failed 3,000 patients. Your job is to rebuild how NOVA tests, one building and one decision at a time. Each building on the campus is a chapter. You work through it by reading evidence, sorting artefacts and making decisions, and you live with the consequences.

- **Scope units:** K1 · K2 · K3, covering the TMMi v2.0 process areas 2.1–2.6
- **Play time:** 30–45 minutes, solo
- **Language:** English

---

## How to play

1. **Opening screen.** Enter a learner code. Use a nickname or student code, not your real name. This code becomes your player name throughout the game.
2. **Arrival check.** A short 10-question pre-test measures what you already know. Answers are not revealed here.
3. **The campus.** The 3D campus is your hub.
   - **Navigate:** drag to pan, scroll to zoom, and rotate 360° with right-drag or the Q/E keys.
   - **Open a chapter:** click a building to open its mission.
   - **Locked buildings:** they are shown with a lock. Hovering one tells you what unlocks it.
4. **Missions.** Each mission is a sequence of steps:
   - **Dialogue:** conversations with NOVA colleagues. Earlier choices change what they say.
   - **Briefing:** a field guide to the process areas involved, with goal, practice and page references.
   - **Evidence:** read real-looking company documents (strategy drafts, plans, logs, defect reports) and spot what is missing.
   - **Sort:** place items into the right category, for example policy vs. strategy vs. indicator. This works by drag-and-drop or keyboard.
   - **Decision:** choose what to do next. Every option gets feedback that explains why, citing the TMMi practice.
5. **Results.** After each mission you see:
   - your learning score;
   - how NOVA's company stats (quality, morale, schedule, trust …) moved;
   - the XP and badges you earned;
   - the misconceptions you should revisit.
6. **Final check.** After the last chapter, take the post-test and compare it with your arrival score on the **Reports** screen.

The bottom navigation gives you **Map · Missions · Team · Reports**. Settings (reduced motion, reset progress) is in the top-right corner. Progress is saved automatically in your browser.

## Chapters

| # | Building | Chapter | Main TMMi v2.0 process areas |
|---|---|---|---|
| 1 | Headquarters | *The Missing Strategy* | 2.1 Test Policy and Strategy · 2.6 Implementation and Habit |
| 2 | Planning Center | *The Release Plan* | 2.2 Test Planning |
| 3 | Team Office | *The Broken Team* | 2.6 Implementation and Habit · 2.3 Test Monitoring and Control · 2.2 |
| 4 | Quality Lab | *The Quality Crisis* | 2.4 Test Design and Execution · 2.5 Test Environment · 2.3 |
| 5 | Assessment Center | *The Quality Board* | Review of all six process areas |

Buildings unlock in order. Chapter 5 brings everything together in an informal, TAMAR-style review.

## Characters

All characters are fictional colleagues, not official TMMi roles.

- **Sophia Reyes** — Project Manager, CareLink 3.0
- **Lucas Moreau** — Test Lead
- **Emma Lindqvist** — Software Tester
- **David Okafor** — Business Analyst
- **You** — Process Improvement Manager

## What you learn

The learning outcomes (LO1–LO5) and the misconceptions targeted (MC1–MC7) are listed in [`docs/LEARNING_DESIGN.md`](docs/LEARNING_DESIGN.md). In short, you learn to:

- tell a test policy from a test strategy and from test performance indicators;
- build a test plan from product risks, approach, estimates and schedule;
- monitor progress against the plan and take corrective action;
- derive test conditions and cases, execute them and manage incidents;
- specify and control a test environment;
- understand that Level 2 needs both practices *and* the habit to keep them (IH).

Every content item cites its **process area, goal, practice and printed page** in the TMMi Framework v2.0 (for example `TPL G1 P1.1, p.42`). The full map is in [`docs/TMMI_CONTENT_MAP.md`](docs/TMMI_CONTENT_MAP.md).

> **Important:** game scores are *not* a TMMi or TAMAR maturity rating. An informal assessment gives no formal rating (TAMAR R1.3 p.6, p.9). Buildings are not process areas, and characters are not official roles.

## Run locally

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # engine, persistence and content-integrity tests (Vitest)
npm run typecheck
npm run lint
npm run build      # static site in out/
```

To host under a sub-path (for example on GitHub Pages), build with:

```bash
NEXT_PUBLIC_BASE_PATH=/repo-name npm run build
```

## Tech

- **Framework:** Next.js 16 (App Router, static export), React 19, TypeScript (strict), Tailwind 4.
- **3D campus and intro scene:** Three.js. All geometry is procedural and no external models are used.
- **Animation:** `motion`.
- **Game engine:** a pure reducer, `applyAction(state, action)`, in `src/game/`. It handles scoring, unlocks, rewards, company stats and flags for conditional dialogue. Saves are versioned and validated in `localStorage`.
- **Content:** fully data-driven in `src/data/`, covering missions, evidence, the test questions and the TMMi references.
- **Accessibility:** keyboard play everywhere, focus management, reduced-motion support and contrast at WCAG AA or better.

## Project structure

```
src/
  app/            routes: intro, campus, missions, check (pre/post), team, reports, settings
  components/     city (3D), campus HUD, missions (step views), screens, game
  data/           TMMi references, missions, evidence, test, outcomes, world
  game/           engine, scoring, progression, rewards, persistence (+ tests)
  types/          shared contracts
docs/             analysis, TMMi content map, learning design, architecture, QA report
.claude/agents/   the multi-agent workflow definitions
```

## Docs

- [`docs/PROJECT_ANALYSIS.md`](docs/PROJECT_ANALYSIS.md) — design decisions and how the course requirements are covered
- [`docs/TMMI_CONTENT_MAP.md`](docs/TMMI_CONTENT_MAP.md) — every goal and practice, with v2.0 page numbers
- [`docs/LEARNING_DESIGN.md`](docs/LEARNING_DESIGN.md) — outcomes, alignment, misconceptions and the answer key
- [`docs/TECHNICAL_ARCHITECTURE.md`](docs/TECHNICAL_ARCHITECTURE.md) — code structure
- [`docs/QA_REPORT.md`](docs/QA_REPORT.md) — test results

## AI use declaration

This project was developed with the help of Claude Code (Anthropic), using a multi-agent workflow (see [`CLAUDE.md`](CLAUDE.md)). The team reviews and owns the TMMi mapping, evidence, expert answers and misconceptions.

---

NOVA Technologies, CareLink and all characters are fictional. TMMi® is a registered trademark of the TMMi Foundation.
