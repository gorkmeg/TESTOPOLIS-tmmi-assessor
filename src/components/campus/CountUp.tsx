"use client";

import { useEffect, useState } from "react";

/** A number that ticks from `from` up (or down) to `to`. Instant when motion is reduced. */
export function CountUp({ from, to, reducedMotion, duration = 900 }: { from: number; to: number; reducedMotion: boolean; duration?: number }) {
  const [shown, setShown] = useState(reducedMotion ? to : from);

  useEffect(() => {
    if (reducedMotion || from === to) {
      const id = requestAnimationFrame(() => setShown(to));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(from + (to - from) * e));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, to, reducedMotion, duration]);

  return <span className="tabular-nums">{shown}</span>;
}
