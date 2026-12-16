"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Check, X, FileText, GripVertical, Flag } from "lucide-react";
import type { StepAnswer, StepResult } from "@/types/game";
import type { BriefingStep, DecisionStep, DialogueStep, EvidenceStep, SortStep, Speaker } from "@/types/mission";
import { EVIDENCE } from "@/data/evidence";
import { PROCESS_AREAS } from "@/data/tmmi";
import { ALEX, CHARACTERS } from "@/data/world";
import { Portrait } from "../characters/Portrait";
import { useGame } from "../game/GameProvider";
import { DocViewer } from "./DocViewer";
import { Feedback } from "./Feedback";
import { misconceptionsRevealed } from "@/game/scoring";

type Answer = (a: StepAnswer) => string | undefined;

function speakerInfo(s: Speaker, player: string | null) {
  if (s === "alex") return { name: `${player ?? "Alex"} (you)`, role: "playing as Alex · Process Improvement Manager", color: ALEX.color };
  if (s === "narrator") return { name: "", role: "", color: "#14213D" };
  return { name: CHARACTERS[s].name, role: CHARACTERS[s].role, color: CHARACTERS[s].color };
}

function ErrorLine({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p role="alert" className="mt-2 font-bold text-coral-ink">
      {error}
    </p>
  );
}

