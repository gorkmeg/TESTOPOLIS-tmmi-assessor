"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Shell, WhenReady } from "@/components/game/Shell";
import { useGame } from "@/components/game/GameProvider";
import { MODEL_NOTES } from "@/data/tmmi";
import type { Settings } from "@/types/game";

export default function SettingsPage() {
  return (
    <Shell title="Settings & help">
      <WhenReady>
        <SettingsBody />
      </WhenReady>
    </Shell>
  );
}

function SettingsBody() {
  const { state, dispatch } = useGame();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");

  const set = (s: Partial<Settings>) => dispatch({ type: "UPDATE_SETTINGS", settings: s });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section>
        <h1 className="text-3xl font-extrabold">How to play</h1>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>Enter a learner code (no real names) and take the 10-question arrival check.</li>
          <li>On the campus map, select the building with the bouncing pin. Buildings under construction open as you progress.</li>
          <li>Inside, talk to colleagues, read the field guide, then work through the tasks: <strong>flag evidence</strong> in documents, <strong>sort</strong> cards (drag or select-and-place) and <strong>commit decisions</strong>.</li>
          <li>After every task you see why — with the TMMi v2.0 process area, goal, practice and page.</li>
          <li>Your decisions change NOVA: later chapters remember them.</li>
          <li>After Quality Day, take the final check and open your learning report.</li>
        </ol>
        <p className="mt-3 text-sm">Progress is saved in this browser automatically. Total time: about 30–45 minutes.</p>

        <h2 className="mt-6 text-xl font-extrabold">About the model</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {MODEL_NOTES.map((n) => (
            <li key={n.text}>
              {n.text} <span className="font-mono text-xs text-muted">({n.source})</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">
          Sources: TMMi Framework v2.0 and TAMAR R1.3 (TMMi Foundation). NOVA Technologies and its people are fictional. Buildings are campus locations, not TMMi process areas.
        </p>
      </section>

      <section className="space-y-5">
        <div className="border-2 border-navy bg-paper-2 p-4">
          <h2 className="text-xl font-extrabold">Settings</h2>
          <fieldset className="mt-3">
            <legend className="font-bold">Motion</legend>
            {(["system", "reduce", "full"] as const).map((v) => (
              <label key={v} className="mr-4 inline-flex items-center gap-1.5">
                <input type="radio" name="motion" checked={state.settings.reducedMotion === v} onChange={() => set({ reducedMotion: v })} className="accent-[var(--purple)]" />
                {v === "system" ? "Follow system" : v === "reduce" ? "Reduce motion" : "Full motion"}
              </label>
            ))}
          </fieldset>
          <fieldset className="mt-3">
            <legend className="font-bold">Text size</legend>
            {([1, 1.125, 1.25] as const).map((v) => (
              <label key={v} className="mr-4 inline-flex items-center gap-1.5">
                <input type="radio" name="text" checked={state.settings.textScale === v} onChange={() => set({ textScale: v })} className="accent-[var(--purple)]" />
                {v === 1 ? "Normal" : v === 1.125 ? "Large" : "Larger"}
              </label>
            ))}
          </fieldset>
        </div>

        <div className="border-2 border-coral bg-paper-2 p-4">
          <h2 className="text-xl font-extrabold">Reset progress</h2>
          <p className="text-sm">Deletes your learner code, answers, checks and rewards from this browser. Settings are kept. This cannot be undone.</p>
          {!confirming ? (
            <button className="btn-ink mt-3 bg-paper" onClick={() => setConfirming(true)}>
              <RotateCcw size={18} aria-hidden /> Reset…
            </button>
          ) : (
            <div className="mt-3">
              <label htmlFor="confirm" className="text-sm font-bold">
                Type RESET to confirm
              </label>
              <input id="confirm" value={typed} onChange={(e) => setTyped(e.target.value)} className="ml-2 border-2 border-navy px-2 py-1 font-mono" autoComplete="off" />
              <div className="mt-3 flex gap-3">
                <button
                  className="btn-ink bg-coral text-white"
                  disabled={typed !== "RESET"}
                  onClick={() => {
                    dispatch({ type: "RESET" });
                    router.push("/");
                  }}
                >
                  Delete my progress
                </button>
                <button className="btn-ink bg-paper" onClick={() => { setConfirming(false); setTyped(""); }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
