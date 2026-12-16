# Technical architecture — TESTOPOLIS

## Stack
Next.js 16 (App Router, **static export** to `out/`), React 19, TypeScript strict, Tailwind CSS 4, `motion` (Framer Motion), lucide-react, hand-written SVG. Vitest for tests. No server, no API, no login: the learner opens a link (SENG 440 technical condition).

## Layers
```
src/types/     contracts: tmmi.ts, mission.ts, evidence.ts, game.ts   (Project Lead only)
src/data/      content as data: tmmi model, outcomes, misconceptions, evidence, missions, test
src/game/      pure rules: engine (reducer), progression, scoring, rewards, persistence
src/components/
  game/        GameProvider (context + save), Shell (HUD + bottom nav), meters, checks
  missions/    MissionRoom, step views (dialogue, briefing, evidence, sort, decision), results
  city/        CampusMap (isometric SVG, zoom/pan), buildings, skyline, icons
  characters/  Portrait
src/app/       routes: /, /campus, /missions, /missions/[id], /missions/[id]/results,
               /check/[pre|post], /team, /reports, /settings
```

## Engine
`applyAction(state, action) → { state, error? }` in `src/game/engine.ts`. Actions: `START_GAME`, `SUBMIT_TEST`, `START_MISSION`, `ANSWER`, `ADVANCE`, `UPDATE_SETTINGS`, `RESET`, `LOAD`. Time is passed in (`at`). Invalid input returns the same state object and an error string — it never throws.

- **Progression** (`progression.ts`): a mission unlocks when its `requires` are completed (and the pre-check is done for Chapter 1). Buildings mirror mission status.
- **Scoring** (`scoring.ts`): evidence = hits / (targets + false flags); sort = share correctly placed; decision = best 1 / partial 0.5 / wrong 0. Outcome mastery = mean of step scores per outcome.
- **Rewards** (`rewards.ts`): XP and badges, kept apart from learning scores.
- **Company** stats change only through decision `effects`, clamped 0–100. Flags drive conditional dialogue.

## Mission data model
A mission is a list of steps: `dialogue`, `briefing`, `evidence`, `sort`, `decision`. Interactive steps carry `outcome`, `refs` (TMMi v2.0 PA/goal/practice/page), `why`, optional `misconceptionId`. Adding a mission = adding a data file and registering it in `src/data/missions/index.ts`.

## Persistence
`persistence.ts` is the only code touching storage: key `testopolis.save.v1`, versioned, validated on load, defaults merged, failures tolerated (the game keeps running in memory).

## Accessibility
Keyboard-operable sort (select card → select column), buildings are focusable buttons, visible focus ring, reduced-motion setting (system/reduce/full), text-size setting, state shown by text/icon as well as colour.

## Build and hosting
`npm run build` → `out/`. For GitHub Pages under `/<repo>/` set `NEXT_PUBLIC_BASE_PATH=/<repo>` before building. Trailing slashes are on so every route is a folder with `index.html`.

## Quality gates
`npm run typecheck`, `npm run lint`, `npm test` (engine, persistence, content integrity incl. SENG 440 minimums), `npm run build`.