/* ───────────── Dialogue ───────────── */
export function DialogueView({ step, flags }: { step: DialogueStep; flags: string[] }) {
  const { reduceMotion, state } = useGame();
  const lines = step.lines.filter((l) => (!l.ifFlag || flags.includes(l.ifFlag)) && (!l.ifNotFlag || !flags.includes(l.ifNotFlag)));
  return (
    <ol className="space-y-3">
      {lines.map((line, i) => {
        const info = speakerInfo(line.speaker, state.learnerCode);
        if (line.speaker === "narrator") {
          return (
            <motion.li
              key={i}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduceMotion ? 0 : i * 0.15 }}
              className="border-y border-dashed border-navy/40 py-2 text-center italic text-muted"
            >
              {line.text}
            </motion.li>
          );
        }
        const mine = line.speaker === "alex";
        return (
          <motion.li
            key={i}
            initial={reduceMotion ? false : { opacity: 0, x: mine ? 16 : -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: reduceMotion ? 0 : i * 0.15 }}
            className={`flex items-end gap-3 ${mine ? "flex-row-reverse" : ""}`}
          >
            <div className="shrink-0"><Portrait id={line.speaker === "alex" ? "alex" : line.speaker} size={56} /></div>
            <div className="max-w-[38rem] border-2 border-navy bg-paper-2 px-4 py-2" style={{ boxShadow: `3px 3px 0 0 ${info.color}` }}>
              <p className="text-xs font-bold" style={{ color: "var(--navy)" }}>
                {info.name} <span className="font-normal text-muted">· {info.role}</span>
              </p>
              <p>{line.text}</p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

/* ───────────── Briefing ───────────── */
export function BriefingView({ step }: { step: BriefingStep }) {
  return (
    <div>
      <p className="mb-4 max-w-3xl">{step.note}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {step.processAreas.map((id) => {
          const pa = PROCESS_AREAS[id];
          return (
            <section key={id} className="border-2 border-navy bg-paper-2 p-4">
              <p className="font-mono text-xs text-muted">
                Process area {pa.number} · scope unit {pa.unit} · TMMi v2.0 p.{pa.pages[0]}–{pa.pages[1]}
              </p>
              <h3 className="text-lg font-bold">{pa.name}</h3>
              <p className="mt-1 text-sm">{pa.purpose}</p>
              <ul className="mt-3 space-y-2">
                {pa.goals.map((g) => (
                  <li key={g.id} className="border-l-4 border-sky pl-2 text-sm">
                    <strong>
                      {g.id} {g.title}
                    </strong>{" "}
                    <span className="font-mono text-xs text-muted">p.{g.page}</span>
                    <br />
                    {g.summary}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────── Evidence review ───────────── */
export function EvidenceView({ step, result, onAnswer }: { step: EvidenceStep; result?: StepResult; onAnswer: Answer }) {
  const [active, setActive] = useState(step.documents[0]);
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string>();
  const done = !!result;
  const doneFlags = useMemo(() => new Set(result?.answer.kind === "evidence" ? result.answer.flagged : []), [result]);
  const targets = useMemo(() => new Set(step.targets), [step.targets]);
  const toggle = (id: string) =>
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const doc = EVIDENCE[active];

  return (
    <div>
      <p className="mb-3 max-w-3xl">{step.prompt}</p>
      <div className="grid gap-4 lg:grid-cols-[14rem_1fr]">
        <div role="tablist" aria-label="Documents" className="flex gap-2 overflow-x-auto lg:flex-col">
          {step.documents.map((id) => {
            const d = EVIDENCE[id];
            const count = (done ? [...doneFlags] : [...flagged]).filter((f) => f.startsWith(id + "-")).length;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active === id}
                onClick={() => setActive(id)}
                className={`flex min-w-44 items-start gap-2 border-2 border-navy p-2 text-left text-sm ${active === id ? "bg-sky" : "bg-paper-2 hover:bg-sky-2"}`}
              >
                <FileText size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden />
                <span>
                  <span className="font-mono text-xs">{d.code}</span> {d.title}
                  {count > 0 && <span className="ml-1 inline-flex items-center gap-0.5 font-bold"><Flag size={12} aria-hidden />{count}</span>}
                </span>
              </button>
            );
          })}
        </div>
        <div role="tabpanel">
          {done ? (
            <DocViewer doc={doc} mode={{ kind: "review", flagged: doneFlags, targets }} />
          ) : (
            <DocViewer doc={doc} mode={{ kind: "flag", flagged, onToggle: toggle }} />
          )}
        </div>
      </div>
      {!done && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted">
            Click a sentence to flag it. Flagged: <strong>{flagged.size}</strong>. Read every document before you submit.
          </p>
          <button
            className="btn-ink ml-auto bg-teal text-white"
            onClick={() => setError(onAnswer({ kind: "evidence", flagged: [...flagged] }))}
          >
            <Check size={18} aria-hidden /> Submit evidence
          </button>
        </div>
      )}
      <ErrorLine error={error} />
      {done && <Feedback step={step} score={result.score} revealed={[]} />}
      {done && <p className="mt-2 text-sm text-muted">Tip: switch documents to see the notes on each sentence.</p>}
    </div>
  );
}

/* ───────────── Sort (drag and drop, keyboard pick-and-place) ───────────── */
export function SortView({ step, result, onAnswer }: { step: SortStep; result?: StepResult; onAnswer: Answer }) {
  const { reduceMotion } = useGame();
  const [placement, setPlacement] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const done = !!result;
  const final = result?.answer.kind === "sort" ? result.answer.placement : placement;
  const unplaced = step.items.filter((i) => !final[i.id]);

  const place = (itemId: string, bucketId: string | null) => {
    setPlacement((p) => {
      const next = { ...p };
      if (bucketId) next[itemId] = bucketId;
      else delete next[itemId];
      return next;
    });
    setPicked(null);
  };

  const Card = ({ id }: { id: string }) => {
    const item = step.items.find((i) => i.id === id)!;
    const ok = done ? final[id] === item.correct : null;
    const correctBucket = step.buckets.find((b) => b.id === item.correct)?.label;
    return (
      <motion.li layout={!reduceMotion}>
        <button
          type="button"
          draggable={!done}
          disabled={done}
          onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
          onClick={() => !done && setPicked(picked === id ? null : id)}
          aria-pressed={picked === id}
          className={`flex w-full items-start gap-2 border-2 border-navy p-2 text-left text-sm ${
            picked === id ? "bg-sun" : done ? (ok ? "bg-[#d3efe9]" : "bg-[#fbe0d9]") : "bg-paper-2 hover:bg-sky-2"
          } ${done ? "cursor-default" : "cursor-grab"}`}
        >
          {done ? (
            ok ? <Check size={16} className="mt-0.5 shrink-0" aria-label="Correct" /> : <X size={16} className="mt-0.5 shrink-0" aria-label="Incorrect" />
          ) : (
            <GripVertical size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden />
          )}
          <span>
            <span className="font-bold">{item.label}</span>
            {item.detail && <span className="block text-xs text-muted">{item.detail}</span>}
            {done && (
              <span className="mt-1 block text-xs">
                {!ok && <strong>Belongs in: {correctBucket}. </strong>}
                {item.why}
              </span>
            )}
          </span>
        </button>
      </motion.li>
    );
  };

  return (
    <div>
      <p className="mb-1 max-w-3xl">{step.prompt}</p>
      {!done && (
        <p className="mb-3 text-sm text-muted">Drag a card onto a column — or select a card, then select a column. Select a placed card to move it again.</p>
      )}
      {!done && (
        <ul
          aria-label="Cards to place"
          className="mb-4 grid min-h-14 gap-2 border-2 border-dashed border-navy/40 p-2 sm:grid-cols-2 lg:grid-cols-3"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => place(e.dataTransfer.getData("text/plain"), null)}
        >
          {unplaced.map((i) => (
            <Card key={i.id} id={i.id} />
          ))}
          {unplaced.length === 0 && <li className="text-sm text-muted">All cards placed.</li>}
        </ul>
      )}
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${step.buckets.length > 4 ? 11 : 13}rem, 1fr))` }}>
        {step.buckets.map((b) => {
          const items = step.items.filter((i) => final[i.id] === b.id);
          return (
            <section
              key={b.id}
              aria-label={b.label}
              onDragOver={(e) => !done && e.preventDefault()}
              onDrop={(e) => !done && place(e.dataTransfer.getData("text/plain"), b.id)}
              className="flex flex-col border-2 border-navy bg-sky-2"
            >
              <button
                type="button"
                disabled={done || !picked}
                onClick={() => picked && place(picked, b.id)}
                className="border-b-2 border-navy bg-paper-2 p-2 text-left enabled:hover:bg-sun disabled:cursor-default"
              >
                <span className="block font-bold">{b.label}</span>
                {b.hint && <span className="block text-xs text-muted">{b.hint}</span>}
                {picked && !done && <span className="block text-xs font-bold text-purple-ink">Place here</span>}
              </button>
              <ul className="flex min-h-20 flex-col gap-2 p-2">
                {items.map((i) => (
                  <Card key={i.id} id={i.id} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {!done && (
        <div className="mt-4 flex items-center gap-3">
          <p className="text-sm text-muted">
            {step.items.length - unplaced.length}/{step.items.length} placed
          </p>
          <button
            className="btn-ink ml-auto bg-teal text-white"
            disabled={unplaced.length > 0}
            onClick={() => setError(onAnswer({ kind: "sort", placement }))}
          >
            <Check size={18} aria-hidden /> Check my sorting
          </button>
        </div>
      )}
      <ErrorLine error={error} />
      {done && <Feedback step={step} score={result.score} revealed={misconceptionsRevealed(step, result.answer, result.score)} />}
    </div>
  );
}

/* ───────────── Decision ───────────── */
export function DecisionView({ step, result, onAnswer }: { step: DecisionStep; result?: StepResult; onAnswer: Answer }) {
  const [choice, setChoice] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [openDoc, setOpenDoc] = useState<string | null>(null);
  const done = !!result;
  const chosen = result?.answer.kind === "decision" ? result.answer.optionId : choice;
  const speaker = step.speaker && step.speaker !== "narrator" ? step.speaker : null;

  return (
    <div>
      <div className="flex items-start gap-3">
        {speaker && <div className="shrink-0"><Portrait id={speaker} size={64} /></div>}
        <p className="max-w-3xl border-2 border-navy bg-paper-2 px-4 py-3 text-lg">{step.prompt}</p>
      </div>
      {step.documents && step.documents.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {step.documents.map((id) => (
            <button
              key={id}
              type="button"
              aria-expanded={openDoc === id}
              onClick={() => setOpenDoc(openDoc === id ? null : id)}
              className="flex items-center gap-1 border-2 border-navy bg-paper-2 px-2 py-1 text-sm hover:bg-sky-2"
            >
              <FileText size={14} aria-hidden /> {EVIDENCE[id].code} {EVIDENCE[id].title}
            </button>
          ))}
        </div>
      )}
      {openDoc && (
        <div className="mt-3">
          <DocViewer doc={EVIDENCE[openDoc]} mode={{ kind: "read" }} />
        </div>
      )}
      <fieldset className="mt-4">
        <legend className="sr-only">{step.title}</legend>
        <div className="grid gap-3">
          {step.options.map((o, i) => {
            const isChosen = chosen === o.id;
            const tone = !done
              ? isChosen
                ? "bg-sun"
                : "bg-paper-2 hover:bg-sky-2"
              : o.correctness === "best"
                ? "bg-[#d3efe9]"
                : isChosen
                  ? "bg-[#fbe0d9]"
                  : "bg-paper-2 opacity-80";
            return (
              <label key={o.id} className={`flex cursor-pointer items-start gap-3 border-2 border-navy p-3 ${tone} ${done ? "cursor-default" : ""}`}>
                <input
                  type="radio"
                  name={step.id}
                  value={o.id}
                  disabled={done}
                  checked={isChosen}
                  onChange={() => setChoice(o.id)}
                  className="mt-1 size-4 accent-[var(--purple)]"
                />
                <span>
                  <span className="mr-1 font-mono text-xs">{String.fromCharCode(65 + i)}</span> {o.label}
                  {done && (isChosen || o.correctness === "best") && (
                    <span className="mt-1 block text-sm">
                      <strong>{o.correctness === "best" ? "Best call. " : o.correctness === "partial" ? "Partly right. " : "Not this. "}</strong>
                      {o.feedback}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {!done && (
        <div className="mt-4 flex">
          <button
            className="btn-ink ml-auto bg-purple text-white"
            disabled={!choice}
            onClick={() => choice && setError(onAnswer({ kind: "decision", optionId: choice }))}
          >
            <Check size={18} aria-hidden /> Commit decision
          </button>
        </div>
      )}
      {!done && <p className="mt-2 text-right text-xs text-muted">Decisions are final and change what happens later at NOVA.</p>}
      <ErrorLine error={error} />
      {done && <Feedback step={step} score={result.score} revealed={misconceptionsRevealed(step, result.answer, result.score)} />}
    </div>
  );
}
