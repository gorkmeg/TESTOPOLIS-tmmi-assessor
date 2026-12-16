"use client";

import { AlertTriangle, Award, CheckCircle2, FileSearch, Frown, Gamepad2, IdCard, Meh, Smile, Sparkles } from "lucide-react";
import { useGame } from "@/components/game/GameProvider";
import { Portrait } from "@/components/characters/Portrait";
import { ALEX, CHARACTERS } from "@/data/world";
import { MISSION_ORDER } from "@/data/missions";
import { BADGES } from "@/game/rewards";
import { completedCount } from "@/game/progression";
import type { CharacterId } from "@/types/game";
import { CompanyBoard } from "./CompanyBoard";
import { Horizon } from "./Horizon";
import { FOCUS, KICKER, MUTED, PANEL, Reveal, Ticker } from "./ui";

/** How each colleague's situation reflects your earlier decisions (flags). */
const STATUS: Record<CharacterId, { flag: string; good: string; bad: string }[]> = {
  sophia: [
    { flag: "plan_committed", good: "Has a signed test plan she can defend.", bad: "Still unsure what “done” means for the release." },
    { flag: "corrective_action", good: "Explained a delay to clinics with real data.", bad: "" },
  ],
  lucas: [
    { flag: "strategy_shared", good: "Points new people at one shared strategy.", bad: "Still explains testing from scratch in every project." },
    { flag: "config_managed", good: "Test cases are versioned; nothing gets overwritten.", bad: "" },
  ],
  emma: [
    { flag: "team_trained", good: "Booked into the test-design workshop.", bad: "Still learning test design on her own." },
    { flag: "overtime", good: "Exhausted after weeks of unplanned overtime.", bad: "" },
  ],
  david: [
    { flag: "risk_based", good: "His clinic risks now drive the test approach.", bad: "Wonders whether anyone read his clinic notes." },
  ],
};

type Note = { text: string; good: boolean };

/** Same rule as before (flag set → good line, else bad line, empty lines dropped), keeping the tone. */
function notesFor(id: CharacterId, flags: string[]): Note[] {
  return STATUS[id]
    .map((s) => (flags.includes(s.flag) ? { text: s.good, good: true } : { text: s.bad, good: false }))
    .filter((n) => Boolean(n.text));
}

function moodOf(notes: Note[]) {
  const good = notes.filter((n) => n.good).length;
  const bad = notes.length - good;
  if (good > 0 && bad === 0) return { label: "Upbeat", Icon: Smile };
  if (bad > 0 && good === 0) return { label: "Worried", Icon: Frown };
  if (good > 0 && bad > 0) return { label: "Mixed", Icon: Meh };
  return { label: "Settling in", Icon: Meh };
}

const IDS = Object.keys(CHARACTERS) as CharacterId[];

export function TeamScreen() {
  return (
    <>
      <Hero />
      <div className="mx-auto flex max-w-[1320px] flex-col gap-16 px-4 sm:px-6 lg:gap-24">
        <PlayerCard />
        <section aria-labelledby="cast-title" className="flex flex-col gap-10 lg:gap-16">
          <h2 id="cast-title" className="sr-only">
            Your colleagues
          </h2>
          {IDS.map((id, i) => (
            <CastRow key={id} id={id} index={i} />
          ))}
        </section>
        <Reveal>
          <HealthBlock />
        </Reveal>
      </div>
    </>
  );
}

function Hero() {
  return (
    <div className="relative">
      <div className="relative z-10 mx-auto max-w-[1320px] px-4 pt-10 sm:px-6 sm:pt-16">
        <span className={`${KICKER} text-[#33415f]`}>NOVA Technologies · CareLink 3.0 squad</span>
        <h1 className="mt-2 font-display text-[clamp(4.5rem,15vw,12.5rem)] leading-[0.82] font-extrabold tracking-[-0.055em] text-navy">The cast.</h1>
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl text-[1.125rem] leading-relaxed text-[#26365c]">
            <strong className="font-bold text-navy">You play as Alex</strong>, NOVA&apos;s new Process Improvement Manager. Everyone else here is a
            fictional colleague at NOVA. Their situation follows from your decisions. Their job titles are NOVA&apos;s, not TMMi roles.
          </p>
          <nav aria-label="Jump to a character" className="flex flex-wrap gap-2 sm:gap-3">
            {(["alex", ...IDS] as const).map((id) => {
              const name = id === "alex" ? "Alex (you)" : CHARACTERS[id].name;
              const color = id === "alex" ? ALEX.color : CHARACTERS[id].color;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-label={`Jump to ${name}`}
                  className={`group grid size-16 place-items-center rounded-full transition-transform duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0 sm:size-[4.75rem] ${FOCUS}`}
                  style={{ background: color }}
                >
                  <Portrait id={id} size={56} className="sm:hidden" />
                  <Portrait id={id} size={66} className="hidden sm:block" />
                </a>
              );
            })}
          </nav>
        </div>
      </div>
      <Horizon className="pointer-events-none relative mt-2 block h-[150px] w-full sm:h-[210px] print:hidden" />
    </div>
  );
}

