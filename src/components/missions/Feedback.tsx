"use client";

import { motion } from "motion/react";
import { Lightbulb, TriangleAlert } from "lucide-react";
import type { InteractiveStep } from "@/types/mission";
import { MISCONCEPTIONS } from "@/data/outcomes";
import { RefChips } from "./RefChips";
import { useGame } from "../game/GameProvider";

/** The expert "why" with its TMMi basis — shown after every task (SENG 440 MR7). */
export function Feedback({ step, score, revealed }: { step: InteractiveStep; score: number; revealed: string[] }) {
  const { reduceMotion } = useGame();
  const pct = Math.round(score * 100);
  const tone = score >= 0.85 ? "bg-[#d3efe9]" : score >= 0.5 ? "bg-[#fdf0cf]" : "bg-[#fbe0d9]";
  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-live="polite"
      className={`mt-6 rounded-[12px] border border-navy/20 p-4 sm:p-5 ${tone}`}
    >
      <p className="flex items-center gap-2 font-display text-[1.25rem] font-extrabold tracking-[-0.01em]">
        <Lightbulb size={20} strokeWidth={1.75} aria-hidden /> Why — learning score {pct}%
      </p>
      <p className="mt-1">{step.why}</p>
      <RefChips refs={step.refs} />
      {revealed.map((id) => {
        const mc = MISCONCEPTIONS[id];
        if (!mc) return null;
        return (
          <div key={id} className="mt-3 rounded-r-[8px] border-l-4 border-coral bg-white p-3">
            <p className="flex items-center gap-2 font-bold">
              <TriangleAlert size={18} strokeWidth={1.75} aria-hidden /> Common misconception: “{mc.belief}”
            </p>
            <p className="mt-1 text-sm">{mc.correction}</p>
          </div>
        );
      })}
    </motion.section>
  );
}
