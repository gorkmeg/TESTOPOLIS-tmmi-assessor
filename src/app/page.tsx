"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Clock, Map as MapIcon, Play, Settings, Target } from "lucide-react";
import type { BuildingId } from "@/types/game";
import { useGame } from "@/components/game/GameProvider";
import { IntroScene3D } from "@/components/city/IntroScene3D";
import { CampusOverviewMap } from "@/components/city/CampusOverviewMap";
import type { Campus3DBuilding } from "@/components/city/Campus3D";
import { requestFocus } from "@/components/campus/seen";
import { nextObjective } from "@/game/progression";
import { BUILDINGS, BUILDING_ORDER, COMPANY } from "@/data/world";
import { MISSIONS } from "@/data/missions";
import "@/styles/campus.css";

const ACCENTS = Object.fromEntries(BUILDING_ORDER.map((id) => [id, BUILDINGS[id].accent])) as Record<BuildingId, string>;

export default function MainMenu() {
  const { state, ready, dispatch, reduceMotion } = useGame();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [mapOpen, setMapOpen] = useState(false);
  const started = ready && !!state.learnerCode;

  const start = (e: React.FormEvent) => {
    e.preventDefault();
    const err = dispatch({ type: "START_GAME", learnerCode: code });
    if (err) setError(err);
    else router.push("/check/pre/");
  };

  const views: Campus3DBuilding[] = BUILDING_ORDER.map((id) => {
    const mission = MISSIONS[BUILDINGS[id].missionId];
    return { id, name: BUILDINGS[id].name, chapter: mission.chapter, missionTitle: mission.title, status: state.missions[mission.id].status };
  });
  const pick = useCallback(
    (id: BuildingId) => {
      requestFocus(id);
      setMapOpen(false);
      router.push("/campus/");
    },
    [router],
  );
  const closeMap = useCallback(() => setMapOpen(false), []);

  return (
    <main className="intro">
      <IntroScene3D reducedMotion={reduceMotion} />
      <h1 className="sr-only">TESTOPOLIS — The Road to Quality</h1>

      <div className="intro-top">
        <motion.div
          className="hud-panel intro-title"
          initial={reduceMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="hud-kicker">{COMPANY.name} · a TMMi v2.0 Level 2 campus game</p>
          <p className="intro-title__main">The Road to Quality</p>
        </motion.div>
        <Link href="/settings/" className="hud-icon-btn intro-settings" aria-label="Settings, help and how to play">
          <Settings size={22} strokeWidth={1.75} aria-hidden />
        </Link>
      </div>

      <div className="intro-bottom">
        <motion.section
          className="hud-panel intro-card intro-bar"
          aria-label="Start"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <div className="intro-bar__story">
            <p className="intro-card__lead">
              You are <strong>Alex</strong>, the new Process Improvement Manager. CareLink 2.8 just failed 3,000 patients. Five buildings,
              five chapters — rebuild how NOVA tests, one decision at a time.
            </p>
            <ul className="intro-card__meta">
              <li>
                <Clock size={18} strokeWidth={1.75} aria-hidden /> 30–45 minutes, solo
              </li>
              <li>
                <Target size={18} strokeWidth={1.75} aria-hidden /> Scope K1 · K2 · K3 (TMMi v2.0 2.1–2.6)
              </li>
            </ul>
          </div>

          {!ready ? (
            <p className="intro-card__muted intro-bar__status">Loading…</p>
          ) : started ? (
            <>
              <div className="intro-bar__status">
                <p className="intro-card__muted">
                  Welcome back, <span className="intro-code">{state.learnerCode}</span>
                </p>
                <p className="intro-card__next">Next: {nextObjective(state).label}</p>
              </div>
              <div className="intro-card__actions">
                <Link href={nextObjective(state).href} className="hud-btn hud-btn--primary">
                  <Play size={18} strokeWidth={1.75} aria-hidden /> Continue
                </Link>
                <button type="button" className="hud-btn" aria-haspopup="dialog" onClick={() => setMapOpen(true)}>
                  <MapIcon size={18} strokeWidth={1.75} aria-hidden /> Open the map
                </button>
                <Link href="/campus/" className="hud-btn">
                  Enter campus <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
                </Link>
              </div>
            </>
          ) : (
            <form onSubmit={start} className="intro-form">
              <div className="intro-bar__status">
                <label htmlFor="code" className="intro-form__label">
                  Your learner code
                </label>
                <p id="code-help" className="intro-card__muted">
                  A short code from your instructor, e.g. CO3-P07. Please don&apos;t use your real name.
                </p>
              </div>
              <div className="intro-form__row">
                <input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  aria-describedby="code-help"
                  aria-invalid={!!error}
                  autoComplete="off"
                  className="hud-input"
                  placeholder="CO3-P07"
                />
                <button type="submit" className="hud-btn hud-btn--primary">
                  Start first day <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
                </button>
                {error && (
                  <p role="alert" className="intro-error">
                    {error}
                  </p>
                )}
              </div>
            </form>
          )}
        </motion.section>
        <p className="intro-legal">
          NOVA Technologies, CareLink and all characters are fictional. TESTOPOLIS is a learning game: its scores are not a TMMi or TAMAR
          maturity rating. TMMi® is a registered trademark of the TMMi Foundation.
        </p>
      </div>

      {started && (
        <CampusOverviewMap open={mapOpen} onClose={closeMap} onPick={pick} buildings={views} accents={ACCENTS} reducedMotion={reduceMotion} />
      )}
    </main>
  );
}
