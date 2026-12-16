"use client";

import type { EvidenceDoc, EvidenceFragment } from "@/types/evidence";
import { Check, X, Minus } from "lucide-react";

type Mode =
  | { kind: "read" }
  | { kind: "flag"; flagged: Set<string>; onToggle: (id: string) => void }
  | { kind: "review"; flagged: Set<string>; targets: Set<string> };

/** A NOVA document printed on paper. Fragments can be flagged as evidence or reviewed with expert notes. */
export function DocViewer({ doc, mode }: { doc: EvidenceDoc; mode: Mode }) {
  return (
    <article className="relative rounded-[12px] border border-navy/20 bg-[#fbfaf6] p-5 sm:p-6" aria-labelledby={`doc-${doc.id}`}>
      <header className="mb-3 border-b border-navy/15 pb-3">
        <p className="font-mono text-xs text-[#4a5778]">
          {doc.code} · {doc.kind.toUpperCase()} · {doc.date}
        </p>
        <h3 id={`doc-${doc.id}`} className="font-display text-[1.25rem] leading-tight font-extrabold tracking-[-0.01em]">
          {doc.title}
        </h3>
        <p className="text-sm text-[#4a5778]">{doc.from}</p>
      </header>
      <div className="space-y-2 text-[0.95rem] leading-relaxed">
        {doc.blocks.map((block, bi) => {
          const content = block.parts.map((part, pi) =>
            typeof part === "string" ? (
              <span key={pi}>{part}</span>
            ) : (
              <Fragment key={pi} fragment={part} mode={mode} />
            ),
          );
          switch (block.type) {
            case "heading":
              return <h4 key={bi} className="font-bold">{content}</h4>;
            case "bullet":
              return <p key={bi} className="pl-4 before:-ml-4 before:mr-2 before:content-['–']">{content}</p>;
            case "quote":
              return <blockquote key={bi} className="border-l-4 border-sky pl-3 italic">{content}</blockquote>;
            case "row":
              return <p key={bi} className="flex flex-wrap gap-x-4 border-b border-navy/10 pb-1 font-mono text-sm">{content}</p>;
            case "meta":
              return <p key={bi} className="text-sm text-[#4a5778]">{content}</p>;
            default:
              return <p key={bi}>{content}</p>;
          }
        })}
      </div>
    </article>
  );
}

function Fragment({ fragment, mode }: { fragment: EvidenceFragment; mode: Mode }) {
  if (mode.kind === "read") return <span>{fragment.text}</span>;

  if (mode.kind === "flag") {
    const on = mode.flagged.has(fragment.id);
    return (
      <button
        type="button"
        aria-pressed={on}
        onClick={() => mode.onToggle(fragment.id)}
        className={`inline rounded-[4px] px-0.5 text-left decoration-2 underline-offset-4 transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#f2b640] ${
          on ? "bg-sun underline decoration-navy" : "underline decoration-dotted decoration-navy/40 hover:bg-[#e3eef8]"
        }`}
      >
        {fragment.text}
        <span className="sr-only">{on ? " (flagged as evidence)" : " (not flagged)"}</span>
      </button>
    );
  }

  const flagged = mode.flagged.has(fragment.id);
  const relevant = mode.targets.has(fragment.id);
  const verdict = flagged && relevant ? "hit" : !flagged && relevant ? "missed" : flagged ? "noise" : "ignored";
  const style = {
    hit: "bg-[#d3efe9] border-teal",
    missed: "bg-[#fbe0d9] border-coral",
    noise: "bg-[#fbe0d9] border-coral",
    ignored: "bg-transparent border-transparent",
  }[verdict];
  const label = { hit: "Found", missed: "Missed evidence", noise: "Not evidence", ignored: "Correctly ignored" }[verdict];
  const Icon = verdict === "hit" ? Check : verdict === "ignored" ? Minus : X;
  return (
    <span className={`my-1 block rounded-r-[6px] border-l-4 px-2 py-1 ${style}`}>
      <span>{fragment.text}</span>
      <span className="mt-1 flex items-start gap-1.5 text-sm text-navy">
        <Icon size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
        <span>
          <strong>{label}.</strong> {fragment.note}
        </span>
      </span>
    </span>
  );
}
