"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BarChart3, CheckCircle2, Map as MapIcon, House, ScrollText, Settings, Sparkles, Users } from "lucide-react";
import type { BuildingId, CompanyStats } from "@/types/game";
import { useGame } from "@/components/game/GameProvider";
import { Campus3D, STATUS_ICON, STATUS_LABEL, type Campus3DBuilding, type CampusStatus } from "@/components/city/Campus3D";
import { CampusOverviewMap } from "@/components/city/CampusOverviewMap";
import { BUILDINGS, BUILDING_ORDER } from "@/data/world";
import { MISSIONS, MISSION_ORDER } from "@/data/missions";
import { completedCount, currentMission, lockReason, nextObjective } from "@/game/progression";
import { HealthPanel } from "./HealthPanel";
import { CountUp } from "./CountUp";
import { readSeen, takeFocusRequest, writeSeen } from "./seen";
import "@/styles/campus.css";

const ACCENTS = Object.fromEntries(BUILDING_ORDER.map((id) => [id, BUILDINGS[id].accent])) as Record<BuildingId, string>;

/** Full-screen campus: the 3D map behind a small game HUD. Rendered without the standard Shell. */
export function CampusScreen() {
  const { ready } = useGame();
  return (
    <div className="campus-screen">
      <h1 className="sr-only">NOVA campus</h1>
      {ready ? <CampusLive /> : <p className="campus-loading">Loading NOVA campus…</p>}
    </div>
  );
}

