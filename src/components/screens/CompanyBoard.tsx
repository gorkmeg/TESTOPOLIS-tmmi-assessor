"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { CompanyStat, CompanyStats } from "@/types/game";
import { STAT_INFO } from "@/components/game/CompanyMeters";
import { INITIAL_COMPANY } from "@/game/initial";
import { Bar, KICKER, MUTED, PANEL, Ticker } from "./ui";

const KEYS = Object.keys(STAT_INFO) as CompanyStat[];

/**
 * NOVA company health as a scoreboard: four huge numbers, each with a thick bar and a tick
 * at the day-one value. A story measure — kept visibly apart from learning scores and XP.
 */
export function CompanyBoard({ company, headingId, heading = "NOVA company health" }: { company: CompanyStats; headingId: string; heading?: string }) {
  return (
    <section aria-labelledby={headingId} className={`${PANEL} overflow-hidden`}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 px-5 pt-5 sm:px-8 sm:pt-7">
        <div>
          <span className={`${KICKER} text-sun print:text-sun-ink`}>Story measure</span>
          <h2 id={headingId} className="mt-1 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] leading-none font-extrabold tracking-[-0.02em]">
            {heading}
          </h2>
        </div>
        <p className={`max-w-md text-[0.9375rem] ${MUTED}`}>
          Changes with your decisions. Not a learning score and not a TMMi rating. The pale tick marks where NOVA stood on day one.
        </p>
      </div>
      <dl className="mt-6 grid grid-cols-2 lg:grid-cols-4">
        {KEYS.map((k, i) => {
          const v = company[k];
          const d = v - INITIAL_COMPANY[k];
          const Icon = d > 0 ? ArrowUpRight : d < 0 ? ArrowDownRight : Minus;
          return (
            <div
              key={k}
              className={`flex flex-col gap-3 border-t border-white/15 px-5 py-6 sm:px-8 print:border-navy/20 ${i % 2 === 1 ? "border-l" : ""} ${i > 0 ? "lg:border-l" : ""}`}
            >
              <dt className="order-1">
                <span className="flex items-center gap-2 text-[1rem] font-bold">
                  <span aria-hidden className="size-3 rounded-[3px] [print-color-adjust:exact]" style={{ background: STAT_INFO[k].color }} />
                  {STAT_INFO[k].label}
                </span>
                <span className={`mt-1 block text-[0.9375rem] leading-snug ${MUTED}`}>{STAT_INFO[k].hint}</span>
              </dt>
              <dd className="order-2 mt-auto flex flex-col gap-3">
                <span className="flex items-end justify-between gap-2">
                  <span className="font-display text-[clamp(3.25rem,6.5vw,5.5rem)] leading-[0.85] font-extrabold tracking-[-0.04em]">
                    <Ticker value={v} />
                  </span>
                  <span
                    className={`mb-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.9375rem] font-bold [print-color-adjust:exact] ${
                      d > 0 ? "bg-[#8ef0d3] text-navy" : d < 0 ? "bg-[#ffb3a4] text-navy" : "bg-white/15 text-white print:text-navy"
                    }`}
                  >
                    <Icon size={16} strokeWidth={2} aria-hidden />
                    {d > 0 ? `+${d}` : d < 0 ? `−${Math.abs(d)}` : "0"}
                    <span className="sr-only"> since day one</span>
                  </span>
                </span>
                <Bar value={v} color={STAT_INFO[k].color} label={STAT_INFO[k].label} height={14} marker={INITIAL_COMPANY[k]} />
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
