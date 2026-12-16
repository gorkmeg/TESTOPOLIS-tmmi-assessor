"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { TEST_QUESTIONS } from "@/data/test";
import { RefChips } from "../missions/RefChips";
import { useGame } from "./GameProvider";
import { Shell, WhenReady } from "./Shell";

/** Arrival check (pre-test) and final check (post-test): the same 10 questions (SENG 440 MR8). */
export function CheckScreen({ mode }: { mode: "pre" | "post" }) {
  return (
    <Shell title={mode === "pre" ? "Arrival check" : "Final check"}>
      <WhenReady>
        <Check_ mode={mode} />
      </WhenReady>
    </Shell>
  );
}

function Check_({ mode }: { mode: "pre" | "post" }) {
  const { state, dispatch } = useGame();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();
  const result = mode === "pre" ? state.preTest : state.postTest;

  if (!state.learnerCode) {
    return <p className="mt-10 text-center">Start the game on the <Link className="underline" href="/">main menu</Link> first.</p>;
  }
  if (mode === "post" && state.missions["m5-quality-board"].status !== "completed" && !result) {
    return <p className="mt-10 text-center">The final check opens after Quality Day (Chapter 5).</p>;
  }

  const answered = Object.keys(answers).length;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-extrabold">{mode === "pre" ? "Arrival check" : "Final check"}</h1>
      <p className="text-muted">
        {mode === "pre"
          ? "Ten quick questions before your first day — answer with your best guess. It is not graded; it shows what you already know, so you can compare at the end."
          : "The same ten questions as on your first day. Compare the result in your learning report."}
      </p>

      {result && (
        <div className="mt-4 border-2 border-navy bg-sun p-4" role="status">
          <p className="text-2xl font-extrabold">
            {result.score} / {result.total} correct
          </p>
          {mode === "post" && state.preTest && <p>Arrival check: {state.preTest.score} / {state.preTest.total}</p>}
          <Link href={mode === "pre" ? "/campus/" : "/reports/"} className="btn-ink mt-3 bg-paper-2">
            {mode === "pre" ? "Go to campus" : "Open learning report"} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      )}

      <ol className="mt-6 space-y-5">
        {TEST_QUESTIONS.map((q, i) => {
          const chosen = result ? result.answers[q.id] : answers[q.id];
          return (
            <li key={q.id} className="border-2 border-navy bg-paper-2 p-4">
              <fieldset>
                <legend className="font-bold">
                  <span className="font-mono text-sm text-muted">{i + 1}. </span>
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
                        className={`flex cursor-pointer items-start gap-2 border-2 px-3 py-2 ${
                          right ? "border-teal bg-[#d3efe9]" : wrongPick ? "border-coral bg-[#fbe0d9]" : chosen === o.id ? "border-navy bg-sun" : "border-navy/30 hover:bg-sky-2"
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          value={o.id}
                          checked={chosen === o.id}
                          disabled={!!result}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                          className="mt-1 accent-[var(--purple)]"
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
                <div className="mt-2 text-sm">
                  <p>{q.why}</p>
                  <RefChips refs={q.refs} />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {!result && (
        <div className="sticky bottom-20 mt-6 flex items-center gap-3 border-2 border-navy bg-paper-2 p-3">
          <span className="text-sm">
            {answered}/{TEST_QUESTIONS.length} answered
          </span>
          {error && <span role="alert" className="text-sm font-bold text-coral-ink">{error}</span>}
          <button
            className="btn-ink ml-auto bg-sun"
            disabled={answered < TEST_QUESTIONS.length}
            onClick={() => setError(dispatch({ type: "SUBMIT_TEST", mode, answers }))}
          >
            Submit <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      )}
      {result && mode === "pre" && <p className="mt-4 text-sm text-muted">Explanations are shown after the final check, so the comparison stays fair.</p>}
    </div>
  );
}
