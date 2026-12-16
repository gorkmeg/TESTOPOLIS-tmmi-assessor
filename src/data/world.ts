import type { Building, BuildingId, Character, CharacterId } from "@/types/game";

/** NOVA Technologies is fictional. Characters are fictional colleagues, not official TMMi roles. */
export const CHARACTERS: Record<CharacterId, Character> = {
  sophia: {
    id: "sophia",
    name: "Sophia Reyes",
    role: "Project Manager, CareLink 3.0",
    color: "#7B5CD6",
    bio: "Owns the CareLink 3.0 release date. Wants a yes or no she can defend in front of the board.",
  },
  lucas: {
    id: "lucas",
    name: "Lucas Moreau",
    role: "Test Lead",
    color: "#159A8C",
    bio: "Eight years in testing, two at NOVA. Tired of re-arguing what testing is for in every project.",
  },
  emma: {
    id: "emma",
    name: "Emma Lindqvist",
    role: "Software Tester",
    color: "#E8634A",
    bio: "Joined six months ago. Finds real bugs, but nobody told her which ones matter most.",
  },
  david: {
    id: "david",
    name: "David Okafor",
    role: "Business Analyst",
    color: "#2F6FD6",
    bio: "Writes the user stories for e-prescriptions. Knows the clinics and what can go wrong for patients.",
  },
};

export const ALEX = {
  name: "Alex",
  role: "Process Improvement Manager (you)",
  color: "#F2B640",
};

export const BUILDINGS: Record<BuildingId, Building> = {
  hq: {
    id: "hq",
    name: "Headquarters",
    blurb: "Where NOVA's management decides what testing is for.",
    missionId: "m1-strategy",
    grid: { col: 1, row: 1 },
    accent: "#2F6FD6",
  },
  planning: {
    id: "planning",
    name: "Planning Center",
    blurb: "Release plans, risk walls and the calendar everyone argues about.",
    missionId: "m2-release-plan",
    grid: { col: 3, row: 0 },
    accent: "#7B5CD6",
  },
  team: {
    id: "team",
    name: "Team Office",
    blurb: "The CareLink squad's floor: desks, a whiteboard, one empty training room.",
    missionId: "m3-broken-team",
    grid: { col: 0, row: 3 },
    accent: "#E8634A",
  },
  lab: {
    id: "lab",
    name: "Quality Lab",
    blurb: "Test environments, test data and the incident queue.",
    missionId: "m4-quality-crisis",
    grid: { col: 3, row: 3 },
    accent: "#159A8C",
  },
  assessment: {
    id: "assessment",
    name: "Assessment Center",
    blurb: "Quality Day: the board meets to hear what changed.",
    missionId: "m5-quality-board",
    grid: { col: 5, row: 2 },
    accent: "#F2B640",
  },
};

export const BUILDING_ORDER: BuildingId[] = ["hq", "planning", "team", "lab", "assessment"];

export const COMPANY = {
  name: "NOVA Technologies",
  product: "CareLink",
  productLine: "a clinic booking and e-prescription app used by 140 private clinics",
  release: "CareLink 3.0 (adds e-prescriptions)",
};
