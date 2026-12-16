import { BookOpen } from "lucide-react";
import type { TmmiRef } from "@/types/tmmi";
import { formatRef, refTitle } from "@/data/tmmi";

/** TMMi v2.0 basis for a task: process area, goal, practice and printed page. */
export function RefChips({ refs }: { refs: TmmiRef[] }) {
  if (refs.length === 0) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="TMMi v2.0 basis">
      {refs.map((r, i) => (
        <li
          key={i}
          title={refTitle(r)}
          className="flex items-center gap-1 rounded-sm border border-navy/40 bg-paper-2 px-1.5 py-0.5 font-mono text-[0.7rem]"
        >
          <BookOpen size={12} strokeWidth={1.75} aria-hidden />
          {formatRef(r)}
          {!r.verified && <span className="text-coral-ink"> (pending check)</span>}
        </li>
      ))}
    </ul>
  );
}