function CampusLive() {
  const { state, reduceMotion } = useGame();
  const router = useRouter();
  const [preview, setPreview] = useState<BuildingId | null>(null);

  // What the learner saw last time (session only) — read once on mount.
  const [seen] = useState(readSeen);
  const [focusFromElsewhere] = useState(takeFocusRequest);

  const current = currentMission(state);
  const [selected, setSelected] = useState<BuildingId | null>(focusFromElsewhere ?? (current ? MISSIONS[current].building : "hq"));
  const [focusRequest, setFocusRequest] = useState<{ id: BuildingId; n: number } | null>(focusFromElsewhere ? { id: focusFromElsewhere, n: 1 } : null);
  const [mapOpen, setMapOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [insets, setInsets] = useState({ top: 0, bottom: 0 });

  // On phones the HUD stacks across the full width, so frame the map in the strip between.
  // On wider screens the panels sit in the corners and only nudge the framing.
  useEffect(() => {
    const top = topRef.current;
    const bottom = bottomRef.current;
    if (!top || !bottom) return;
    const measure = () => {
      const narrow = window.innerWidth < 760;
      setInsets(narrow ? { top: top.offsetHeight, bottom: bottom.offsetHeight } : { top: 60, bottom: 90 });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(top);
    ro.observe(bottom);
    return () => ro.disconnect();
  }, []);

  const views: Campus3DBuilding[] = BUILDING_ORDER.map((id) => {
    const mission = MISSIONS[BUILDINGS[id].missionId];
    return { id, name: BUILDINGS[id].name, chapter: mission.chapter, missionTitle: mission.title, status: state.missions[mission.id].status, lockReason: lockReason(state, mission) };
  });
  const statuses = Object.fromEntries(views.map((v) => [v.id, v.status])) as Record<BuildingId, CampusStatus>;
  const [initialStatuses] = useState(() => seen.statuses ?? statuses);
  const [fromCompany] = useState<CompanyStats>(() => seen.company ?? state.company);
  const done = completedCount(state);
  const [fromXp] = useState(() => seen.xp ?? 0);
  const [fromDone] = useState(() => seen.done ?? 0);

  // Remember what is on screen now for the next visit.
  const statusKey = views.map((v) => v.status).join(",");
  useEffect(() => {
    writeSeen({ statuses: Object.fromEntries(statusKey.split(",").map((s, i) => [BUILDING_ORDER[i], s])) as Record<BuildingId, CampusStatus> });
  }, [statusKey]);
  useEffect(() => {
    writeSeen({ company: state.company, xp: state.rewards.xp, done });
  }, [state.company, state.rewards.xp, done]);

  const objective = nextObjective(state);
  const shown = preview ?? selected;
  const b = shown ? BUILDINGS[shown] : null;
  const m = b ? MISSIONS[b.missionId] : null;
  const status = m ? state.missions[m.id].status : null;

  const pick = useCallback((id: BuildingId) => {
    setMapOpen(false);
    setSelected(id);
    setFocusRequest((f) => ({ id, n: (f?.n ?? 0) + 1 }));
  }, []);
  const closeMap = useCallback(() => setMapOpen(false), []);
  const openMission = useCallback(
    (id: BuildingId) => {
      const mission = MISSIONS[BUILDINGS[id].missionId];
      const done = state.missions[mission.id].status === "completed";
      router.push(done ? `/missions/${mission.id}/results/` : `/missions/${mission.id}/`);
    },
    [router, state.missions],
  );
  const getAvoidRects = useCallback(() => {
    const top = topRef.current;
    return top ? [...top.children].map((c) => c.getBoundingClientRect()) : [];
  }, []);

  const StatusIcon = status ? STATUS_ICON[status] : null;

  return (
    <>
      <div className="hud-top" ref={topRef}>
        <header className="hud-panel hud-brand">
          <p className="hud-wordmark" aria-label="TESTOPOLIS">
            TESTOPOLIS
          </p>
          <p className="hud-sub">NOVA Technologies campus</p>
          <div className="hud-objective">
            <div className="hud-objective__text">
              <span className="hud-kicker">Next objective</span>
              <span className="hud-objective__label">{objective.label}</span>
            </div>
            <Link href={objective.href} className="hud-btn hud-btn--primary">
              Go <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
        </header>

        <div className="hud-panel hud-stats">
          <p className="hud-stat" aria-label={`${state.rewards.xp} experience points (game reward)`}>
            <Sparkles size={20} strokeWidth={1.75} className="hud-stat__icon" aria-hidden />
            <span className="hud-stat__num" aria-hidden>
              <CountUp from={fromXp} to={state.rewards.xp} reducedMotion={reduceMotion} />
            </span>
            <span className="hud-stat__unit" aria-hidden>XP</span>
          </p>
          <p className="hud-stat" aria-label={`${done} of ${MISSION_ORDER.length} chapters completed`}>
            <span className="hud-pips" aria-hidden>
              {MISSION_ORDER.map((id, i) => (
                <span key={id} className="hud-pip" data-on={i < done ? "true" : undefined} />
              ))}
            </span>
            <span className="hud-stat__num" aria-hidden>
              <CountUp from={fromDone} to={done} reducedMotion={reduceMotion} />
              <span className="hud-stat__of">/{MISSION_ORDER.length}</span>
            </span>
            <span className="hud-stat__unit" aria-hidden>chapters</span>
          </p>
          <Link href="/" className="hud-icon-btn" aria-label="Home (start screen)" title="Home">
            <House size={20} strokeWidth={1.75} aria-hidden />
          </Link>
          <Link href="/settings/" className="hud-icon-btn" aria-label="Settings and help" title="Settings">
            <Settings size={22} strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
      </div>

      <div className="campus-map-layer" style={{ ["--inset-bottom" as string]: `${insets.bottom}px` }}>
      <Campus3D
        buildings={views}
        accents={ACCENTS}
        initialStatuses={initialStatuses}
        selectedId={selected}
        onSelect={setSelected}
        onPreview={setPreview}
        onOpen={openMission}
        reducedMotion={reduceMotion}
        focusRequest={focusRequest}
        keyboardEnabled={!mapOpen}
        insets={insets}
        getAvoidRects={getAvoidRects}
      />
      </div>

      <div className="hud-bottom" ref={bottomRef}>
        {b && m && status && StatusIcon && (
          <section className="hud-panel hud-card" aria-live="polite" aria-labelledby="hud-card-title" style={{ ["--accent" as string]: b.accent }}>
            <p className="hud-kicker">
              Chapter {m.chapter} · {m.chapterTitle}
            </p>
            <h2 id="hud-card-title" className="hud-card__name">
              {b.name}
            </h2>
            <p className="hud-card__mission">{m.title}</p>
            <p className="hud-card__tagline">{m.tagline}</p>
            <p className="hud-card__meta">
              About {m.minutes} min · scope {m.units.join(" + ")}
            </p>
            <p className="hud-card__status" data-status={status}>
              <StatusIcon size={18} strokeWidth={2} aria-hidden />
              <span>
                <strong>{STATUS_LABEL[status]}</strong>
                {status === "locked" && <span className="hud-card__reason"> — {lockReason(state, m)}</span>}
              </span>
            </p>
            {status === "completed" ? (
              <Link href={`/missions/${m.id}/results/`} className="hud-btn">
                <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden /> See results
              </Link>
            ) : status !== "locked" ? (
              <Link href={`/missions/${m.id}/`} className="hud-btn hud-btn--primary">
                {status === "in_progress" ? "Resume mission" : "Enter building"} <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
              </Link>
            ) : null}
          </section>
        )}

        <HealthPanel company={state.company} from={fromCompany} reducedMotion={reduceMotion} />

        <nav aria-label="Main" className="hud-panel hud-nav">
          <button type="button" className="hud-nav__item" aria-current="page" aria-haspopup="dialog" onClick={() => setMapOpen(true)}>
            <MapIcon size={20} strokeWidth={1.75} aria-hidden /> Map
          </button>
          <Link href="/missions/" className="hud-nav__item">
            <ScrollText size={20} strokeWidth={1.75} aria-hidden /> Missions
          </Link>
          <Link href="/team/" className="hud-nav__item">
            <Users size={20} strokeWidth={1.75} aria-hidden /> Team
          </Link>
          <Link href="/reports/" className="hud-nav__item">
            <BarChart3 size={20} strokeWidth={1.75} aria-hidden /> Reports
          </Link>
        </nav>
      </div>

      <CampusOverviewMap open={mapOpen} onClose={closeMap} onPick={pick} buildings={views} accents={ACCENTS} reducedMotion={reduceMotion} />
    </>
  );
}
