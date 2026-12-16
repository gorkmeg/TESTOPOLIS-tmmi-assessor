"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { useGame } from "@/components/game/GameProvider";

/**
 * Shared visual language for the full-page screens (Team, Reports).
 * Matches the campus HUD: dark navy semi-opaque panels, 14px radius, thin light border,
 * warm-yellow focus ring. Every dark surface flips to white paper with navy ink in print.
 */
export const PANEL =
  "rounded-[14px] border border-white/20 bg-[rgb(20_33_61/0.92)] text-white print:border-navy/30 print:bg-white print:text-navy";
export const MUTED = "text-[#c9d4e8] print:text-[#55607a]";
export const KICKER = "block text-[0.9375rem] font-bold uppercase tracking-[0.08em]";
export const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#f2b640]";
/** Hairline outlined button that fills on hover (Monolith-style), on dark surfaces. */
export const BTN_HAIR = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-white/70 px-4 py-2 font-bold text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-navy ${FOCUS}`;
/** Same idea on the light sky: navy hairline that fills navy. */
export const BTN_HAIR_INK = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-navy px-4 py-2 font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-white ${FOCUS}`;

const EASE_QUART = [0.165, 0.84, 0.44, 1] as const;

/** Slow cinematic rise-in on scroll. Static when motion is reduced; always visible in print. */
export function Reveal({
  children,
  className = "",
  delay = 0,
  as = "div",
  id,
  "aria-labelledby": labelledBy,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li";
  id?: string;
  "aria-labelledby"?: string;
}) {
  const { reduceMotion } = useGame();
  const cls = `${className} print:opacity-100! print:transform-none!`;
  if (reduceMotion) {
    const Tag = as;
    return (
      <Tag className={className} id={id} aria-labelledby={labelledBy}>
        {children}
      </Tag>
    );
  }
  const M = as === "section" ? motion.section : as === "li" ? motion.li : motion.div;
  return (
    <M
      className={cls}
      id={id}
      aria-labelledby={labelledBy}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, delay, ease: EASE_QUART }}
    >
      {children}
    </M>
  );
}

/** True once the element has scrolled into view (or immediately when motion is reduced). */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const { reduceMotion } = useGame();
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  return [ref, reduceMotion || inView] as const;
}

/** A number that ticks up when it scrolls into view. Screen readers and print get the final value. */
export function Ticker({ value, from = 0, duration = 1100, className = "" }: { value: number; from?: number; duration?: number; className?: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>();
  const { reduceMotion } = useGame();
  const [shown, setShown] = useState(reduceMotion ? value : from);

  useEffect(() => {
    if (!seen) return;
    if (reduceMotion || from === value) {
      const id = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - k, 4);
      setShown(Math.round(from + (value - from) * e));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, from, value, reduceMotion, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span aria-hidden className="print:hidden">
        {shown}
      </span>
      <span className="sr-only print:not-sr-only">{value}</span>
    </span>
  );
}

/** A thick rounded bar that grows to its value when seen. */
export function Bar({
  value,
  color,
  label,
  height = 12,
  marker,
  track = "bg-white/15 print:bg-navy/10",
}: {
  value: number;
  color: string;
  label: string;
  height?: number;
  /** Optional faint tick (0..100), e.g. the starting value. */
  marker?: number;
  track?: string;
}) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      ref={ref}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      aria-label={label}
      className={`relative w-full overflow-hidden rounded-full ${track} [print-color-adjust:exact]`}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-[width] duration-[1400ms] ease-[cubic-bezier(.165,.84,.44,1)] motion-reduce:transition-none print:w-(--w)!"
        style={{ width: seen ? `${v}%` : 0, background: color, ["--w" as string]: `${v}%` }}
      />
      {marker !== undefined && (
        <span aria-hidden className="absolute inset-y-0 w-[3px] bg-white/80 print:bg-navy/60" style={{ left: `calc(${marker}% - 1px)` }} />
      )}
    </div>
  );
}

/** Editorial section opener: a large outlined numeral and a display title. */
export function SectionHead({ n, title, lead, id, tone = "ink" }: { n: string; title: string; lead?: string; id: string; tone?: "ink" | "light" }) {
  const ink = tone === "ink";
  return (
    <div className="flex flex-col items-start gap-x-6 gap-y-3 sm:flex-row sm:items-end">
      <span
        aria-hidden
        className="font-display text-[clamp(4rem,11vw,8.5rem)] leading-[0.8] font-extrabold tracking-[-0.04em] text-transparent print:text-[3rem] print:text-navy"
        style={{ WebkitTextStroke: `2px ${ink ? "#14213d" : "#ffffff"}` }}
      >
        {n}
      </span>
      <div className="min-w-0 flex-1 sm:pb-1">
        <h2 id={id} className={`scroll-mt-32 font-display text-[clamp(2rem,4.6vw,3.5rem)] leading-[0.95] font-extrabold tracking-[-0.03em] ${ink ? "text-navy" : "text-white"}`}>
          {title}
        </h2>
        {lead && <p className={`mt-2 max-w-2xl text-[1.0625rem] ${ink ? "text-[#33415f]" : MUTED}`}>{lead}</p>}
      </div>
    </div>
  );
}
