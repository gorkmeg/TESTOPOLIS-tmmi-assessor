# TESTOPOLIS — project instructions

@AGENTS.md

TESTOPOLIS is a SENG 440 TMMi learning material: an isometric company-campus game in which the learner, as Alex (Process Improvement Manager at the fictional NOVA Technologies), works through TMMi v2.0 Level 2 practices. Registered scope: **K1** (2.1 TPS, 2.6 IH), **K2** (2.2 TPL, 2.3 TMC), **K3** (2.4 TDE, 2.5 TEV).

## Roles

The main Claude Code session is the **Project Lead**. It owns the architecture (`src/types/**`, `src/app/**`, `next.config.ts`, `CLAUDE.md`, `docs/TECHNICAL_ARCHITECTURE.md`, `docs/PROJECT_ANALYSIS.md`), splits work, and reviews every agent's output before it is integrated.

| Agent (`.claude/agents/`) | Invoke when | Owns |
|---|---|---|
| `ui-ux-art-director` | campus map, buildings, characters, tokens, visual polish, transitions | `src/components/city/**`, `src/components/characters/**`, `src/styles/**`, `src/assets/**` |
| `gameplay-engineer` | engine rules, unlocks, scoring, rewards, persistence, mission-room interactions | `src/game/**`, `src/components/missions/**`, `src/components/game/**` |
| `tmmi-learning-designer` | mission text, evidence, feedback, misconceptions, outcomes, tests, TMMi mapping | `src/data/**`, `docs/TMMI_CONTENT_MAP.md`, `docs/LEARNING_DESIGN.md` |
| `qa-accessibility-engineer` | after a feature lands; before a demo or release | `**/*.test.ts(x)`, `vitest.config.ts`, `docs/QA_REPORT.md` |

Coordination rules:
- One owner per file. Two agents never edit the same file in parallel; if work crosses ownership, the Lead sequences it.
- Types in `src/types/**` are the contract between agents. Only the Lead changes them.
- Agents report back changed files and open issues; the Lead runs `npx tsc --noEmit`, `npx eslint`, `npx vitest run` after integrating.

## TMMi rules (apply to every agent)
- Source of truth: TMMi Framework v2.0 and TAMAR R1.3. Every content item cites process area, goal, practice and printed page. Unverified references carry `verified: false` and are listed as pending in `docs/TMMI_CONTENT_MAP.md`.
- v2.0 naming only (`G1`, `P1.1`). No "SG/SP", no five-process-area Level 2.
- Game score is not a TMMi or TAMAR rating. Buildings are not process areas. Characters are not official roles.
- Do not invent TMMi content.

## Commands
- `npm run dev` — local dev server
- `npm run build` — static export to `out/` (set `NEXT_PUBLIC_BASE_PATH` for sub-path hosting)
- `npm test` — Vitest engine and content tests
- `npm run lint`, `npm run typecheck`

## Git
Work happens on branch `testopolis`. Commit or push only when the user asks.
