"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { CompanyStat, CompanyStats } from "@/types/game";
import { STAT_INFO } from "@/components/game/CompanyMeters";

const KEYS = Object.keys(STAT_INFO) as CompanyStat[];
const SHORT: Record<CompanyStat, string> = { clarity: "Clarity", capability: "Capability", confidence: "Confidence", trust: "Trust" };

function wide(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(min-width: 760px)").matches;
}

/**
 * NOVA company health for the campus HUD. When a stat differs from the value the learner
 * saw last time (`from`), the bar grows to the new value and a "+5" / "−5" floats up.
 */
export function HealthPanel({ company, from, reducedMotion }: { company: CompanyStats; from: CompanyStats; reducedMotion: boolean }) {
  // Collapsed on phones, but open when something changed so the learner sees the "+5".
  const [open, setOpen] = useState(() => wide() || KEYS.some((k) => company[k] !== from[k]));
  const [shown, setShown] = useState<CompanyStats>(reducedMotion ? company : from);
  const [deltas, setDeltas] = useState<Partial<Record<CompanyStat, number>>>(() => {
    const d: Partial<Record<CompanyStat, number>> = {};
    for (const k of KEYS) if (company[k] !== from[k]) d[k] = company[k] - from[k];
    return d;
  });

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(company));
    return () => cancelAnimationFrame(raf);
  }, [company]);

  useEffect(() => {
    if (Object.keys(deltas).length === 0) return;
    const t = window.setTimeout(() => setDeltas({}), 2600);
    return () => window.clearTimeout(t);
  }, [deltas]);

  return (
    <section className="hud-panel hud-health" aria-labelledby="hud-health-title" data-open={open ? "true" : undefined}>
      <h2 id="hud-health-title" className="hud-health__heading">
      <button type="button" className="hud-health__toggle" aria-expanded={open} aria-controls="hud-health-body" onClick={() => setOpen((o) => !o)}>
        <span className="hud-h">NOVA health</span>
        {!open && (
          <span className="hud-health__mini" aria-hidden>
            {KEYS.map((k) => (
              <span key={k} className="hud-health__minibar">
                <span style={{ width: `${shown[k]}%`, background: STAT_INFO[k].color }} />
              </span>
            ))}
          </span>
        )}
        {open ? <ChevronDown size={18} strokeWidth={1.75} aria-hidden /> : <ChevronUp size={18} strokeWidth={1.75} aria-hidden />}
      </button>
      </h2>
      <dl id="hud-health-body" className="hud-health__list" hidden={!open}>
        {KEYS.map((k) => {
          const d = deltas[k];
          return (
            <div key={k} className="hud-health__row">
              <dt title={STAT_INFO[k].hint}>{SHORT[k]}</dt>
              <dd>
                <span
                  className="hud-bar"
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={company[k]}
                  aria-label={STAT_INFO[k].label}
                >
                  <span className="hud-bar__fill" style={{ width: `${shown[k]}%`, background: STAT_INFO[k].color }} />
                </span>
                <span className="hud-health__val">{company[k]}</span>
                {d !== undefined && (
                  <span className="hud-delta" data-dir={d > 0 ? "up" : "down"} data-motion={reducedMotion ? "reduce" : "full"} role="status">
                    {d > 0 ? `+${d}` : `−${Math.abs(d)}`}
                    <span className="sr-only"> {STAT_INFO[k].label} since your last visit</span>
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      {open && <p className="hud-note">A story measure of NOVA — not a learning score or a TMMi rating.</p>}
    </section>
  );
}
