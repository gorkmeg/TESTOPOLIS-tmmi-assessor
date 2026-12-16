import { FOCUS } from "../screens/ui";

/**
 * Mission-room skin, matching the campus HUD screens (ScreenFrame / ui.tsx):
 * white paper cards on the sky ground, navy ink, 14px radius, warm-yellow focus ring.
 */
export const CARD = "rounded-[14px] border border-navy/15 bg-white text-navy shadow-[0_2px_0_rgb(20_33_61/0.08)] print:shadow-none";
/** Secondary ink on white/sky (≥ 7:1 on white). */
export const SUB = "text-[#4a5778]";
export const MONO_KICKER = "font-mono text-[0.8125rem] uppercase tracking-[0.06em] text-[#4a5778]";
export const PRIMARY = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-sun bg-sun px-5 py-2 font-bold text-navy transition-colors duration-300 hover:border-[#ffd27a] hover:bg-[#ffd27a] disabled:cursor-not-allowed disabled:border-navy/20 disabled:bg-[#e3e8ef] disabled:hover:bg-[#e3e8ef] disabled:text-[#4a5778] ${FOCUS}`;
export const SOLID_INK = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-navy bg-navy px-5 py-2 font-bold text-white transition-colors duration-300 hover:bg-[#26365c] disabled:cursor-not-allowed disabled:border-navy/20 disabled:bg-[#e3e8ef] disabled:hover:bg-[#e3e8ef] disabled:text-[#4a5778] ${FOCUS}`;
/** Selectable tile (option, card, tab) on white. */
export const TILE = `rounded-[10px] border transition-colors duration-200 ${FOCUS}`;
export const TILE_IDLE = "border-navy/20 bg-white hover:border-navy/60 hover:bg-[#eef4fb]";
export const TILE_ON = "border-navy bg-sun";
export const TILE_OK = "border-teal bg-[#d3efe9]";
export const TILE_BAD = "border-coral bg-[#fbe0d9]";