function PlayerCard() {
  const { state } = useGame();
  const done = completedCount(state);
  const badgeTotal = Object.keys(BADGES).length;
  return (
    <Reveal as="section" id="alex" aria-labelledby="alex-name" className="relative scroll-mt-28 pt-5">
      {/* "This is you" ribbon: pins the player marker onto the frame */}
      <p className="absolute top-0 left-5 z-10 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 font-display text-[1rem] font-extrabold tracking-[0.06em] text-sun uppercase sm:left-8 print:border print:border-navy print:bg-white print:text-navy">
        <Gamepad2 size={20} strokeWidth={1.75} aria-hidden /> This is you
        <svg aria-hidden viewBox="0 0 16 10" className="absolute -bottom-[9px] left-7 h-2.5 w-4 text-navy print:hidden">
          <path d="M0 0 H16 L8 10 Z" fill="currentColor" />
        </svg>
      </p>
      {/* warm player-one frame around the whole card */}
      <div className="grid gap-2 rounded-[22px] bg-sun p-2 shadow-[0_0_0_6px_rgb(242_182_64/0.35),0_0_44px_6px_rgb(242_182_64/0.45)] [print-color-adjust:exact] md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] print:shadow-none">
        <div className="relative flex min-h-[17rem] items-center justify-center overflow-hidden rounded-[14px] bg-[#f6c55f] px-6 pt-14 pb-8 [print-color-adjust:exact] md:min-h-0">
          <span aria-hidden className="absolute right-4 bottom-0 font-display text-[7rem] leading-[0.8] font-extrabold tracking-[-0.06em] text-[#f9d98f] sm:text-[9rem]">
            P1
          </span>
          <div className="relative rounded-full bg-[#fbe3a8] p-3">
            <Portrait id="alex" size={190} className="sm:hidden" title="Alex, your character" />
            <Portrait id="alex" size={230} className="hidden sm:block" title="Alex, your character" />
          </div>
        </div>

        <div className={`${PANEL} flex flex-col justify-between gap-8 border-0 p-6 sm:p-8`}>
          <div>
            <span className={`${KICKER} text-sun print:text-sun-ink`}>Player one</span>
            <h2 id="alex-name" className="mt-1 font-display text-[clamp(3.25rem,10vw,8rem)] leading-[0.82] font-extrabold tracking-[-0.05em] break-words">
              {state.learnerCode ?? "Alex"}
            </h2>
            <p className="mt-3 text-[1.125rem]">
              playing as <strong>Alex</strong> · {ALEX.role.replace(" (you)", "")}
            </p>
            <p className="mt-4 inline-flex items-stretch overflow-hidden rounded-[10px] border border-sun text-[1rem] print:border-navy/40">
              <span className="flex items-center gap-1.5 bg-sun px-3 py-1.5 font-bold text-navy [print-color-adjust:exact]">
                <IdCard size={18} strokeWidth={1.75} aria-hidden /> Player ID
              </span>
              <span className="px-3 py-1.5 font-display text-[1.15rem] font-extrabold tracking-[0.08em]">{state.learnerCode ?? "—"}</span>
            </p>
          </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-4 print:border-navy/20">
          <Stat label="XP earned" value={state.rewards.xp} icon={<Sparkles size={18} strokeWidth={1.75} className="text-sun" aria-hidden />} />
          <Stat
            label="Chapters"
            value={done}
            of={MISSION_ORDER.length}
            icon={
              <span aria-hidden className="inline-flex gap-1">
                {MISSION_ORDER.map((m, i) => (
                  <span key={m} className={`size-2 rotate-45 border-[1.5px] ${i < done ? "border-sun bg-sun" : "border-white/60 print:border-navy/50"}`} />
                ))}
              </span>
            }
          />
          <Stat label="Badges" value={state.rewards.badges.length} of={badgeTotal} icon={<Award size={18} strokeWidth={1.75} className="text-sun" aria-hidden />} />
          <Stat label="Evidence found" value={state.evidence.length} icon={<FileSearch size={18} strokeWidth={1.75} className="text-sun" aria-hidden />} />
        </dl>
        </div>
      </div>
    </Reveal>
  );
}

