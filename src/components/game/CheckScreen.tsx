"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { TEST_QUESTIONS } from "@/data/test";
import { RefChips } from "../missions/RefChips";
import { useGame } from "./GameProvider";
import { ScreenFrame } from "../screens/ScreenFrame";
import { KICKER } from "../screens/ui";
import { CARD, PRIMARY, SOLID_INK, SUB } from "../missions/skin";

/** Arrival check (pre-test) and final check (post-test): the same 10 questions (SENG 440 MR8). */
export function CheckScreen({ mode }: { mode: "pre" | "post" }) {
  return (
    <ScreenFrame title={mode === "pre" ? "Arrival check" : "Final check"}>
      <Check_ mode={mode} />
    </ScreenFrame>
  );
}

function Check_({ mode }: { mode: "pre" | "post" }) {
  const { state, dispatch } = useGame();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();
  const result = mode === "pre" ? state.preTest : state.postTest;

  if (!state.learnerCode) {
    return <p className={`${CARD} mx-auto mt-14 max-w-lg p-6 text-center`}>Start the game on the <Link className="font-bold underline underline-offset-4" href="/">main menu</Link> first.</p>;
  }
  if (mode === "post" && state.missions["m5-quality-board"].status !== "completed" && !result) {
    return <p className={`${CARD} mx-auto mt-14 max-w-lg p-6 text-center`}>The final check opens after Quality Day (Chapter 5).</p>;
  }

  const answered = Object.keys(answers).length;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-16">
      <span className={`${KICKER} text-[#33415f]`}>{mode === "pre" ? "Before Chapter 1 · ten questions" : "After Quality Day · ten questions"}</span>
      <h1 className="mt-2 font-display text-[clamp(3rem,9vw,6.5rem)] leading-[0.85] font-extrabold tracking-[-0.05em] text-navy">{mode === "pre" ? "Arrival check." : "Final check."}</h1>
      <p className="mt-5 max-w-xl text-[1.125rem] leading-relaxed text-[#26365c]">
        {mode === "pre"
          ? "Ten quick questions before your first day — answer with your best guess. It is not graded; it shows what you already know, so you can compare at the end."
          : "The same ten questions as on your first day. Compare the result in your learning report."}
      </p>

      {result && (
        <div className="mt-6 rounded-[14px] bg-sun p-6 text-navy" role="status">
          <p className="font-display text-[2.25rem] leading-none font-extrabold tracking-[-0.03em]">
            {result.score} / {result.total} correct
          </p>
          {mode === "post" && state.preTest && <p>Arrival check: {state.preTest.score} / {state.preTest.total}</p>}
          <Link href={mode === "pre" ? "/campus/" : "/reports/"} className={`${SOLID_INK} mt-4`}>
            {mode === "pre" ? "Go to campus" : "Open learning report"} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      )}

      <ol className="mt-6 space-y-5">
        {TEST_QUESTIONS.map((q, i) => {
          const chosen = result ? result.answers[q.id] : answers[q.id];
          return (
            <li key={q.id} className={`${CARD} p-5`}>
              <fieldset>
                <legend className="font-display text-[1.125rem] font-extrabold">
                  <span className="font-mono text-sm text-[#4a5778]">{i + 1}. </span>
                  {q.stem}
                </legend>
                <div className="mt-3 grid gap-2">
                  {q.options.map((o) => {
                    const reveal = !!result && mode === "post";
                    const right = reveal && o.id === q.answer;
                    const wrongPick = reveal && chosen === o.id && o.id !== q.answer;
                    return (
                      <label
                        key={o.id}
                        className={`flex cursor-pointer items-start gap-2 rounded-[10px] border px-3 py-2.5 transition-colors duration-200 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#f2b640] ${
                          right ? "border-teal bg-[#d3efe9]" : wrongPick ? "border-coral bg-[#fbe0d9]" : chosen === o.id ? "border-navy bg-sun" : "border-navy/20 hover:border-navy/60 hover:bg-[#eef4fb]"
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          value={o.id}
                          checked={chosen === o.id}
                          disabled={!!result}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                          className="mt-1 accent-[#14213d]"
                        />
                        <span>{o.text}</span>
                        {right && <Check size={18} className="ml-auto shrink-0" aria-label="Correct answer" />}
                        {wrongPick && <X size={18} className="ml-auto shrink-0" aria-label="Your answer, incorrect" />}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {result && mode === "post" && (
                <div className={`mt-3 text-sm ${SUB}`}>
                  <p>{q.why}</p>
                  <RefChips refs={q.refs} />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {!result && (
        <div className="sticky bottom-28 z-30 mt-6 flex items-center gap-3 rounded-[14px] border border-white/20 bg-[rgb(20_33_61/0.95)] p-3 pl-5 text-white sm:bottom-32">
          <span className="text-[0.9375rem] font-bold">
            {answered}/{TEST_QUESTIONS.length} answered
          </span>
          {error && <span role="alert" className="text-sm font-bold text-[#ffb4a3]">{error}</span>}
          <button
            className={`${PRIMARY} ml-auto`}
            disabled={answered < TEST_QUESTIONS.length}
            onClick={() => setError(dispatch({ type: "SUBMIT_TEST", mode, answers }))}
          >
            Submit <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      )}
      {result && mode === "pre" && <p className="mt-4 text-sm text-[#33415f]">Explanations are shown after the final check, so the comparison stays fair.</p>}
    </div>
  );
}
