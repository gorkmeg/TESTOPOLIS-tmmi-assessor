"use client";

import { ArrowRight, Award, BookOpen, Check, CheckCircle2, Info, Lock, Printer, Sparkles, XCircle } from "lucide-react";
import { useGame } from "@/components/game/GameProvider";
import { OUTCOMES, OUTCOME_ORDER, MISCONCEPTIONS } from "@/data/outcomes";
import { PROCESS_AREAS, PA_ORDER } from "@/data/tmmi";
import { MISSIONS, MISSION_ORDER, allInteractiveSteps } from "@/data/missions";
import { BUILDINGS } from "@/data/world";
import { findFragment } from "@/data/evidence";
import { BADGES } from "@/game/rewards";
import { outcomeMastery, testByOutcome } from "@/game/scoring";
import { CompanyBoard } from "./CompanyBoard";
import { Horizon } from "./Horizon";
import { BTN_HAIR_INK, FOCUS, KICKER, MUTED, PANEL, Reveal, SectionHead, Ticker, useSeen } from "./ui";

const PIN_COLORS = ["#2F6FD6", "#7B5CD6", "#E8634A", "#159A8C", "#F2B640"];

export function ReportScreen() {
  return (
    <>
      <Hero />
      <div className="mx-auto flex max-w-[1320px] flex-col gap-24 px-4 sm:px-6 lg:gap-32 print:gap-10">
        <Learning />
        <Company />
        <Rewards />
        <Disclaimer />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero() {
  const { state } = useGame();
  return (
    <div className="relative">
      <div className="relative z-10 mx-auto max-w-[1320px] px-4 pt-10 sm:px-6 sm:pt-16 print:pt-0">
        <span className={`${KICKER} text-[#33415f]`}>
          Quality Day dossier · player <span className="whitespace-nowrap tracking-[0.12em] text-navy">{state.learnerCode ?? "Alex"}</span> · playing as Alex
        </span>
        <div className="mt-2 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="font-display text-[clamp(4rem,13.5vw,11.5rem)] leading-[0.82] font-extrabold tracking-[-0.055em] text-navy print:text-[3.5rem]">
            Season
            <br />
            report.
          </h1>
          <nav aria-label="Report sections" className="relative z-10 hidden w-full max-w-[26rem] lg:block print:hidden">
            <ol className="border-t-2 border-navy">
              {[
                ["01", "Learning achievement", "#sec-learning"],
                ["02", "NOVA company progress", "#sec-company"],
                ["03", "Game rewards", "#sec-rewards"],
              ].map(([n, label, href]) => (
                <li key={href} className="border-b border-navy/30">
                  <a
                    href={href}
                    className={`group flex items-baseline gap-4 py-3 pr-2 text-navy transition-colors duration-300 hover:bg-navy hover:text-white ${FOCUS}`}
                  >
                    <span className="w-12 pl-2 font-display text-[1.6rem] font-extrabold tracking-[-0.03em]">{n}</span>
                    <span className="flex-1 font-display text-[1.3rem] font-bold">{label}</span>
                    <ArrowRight size={20} strokeWidth={1.75} className="self-center transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
        <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl text-[1.125rem] leading-relaxed text-[#26365c]">
            Three separate views: what you learned, how NOVA changed, and game rewards. They are kept apart on purpose.
          </p>
          <div className="flex flex-wrap items-center gap-3 print:hidden">
            <span className="inline-flex items-center gap-2 rounded-full bg-navy px-3.5 py-1.5 text-[0.9375rem] font-bold text-white">
              <Info size={16} strokeWidth={1.75} aria-hidden /> Not a TMMi rating
            </span>
            <button type="button" className={BTN_HAIR_INK} onClick={() => window.print()}>
              <Printer size={18} strokeWidth={1.75} aria-hidden /> Print / save PDF
            </button>
          </div>
        </div>
      </div>
      <Horizon className="pointer-events-none relative mt-2 block h-[140px] w-full sm:h-[200px] print:hidden" />
    </div>
  );
}

/* ------------------------------------------------------------------ 1 · learning */

function pct(n: number | null) {
  return n === null ? "—" : `${Math.round(n * 100)}%`;
}

function Learning() {
  const { state } = useGame();
  const mastery = outcomeMastery(state);
  const pre = testByOutcome(state.preTest);
  const post = testByOutcome(state.postTest);
  const steps = allInteractiveSteps();

  // Goals practised: goals referenced by steps the learner has answered.
  const practised = new Set<string>();
  for (const s of steps) if (state.results[s.id]) for (const r of s.refs) practised.add(`${r.pa}-${r.goal}`);

  return (
    <section aria-labelledby="sec-learning" className="flex flex-col gap-10">
      <Reveal>
        <SectionHead n="01" id="sec-learning" title="Learning achievement" lead="Your checks, your work in the missions, and the TMMi goals you handled." />
      </Reveal>

      <Checks />

      {/* outcome mastery */}
      <Reveal as="div" className={`${PANEL} overflow-hidden`}>
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-6 sm:px-8">
          <h3 className="font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-none font-extrabold tracking-[-0.02em]">By learning outcome</h3>
          <p className={`text-[0.9375rem] ${MUTED}`}>Ring: average score on mission tasks · squares: check questions answered correctly</p>
        </div>
        <ol className="mt-4">
          {OUTCOME_ORDER.map((o) => (
            <li key={o} className="grid gap-4 border-t border-white/15 px-5 py-5 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center sm:px-8 print:border-navy/20">
              <div className="flex items-baseline gap-3 sm:block">
                <span className="font-display text-[2.75rem] leading-none font-extrabold tracking-[-0.04em] text-sun print:text-navy">{o}</span>
                <span className="mt-1 flex flex-wrap gap-1.5 sm:mt-2">
                  <Chip>{OUTCOMES[o].bloom}</Chip>
                  <Chip>{OUTCOMES[o].unit}</Chip>
                </span>
              </div>
              <p className="text-[1rem] leading-relaxed text-[#e3e9f4] print:text-navy">{OUTCOMES[o].text}</p>
              <div className="flex items-center gap-5 sm:gap-6">
                <Ring value={mastery[o]} label={`${o} mission task score`} />
                <div className="flex flex-col gap-2 text-[0.9375rem]">
                  <Pips label="Pre" result={state.preTest ? pre[o] : null} />
                  <Pips label="Post" result={state.postTest ? post[o] : null} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>

      {/* TMMi goals */}
      <Reveal as="div" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-none font-extrabold tracking-[-0.02em] text-navy">TMMi goals you worked with</h3>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.9375rem] text-[#26365c]">
            <span className="inline-flex items-center gap-1.5">
              <span className="grid size-5 place-items-center rounded-full bg-sun text-navy">
                <Check size={13} strokeWidth={2.5} aria-hidden />
              </span>
              practised in a task
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="grid size-5 place-items-center rounded-full border border-dashed border-navy/60">
                <BookOpen size={12} strokeWidth={1.75} aria-hidden />
              </span>
              introduced in a field guide only
            </span>
          </p>
        </div>
        <ul className={`${PANEL} grid overflow-hidden sm:grid-cols-2 lg:grid-cols-3`}>
          {[...PA_ORDER].sort((a, b) => PROCESS_AREAS[a].number.localeCompare(PROCESS_AREAS[b].number)).map((id, i) => {
            const pa = PROCESS_AREAS[id];
            const n = pa.goals.filter((g) => practised.has(`${id}-${g.id}`)).length;
            return (
              <li
                key={id}
                className={`flex flex-col gap-3 border-white/15 p-5 sm:p-6 print:border-navy/20 ${i > 0 ? "border-t" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${
                  i % 2 === 1 ? "sm:border-l" : ""
                } ${i === 2 ? "lg:border-t-0" : ""} ${i % 3 !== 0 ? "lg:border-l" : "lg:border-l-0"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-display text-[3rem] leading-[0.85] font-extrabold tracking-[-0.04em]">{pa.number}</span>
                  <span className={`text-right text-[0.9375rem] font-bold ${MUTED}`}>
                    {pa.unit} · {n}/{pa.goals.length} practised
                  </span>
                </div>
                <p className="font-display text-[1.25rem] leading-tight font-bold">{pa.name}</p>
                <ul className="flex flex-col gap-2">
                  {pa.goals.map((g) => {
                    const done = practised.has(`${id}-${g.id}`);
                    return (
                      <li
                        key={g.id}
                        className={`flex items-start gap-2 rounded-[10px] px-3 py-2 text-[0.9375rem] leading-snug [print-color-adjust:exact] ${
                          done ? "bg-sun font-bold text-navy" : "border border-dashed border-white/45 text-[#e3e9f4] print:border-navy/40 print:text-navy"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 size={17} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
                        ) : (
                          <BookOpen size={17} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden />
                        )}
                        <span>
                          <span className="sr-only">{done ? "Practised: " : "Introduced: "}</span>
                          {g.id} {g.title} <span className="font-normal opacity-80">p.{g.page}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </Reveal>

      {/* misconceptions */}
      {state.misconceptions.length > 0 && (
        <Reveal as="div" className="flex flex-col gap-4">
          <h3 className="font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-none font-extrabold tracking-[-0.02em] text-navy">
            Misconceptions you met — and the correction
          </h3>
          <ul className="grid gap-4 md:grid-cols-2">
            {state.misconceptions.map((id, i) => (
              <li key={id} className={`overflow-hidden rounded-[14px] bg-paper-2 text-navy print:border print:border-navy/30 ${i % 2 === 1 ? "md:mt-10" : ""}`}>
                <div className="bg-[#fbd3c9] px-5 py-5 sm:px-6 [print-color-adjust:exact]">
                  <span className="flex items-center gap-1.5 text-[0.9375rem] font-bold text-coral-ink">
                    <XCircle size={17} strokeWidth={2} aria-hidden /> The trap · {id}
                  </span>
                  <p className="mt-2 font-display text-[1.45rem] leading-tight font-bold tracking-[-0.01em]">“{MISCONCEPTIONS[id]?.belief}”</p>
                </div>
                <div className="px-5 py-5 sm:px-6">
                  <span className="flex items-center gap-1.5 text-[0.9375rem] font-bold text-teal-ink">
                    <CheckCircle2 size={17} strokeWidth={2} aria-hidden /> The correction
                  </span>
                  <p className="mt-2 text-[1rem] leading-relaxed">{MISCONCEPTIONS[id]?.correction}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      {/* evidence pinboard */}
      <Reveal as="div" className="flex flex-col gap-4">
        <h3 className="font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-none font-extrabold tracking-[-0.02em] text-navy">
          Evidence you collected <span className="text-[#55607a]">({state.evidence.length})</span>
        </h3>
        {state.evidence.length === 0 ? (
          <p className="text-[1rem] text-[#26365c]">Nothing pinned yet. Flag evidence in a mission and it lands here.</p>
        ) : (
          <div className="rounded-[14px] bg-[#e6d8b8] p-4 sm:p-6 [print-color-adjust:exact] print:bg-white print:p-0">
            <ul
              tabIndex={0}
              aria-label="Evidence notes (scroll sideways on small screens)"
              className={`-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pt-3 pb-2 sm:mx-0 sm:block sm:columns-2 sm:overflow-visible sm:px-0 sm:pt-2 lg:columns-3 print:block print:columns-2 ${FOCUS}`}
            >
              {state.evidence.map((id, i) => {
                const f = findFragment(id);
                if (!f) return null;
                const num = parseInt(f.doc.code.replace(/\D/g, ""), 10) || 0;
                return (
                  <li
                    key={id}
                    className="relative w-[78%] shrink-0 snap-start break-inside-avoid rounded-[6px] bg-paper-2 px-4 pt-5 pb-4 text-navy sm:mb-4 sm:w-auto print:mb-4 print:w-auto print:border print:border-navy/30"
                    style={{ transform: `rotate(${[-1.2, 0.8, -0.4, 1.1][i % 4]}deg)` }}
                  >
                    <span
                      aria-hidden
                      className="absolute -top-2 left-1/2 size-4 -translate-x-1/2 rounded-full ring-2 ring-navy [print-color-adjust:exact]"
                      style={{ background: PIN_COLORS[num % PIN_COLORS.length] }}
                    />
                    <span className="flex items-baseline gap-2">
                      <span className="rounded-md bg-navy px-2 py-0.5 text-[0.9375rem] font-bold text-white [print-color-adjust:exact]">{f.doc.code}</span>
                      <span className="text-[0.9375rem] font-bold text-[#55607a]">{f.doc.title}</span>
                    </span>
                    <p className="mt-2 text-[1rem] leading-snug">{f.fragment.text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Reveal>
    </section>
  );
}

function Checks() {
  const { state } = useGame();
  const pre = state.preTest;
  const post = state.postTest;
  const gain = pre && post ? post.score - pre.score : null;
  return (
    <Reveal as="div" className="grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_minmax(0,0.8fr)]">
      <div className={`${PANEL} flex flex-col justify-between gap-6 p-6 sm:p-8`}>
        <span className={`${KICKER} ${MUTED}`}>Arrival check</span>
        <p className="font-display leading-[0.8] font-extrabold tracking-[-0.05em]">
          {pre ? (
            <>
              <span className="text-[clamp(5rem,11vw,9rem)]">
                <Ticker value={pre.score} />
              </span>
              <span className={`text-[clamp(1.75rem,3vw,2.5rem)] ${MUTED}`}>/{pre.total}</span>
            </>
          ) : (
            <span className="text-[2rem]">not taken</span>
          )}
        </p>
      </div>
      <div aria-hidden className="hidden place-items-center px-1 text-navy md:grid">
        <ArrowRight size={44} strokeWidth={1.75} />
      </div>
      <div className="flex flex-col justify-between gap-6 rounded-[14px] bg-sun p-6 text-navy sm:p-8 [print-color-adjust:exact] print:border print:border-navy/30">
        <span className={`${KICKER}`}>Final check</span>
        <p className="font-display leading-[0.8] font-extrabold tracking-[-0.05em]">
          {post ? (
            <>
              <span className="text-[clamp(5rem,11vw,9rem)]">
                <Ticker value={post.score} from={pre?.score ?? 0} duration={1600} />
              </span>
              <span className="text-[clamp(1.75rem,3vw,2.5rem)] text-[#6b4a00]">/{post.total}</span>
            </>
          ) : (
            <span className="text-[2rem]">not taken</span>
          )}
        </p>
      </div>
      <div className="flex flex-col justify-between gap-6 rounded-[14px] bg-[#8ef0d3] p-6 text-navy sm:p-8 [print-color-adjust:exact] print:border print:border-navy/30">
        <span className={KICKER}>Gain</span>
        <p className="font-display text-[clamp(4rem,8vw,6.5rem)] leading-[0.8] font-extrabold tracking-[-0.05em]">
          {gain === null ? "—" : `${gain >= 0 ? "+" : "−"}${Math.abs(gain)}`}
        </p>
        {gain === null && <p className="text-[0.9375rem]">Take both checks to see your gain.</p>}
      </div>
    </Reveal>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-white/40 px-2 py-0.5 text-[0.9375rem] leading-tight font-bold capitalize print:border-navy/40">{children}</span>
  );
}

/** A progress ring with the percentage in the middle. */
function Ring({ value, label }: { value: number | null; label: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const r = 30;
  const c = 2 * Math.PI * r;
  const v = value ?? 0;
  return (
    <div ref={ref} className="relative grid size-[84px] shrink-0 place-items-center" role="img" aria-label={`${label}: ${value === null ? "no tasks answered yet" : pct(value)}`}>
      <svg viewBox="0 0 76 76" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle cx={38} cy={38} r={r} fill="none" strokeWidth={8} className="stroke-white/15 print:stroke-navy/15" />
        {value !== null && (
          <circle
            cx={38}
            cy={38}
            r={r}
            fill="none"
            stroke="#f2b640"
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={seen ? c * (1 - v) : c}
            className="transition-[stroke-dashoffset] duration-[1400ms] ease-[cubic-bezier(.165,.84,.44,1)] motion-reduce:transition-none print:[stroke-dashoffset:var(--o)]!"
            style={{ ["--o" as string]: c * (1 - v) }}
          />
        )}
      </svg>
      <span aria-hidden className="font-display text-[1.15rem] font-extrabold tabular-nums">
        {pct(value)}
      </span>
    </div>
  );
}

function Pips({ label, result }: { label: string; result: { correct: number; total: number } | null }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`w-9 font-bold ${MUTED}`}>{label}</span>
      {result ? (
        <>
          <span aria-hidden className="inline-flex gap-1">
            {Array.from({ length: result.total }, (_, i) => (
              <span
                key={i}
                className={`size-3.5 rounded-[3px] [print-color-adjust:exact] ${i < result.correct ? "bg-sun" : "border border-white/50 print:border-navy/50"}`}
              />
            ))}
          </span>
          <span className="font-bold tabular-nums">
            {result.correct}/{result.total}
          </span>
        </>
      ) : (
        <span className="font-bold">—</span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ 2 · company */

function Company() {
  const { state } = useGame();
  const groups = MISSION_ORDER.map((m) => ({ m, items: state.log.filter((l) => l.missionId === m) })).filter((g) => g.items.length > 0);
  return (
    <section aria-labelledby="sec-company" className="flex flex-col gap-10">
      <Reveal>
        <SectionHead n="02" id="sec-company" title="NOVA company progress" lead="How the fictional company changed because of your decisions." />
      </Reveal>
      <Reveal>
        <CompanyBoard company={state.company} headingId="report-health" />
      </Reveal>
      <Reveal as="div" className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <h3 className="font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-none font-extrabold tracking-[-0.02em] text-navy">Decision log</h3>
          <p className="mt-2 max-w-sm text-[1rem] text-[#26365c]">Every call you committed, in order, grouped by the building where you made it.</p>
        </div>
        {groups.length === 0 ? (
          <p className="text-[1rem] text-[#26365c]">No decisions yet.</p>
        ) : (
          <ol className="relative flex flex-col gap-8 border-l-2 border-navy/25 pl-8 sm:pl-10">
            {groups.map(({ m, items }) => {
              const mission = MISSIONS[m];
              const b = BUILDINGS[mission.building];
              return (
                <li key={m}>
                  <span
                    aria-hidden
                    className="absolute -left-[19px] grid size-9 place-items-center rounded-full font-display text-[1.1rem] font-extrabold text-navy ring-4 ring-[#d3e2ee] [print-color-adjust:exact] print:ring-white"
                    style={{ background: b.accent === "#2F6FD6" ? "#9fc0f2" : b.accent === "#7B5CD6" ? "#c9b9f3" : b.accent }}
                  >
                    {mission.chapter}
                  </span>
                  <p className="text-[0.9375rem] font-bold tracking-[0.06em] text-[#33415f] uppercase">
                    Chapter {mission.chapter} · {b.name}
                  </p>
                  <p className="font-display text-[1.35rem] leading-tight font-bold text-navy">{mission.title}</p>
                  <ol className="mt-3 flex flex-col gap-2">
                    {items.map((l, i) => (
                      <li key={`${l.stepId}-${i}`} className="rounded-[10px] bg-paper-2 px-4 py-2.5 text-[1rem] leading-snug text-navy print:border print:border-navy/20">
                        {l.text}
                      </li>
                    ))}
                  </ol>
                </li>
              );
            })}
          </ol>
        )}
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ 3 · rewards */

function Rewards() {
  const { state } = useGame();
  const all = Object.values(BADGES);
  const earned = all.filter((b) => state.rewards.badges.includes(b.id)).length;
  return (
    <section aria-labelledby="sec-rewards" className="flex flex-col gap-10">
      <Reveal>
        <SectionHead n="03" id="sec-rewards" title="Game rewards" lead="Points and badges for playing. Fun, but not evidence of learning." />
      </Reveal>
      <Reveal as="div" className={`${PANEL} grid overflow-hidden lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]`}>
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 p-6 sm:p-8 lg:border-r lg:border-b-0 print:border-navy/20">
          <span className={`${KICKER} text-sun print:text-sun-ink`}>Experience</span>
          <p className="font-display leading-[0.8] font-extrabold tracking-[-0.05em]">
            <span className="block text-[clamp(4.5rem,10vw,8rem)]">
              <Ticker value={state.rewards.xp} duration={1600} />
            </span>
            <span className="mt-2 flex items-center gap-2 text-[2rem] text-sun print:text-sun-ink">
              <Sparkles size={28} strokeWidth={1.75} aria-hidden /> XP
            </span>
          </p>
          <p className={`text-[1rem] ${MUTED}`}>
            {earned} of {all.length} badges earned
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 p-6 sm:grid-cols-3 sm:p-8">
          {all.map((b) => {
            const has = state.rewards.badges.includes(b.id);
            return (
              <li key={b.id} className="flex flex-col items-center gap-2 text-center">
                <Medallion earned={has} />
                <p className={`font-display text-[1.1rem] leading-tight font-bold ${has ? "" : "text-[#c9d4e8] print:text-[#55607a]"}`}>{b.name}</p>
                <p className={`text-[0.9375rem] leading-snug ${MUTED}`}>
                  {has ? b.description : `Not yet · ${b.description}`}
                </p>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}

function Medallion({ earned }: { earned: boolean }) {
  if (!earned)
    return (
      <span className="grid size-20 place-items-center rounded-full border-2 border-dashed border-white/45 text-[#c9d4e8] print:border-navy/40 print:text-[#55607a]">
        <Lock size={26} strokeWidth={1.75} aria-hidden />
      </span>
    );
  return (
    <span className="relative grid size-20 place-items-center [print-color-adjust:exact]">
      <svg viewBox="0 0 80 80" className="absolute inset-0 size-full" aria-hidden>
        <polygon points="26,52 18,78 30,72 36,80 40,56" fill="#e8634a" />
        <polygon points="54,52 62,78 50,72 44,80 40,56" fill="#b23e27" />
        <polygon
          points={Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const rr = i % 2 ? 31 : 35;
            return `${(40 + rr * Math.cos(a)).toFixed(1)},${(38 + rr * Math.sin(a)).toFixed(1)}`;
          }).join(" ")}
          fill="#f2b640"
          stroke="#14213d"
          strokeWidth={1.5}
        />
        <circle cx={40} cy={38} r={22} fill="#f6c55f" stroke="#14213d" strokeWidth={1.5} />
      </svg>
      <Award size={26} strokeWidth={1.75} className="relative -mt-1 text-navy" aria-hidden />
    </span>
  );
}

/* ------------------------------------------------------------------ disclaimer */

function Disclaimer() {
  return (
    <Reveal as="div" className="flex items-start gap-3 border-t-2 border-navy/20 pt-6">
      <Info size={22} strokeWidth={1.75} className="mt-0.5 shrink-0 text-navy" aria-hidden />
      <p className="max-w-3xl text-[1rem] leading-relaxed text-[#26365c]">
        None of these numbers is a TMMi maturity rating. A rating requires a formal assessment that complies with TAMAR (TAMAR R1.3, p.6).
      </p>
    </Reveal>
  );
}