function Stat({ label, value, of, icon }: { label: string; value: number; of?: number; icon: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className={`flex items-center gap-2 text-[0.9375rem] font-bold ${MUTED}`}>
        {icon}
        {label}
      </dt>
      <dd className="font-display text-[clamp(2.5rem,4.5vw,3.5rem)] leading-none font-extrabold tracking-[-0.03em]">
        <Ticker value={value} />
        {of !== undefined && <span className={`text-[0.5em] ${MUTED}`}>/{of}</span>}
      </dd>
    </div>
  );
}

function CastRow({ id, index }: { id: CharacterId; index: number }) {
  const { state } = useGame();
  const c = CHARACTERS[id];
  const notes = notesFor(id, state.flags);
  const mood = moodOf(notes);
  const [first, ...rest] = c.name.split(" ");
  const flip = index % 2 === 1;

  return (
    <Reveal
      as="section"
      id={id}
      aria-labelledby={`${id}-name`}
      className={`grid scroll-mt-28 gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] ${flip ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pl-[6%]" : "lg:pr-[6%]"}`}
    >
      {/* colour field with the portrait */}
      <div
        className={`relative flex min-h-[16rem] items-center justify-center overflow-hidden rounded-[14px] [print-color-adjust:exact] sm:min-h-[22rem] ${flip ? "lg:order-2" : ""}`}
        style={{ background: c.color }}
      >
        <span
          aria-hidden
          className="absolute -bottom-6 -left-2 font-display text-[10rem] leading-none font-extrabold tracking-[-0.06em] text-white/15 sm:text-[13rem]"
        >
          0{index + 2}
        </span>
        <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-[0.9375rem] font-bold text-white">
          <mood.Icon size={18} strokeWidth={1.75} aria-hidden /> Mood: {mood.label}
        </span>
        <div className="relative rounded-full bg-white/25 p-3 print:bg-transparent">
          <Portrait id={id} size={200} className="sm:hidden" />
          <Portrait id={id} size={250} className="hidden sm:block" />
        </div>
      </div>

      {/* who they are and what they are saying now */}
      <div className={`${PANEL} flex flex-col gap-6 p-6 sm:p-8 ${flip ? "lg:order-1" : ""}`}>
        <div>
          <span className={`${KICKER} ${MUTED}`}>{c.role}</span>
          <h3 id={`${id}-name`} className="mt-2 font-display leading-[0.85] font-extrabold tracking-[-0.045em]">
            <span className="block text-[clamp(3.5rem,8vw,6.5rem)]">{first}</span>
            <span className="block text-[clamp(1.75rem,3.5vw,2.75rem)] tracking-[-0.03em] print:text-navy!" style={{ color: tint(c.color) }}>
              {rest.join(" ")}
            </span>
          </h3>
          <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-[#e3e9f4] print:text-navy">{c.bio}</p>
        </div>

        <div>
          <span className={`${KICKER} text-sun print:text-sun-ink`}>Right now</span>
          {notes.length === 0 ? (
            <p className={`mt-2 text-[1rem] ${MUTED}`}>Nothing new yet. Their story moves as you play the chapters.</p>
          ) : (
            <ul className="mt-3 flex flex-col items-start gap-3">
              {notes.map((n) => (
                <li
                  key={n.text}
                  className="relative max-w-xl rounded-[16px] rounded-bl-[4px] bg-paper-2 px-4 py-3 text-[1.0625rem] leading-snug text-navy print:border print:border-navy/30"
                >
                  <span className={`mb-0.5 flex items-center gap-1.5 text-[0.9375rem] font-bold ${n.good ? "text-teal-ink" : "text-coral-ink"}`}>
                    {n.good ? <CheckCircle2 size={17} strokeWidth={2} aria-hidden /> : <AlertTriangle size={17} strokeWidth={2} aria-hidden />}
                    {n.good ? "Better, thanks to your call" : "Still unresolved"}
                  </span>
                  “{n.text}”
                  <svg aria-hidden viewBox="0 0 14 12" className="absolute -bottom-[9px] left-0 h-3 w-3.5 text-paper-2 print:hidden">
                    <path d="M0 0 H14 L0 12 Z" fill="currentColor" />
                  </svg>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Reveal>
  );
}

/** A light tint of a character colour that stays readable (≥4.5:1) on the navy panel. */
function tint(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * 0.55);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `rgb(${r} ${g} ${b})`;
}

function HealthBlock() {
  const { state } = useGame();
  return <CompanyBoard company={state.company} headingId="team-health" heading="How NOVA is doing" />;
}
