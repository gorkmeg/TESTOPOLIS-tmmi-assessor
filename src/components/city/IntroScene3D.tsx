"use client";

import { useEffect, useRef, useState } from "react";
import type { IntroScene } from "./intro3d/scene";

function detectWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Full-screen decorative intro scene (TESTOPOLIS letters, Alex and the QA drone).
 * Purely visual: hidden from assistive tech; the page provides the real heading and controls.
 * Falls back to a flat warm backdrop when WebGL is unavailable.
 */
export function IntroScene3D({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<IntroScene | null>(null);
  const reducedRef = useRef(reducedMotion);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    reducedRef.current = reducedMotion;
    sceneRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    let cancelled = false;
    const ok = detectWebGL();
    const id = requestAnimationFrame(() => setWebgl(ok));
    if (!ok) return () => cancelAnimationFrame(id);
    import("./intro3d/scene")
      .then(({ IntroScene }) => {
        if (cancelled || !canvasRef.current) return;
        sceneRef.current = new IntroScene(canvasRef.current, reducedRef.current);
      })
      .catch(() => {
        if (!cancelled) setWebgl(false);
      });
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <div className="intro-stage" aria-hidden>
      {webgl !== false && <canvas ref={canvasRef} className="intro-canvas" />}
      {webgl === false && <div className="intro-flat" />}
      <div className="intro-dof" />
      <div className="intro-vignette" />
    </div>
  );
}
