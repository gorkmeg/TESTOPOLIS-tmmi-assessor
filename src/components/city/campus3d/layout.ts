/**
 * Campus layout in world units (1 unit ~ 1 m, y up). Pure data, no three.js import,
 * so the React layer can use it without pulling the 3D bundle.
 *
 * The camera looks from +x/+z toward the origin (yaw 45 deg), so on screen:
 *   screen-right = (+x, -z) / sqrt2      screen-up (into the distance) = (-x, -z) / sqrt2
 * Buildings sit on a ring around a central plaza, in chapter order clockwise on screen.
 */
import type { BuildingId } from "@/types/game";

export type CampusStatus = "locked" | "available" | "in_progress" | "completed";

export const CAMPUS_ORDER: BuildingId[] = ["hq", "planning", "team", "lab", "assessment"];

export const ROAD_RADIUS = 25;
export const BUILDING_RADIUS = 40;
export const ROAD_WIDTH = 5;
export const PLAZA_RADIUS = 11;

const S2 = Math.SQRT1_2;

/** World (x, z) for an angle measured on the ground in the camera frame (0 = screen-right, 90 = screen-up). */
export function screenAngleToWorld(deg: number, r: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  // c * right + s * up
  return [(c - s) * S2 * r, (-c - s) * S2 * r];
}

export interface BuildingSlot {
  id: BuildingId;
  chapter: number;
  angle: number;
  x: number;
  z: number;
  /** Rotation about y: 0 = front faces +z (screen lower-left), PI/2 = front faces +x (screen lower-right). */
  rotY: number;
  /** Footprint half sizes and height used for the hit area, rings and camera focus. */
  halfW: number;
  halfD: number;
  height: number;
  /** The numbered stop on the road in front of the building. */
  stop: [number, number];
}

const ANGLES: Record<BuildingId, number> = {
  hq: 198,
  planning: 126,
  team: 54,
  lab: -18,
  assessment: -90,
};

const FRONT_X = Math.PI / 2;
const ROT: Record<BuildingId, number> = { hq: FRONT_X, planning: FRONT_X, team: 0, lab: 0, assessment: 0 };

const SIZE: Record<BuildingId, { halfW: number; halfD: number; height: number }> = {
  hq: { halfW: 7, halfD: 6.5, height: 32 },
  planning: { halfW: 7.5, halfD: 7, height: 14 },
  team: { halfW: 9.5, halfD: 6, height: 9 },
  lab: { halfW: 6.5, halfD: 6, height: 14 },
  assessment: { halfW: 8.5, halfD: 7.5, height: 12 },
};

export const SLOTS: Record<BuildingId, BuildingSlot> = Object.fromEntries(
  CAMPUS_ORDER.map((id, i) => {
    const [x, z] = screenAngleToWorld(ANGLES[id], BUILDING_RADIUS);
    return [
      id,
      { id, chapter: i + 1, angle: ANGLES[id], x, z, rotY: ROT[id], ...SIZE[id], stop: screenAngleToWorld(ANGLES[id], ROAD_RADIUS) },
    ];
  }),
) as Record<BuildingId, BuildingSlot>;

/** Spur roads that leave the ring and run into the fog (screen angles, between buildings). */
export const SPUR_ANGLES = [162, 90, 18, -126];

/** Seeded random generator so the campus looks identical on every visit. */
export function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
