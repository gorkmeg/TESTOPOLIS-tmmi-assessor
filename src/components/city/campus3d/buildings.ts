/**
 * Procedural low-poly NOVA buildings. Each building is built in local space with its
 * front facing +z, then rotated into place by the engine. Static parts are merged per
 * material; windows are one InstancedMesh per building so they can light up together.
 *
 * Status is shown by a "rig": paint materials blend from grey concrete to the accent,
 * scaffolding and a tower crane wrap unfinished buildings, windows glow when completed.
 */
import * as THREE from "three";
import type { BuildingId } from "@/types/game";
import { Batcher, PALETTE, canvasTexture, flat, starShape } from "./kit";
import type { BuildingSlot } from "./layout";

export interface BlendMat {
  mat: THREE.MeshStandardMaterial;
  from: THREE.Color;
  to: THREE.Color;
}

export interface BuildingRig {
  id: BuildingId;
  root: THREE.Group;
  blends: BlendMat[];
  windowMat: THREE.MeshStandardMaterial;
  signMat: THREE.MeshStandardMaterial | null;
  scaffold: THREE.Group;
  scaffoldMats: THREE.MeshStandardMaterial[];
  scaffoldHeight: number;
  crane: THREE.Group;
  craneHead: THREE.Group;
  star: THREE.Group;
  flag: THREE.Group;
  flagCloth: THREE.Mesh;
}

interface Ctx {
  B: Batcher;
  paint: THREE.MeshStandardMaterial;
  paintDark: THREE.MeshStandardMaterial;
  trim: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  green: THREE.MeshStandardMaterial;
  windows: THREE.Matrix4[];
  /** Local x sign of the visible side face (the face that is not the front). */
  side: 1 | -1;
  root: THREE.Group;
}

const WIN_W = 1.25;
const WIN_H = 1.5;

/** Windows on a vertical face. axis "z": face normal along z (spread along x); axis "x": face normal along x. */
function winGrid(
  ctx: Ctx,
  o: { axis: "x" | "z"; at: number; sign: 1 | -1; center: number; span: number; cols: number; y0: number; rows: number; floorH: number },
) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.axis === "x" ? Math.PI / 2 : 0);
  const s = new THREE.Vector3(1, 1, 1);
  for (let r = 0; r < o.rows; r++) {
    for (let c = 0; c < o.cols; c++) {
      const u = o.cols === 1 ? o.center : o.center - o.span / 2 + (o.span * c) / (o.cols - 1);
      const y = o.y0 + r * o.floorH;
      const p = o.axis === "z" ? new THREE.Vector3(u, y, o.at + o.sign * 0.06) : new THREE.Vector3(o.at + o.sign * 0.06, y, u);
      ctx.windows.push(m.compose(p, q, s).clone());
    }
  }
}

function darken(hex: string, k: number): THREE.Color {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  return new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s * 0.95), Math.max(0, hsl.l * (1 - k)));
}

/* ------------------------------------------------------------------ building bodies */

function buildHq(ctx: Ctx) {
  const { B, paint, paintDark, trim, glass, metal, side } = ctx;
  // podium with a glass ground floor and an entrance canopy
  B.block(paintDark, 14, 3.4, 13, 0, 0, 0);
  B.block(glass, 10, 2.2, 0.3, 0, 0.3, 6.5);
  B.block(glass, 0.3, 2.2, 8, side * 7, 0.3, 0);
  B.block(trim, 6, 0.45, 2.4, 0, 2.6, 7.3);
  B.block(trim, 14.4, 0.5, 13.4, 0, 3.4, 0);
  // tower
  const tz = -1;
  B.block(paint, 9, 24, 8.5, 0, 3.9, tz);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.block(trim, 0.6, 24, 0.6, sx * 4.5, 3.9, tz + sz * 4.25);
  for (let f = 1; f < 8; f++) B.block(trim, 9.2, 0.18, 8.7, 0, 3.9 + f * 3, tz);
  // crown and sign frame
  B.block(trim, 9.6, 0.6, 9.1, 0, 27.9, tz);
  B.block(paintDark, 7.5, 2.4, 7, 0, 28.5, tz);
  B.block(metal, 0.25, 3.6, 0.25, side * 2.6, 30.9, tz - 2.4);
  B.block(metal, 0.12, 2.6, 0.12, side * 2.6, 34.5, tz - 2.4);
  winGrid(ctx, { axis: "z", at: tz + 4.25, sign: 1, center: 0, span: 6, cols: 4, y0: 6.4, rows: 7, floorH: 3 });
  winGrid(ctx, { axis: "x", at: side * 4.5, sign: side, center: tz, span: 5.6, cols: 4, y0: 6.4, rows: 7, floorH: 3 });

  // NOVA sign: two lit panels on the crown, facing the two visible directions
  const tex = canvasTexture(512, 160, (g, w, h) => {
    g.fillStyle = PALETTE.navy;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = PALETTE.sky;
    g.lineWidth = 6;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = "#ffffff";
    g.font = "800 110px system-ui, 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("NOVA", w / 2, h / 2 + 6);
  });
  const signMat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: 0.35, roughness: 0.6 });
  const geo = new THREE.PlaneGeometry(6.6, 2.06);
  const front = new THREE.Mesh(geo, signMat);
  front.position.set(0, 29.7, tz + 3.52);
  const sideP = new THREE.Mesh(geo, signMat);
  sideP.position.set(side * 3.77, 29.7, tz);
  sideP.rotation.y = (side * Math.PI) / 2;
  ctx.root.add(front, sideP);
  return { signMat, top: 31, scaffold: { w: 9, d: 8.5, h: 20, cx: 0, cz: tz, y0: 3.9 } };
}

function buildPlanning(ctx: Ctx) {
  const { B, paint, paintDark, trim, glass, metal, side } = ctx;
  const bz = -2.2;
  B.block(paint, 14, 11, 9, 0, 0, bz);
  B.block(paintDark, 14.5, 0.7, 9.5, 0, 11, bz);
  for (let f = 1; f < 4; f++) B.block(trim, 14.15, 0.2, 9.15, 0, f * 2.9, bz);
  // glass atrium on the hidden-side half of the front
  const ax = -side * 3;
  B.block(glass, 8, 9, 4.6, ax, 0, bz + 4.5 + 2.3);
  B.block(trim, 8.4, 0.45, 5, ax, 9, bz + 4.5 + 2.3);
  for (let i = 0; i <= 4; i++) B.block(trim, 0.22, 9, 0.22, ax - 4 + i * 2, 0, bz + 4.5 + 4.6);
  for (const y of [3, 6]) B.block(trim, 8.1, 0.18, 0.22, ax, y, bz + 4.5 + 4.6);
  for (let i = 0; i <= 2; i++) B.block(trim, 0.22, 9, 0.22, ax - side * 4, 0, bz + 4.5 + i * 2.3);
  // rooftop plant room
  B.block(metal, 3, 1.6, 2.6, side * 3, 11.7, bz - 1);
  B.block(trim, 2, 0.5, 2, -side * 3, 11.7, bz - 1.5);
  winGrid(ctx, { axis: "z", at: bz + 4.5, sign: 1, center: side * 4.2, span: 3, cols: 2, y0: 1.7, rows: 4, floorH: 2.9 });
  winGrid(ctx, { axis: "z", at: bz + 4.5, sign: 1, center: ax, span: 6, cols: 4, y0: 10.1, rows: 0, floorH: 2.9 });

  // calendar wall on the visible side
  const tex = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = PALETTE.paper2;
    g.fillRect(0, 0, w, h);
    g.fillStyle = PALETTE.navy;
    g.fillRect(0, 0, w, 52);
    g.fillStyle = "#ffffff";
    g.font = "800 34px system-ui, 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("RELEASE", w / 2, 28);
    const marks = ["#E8634A", "#159A8C", "#F2B640", "#7B5CD6"];
    const cw = w / 5;
    const ch = (h - 60) / 4;
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 5; c++) {
        const k = (r * 5 + c) * 7;
        g.fillStyle = k % 5 === 0 ? marks[(r + c) % 4] : "#E3DED2";
        g.fillRect(c * cw + 6, 58 + r * ch + 5, cw - 12, ch - 10);
      }
  });
  const calMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), calMat);
  cal.position.set(side * 7.04, 5.6, bz);
  cal.rotation.y = (side * Math.PI) / 2;
  ctx.root.add(cal);
  B.block(trim, 0.2, 7.2, 7.2, side * 7.02, 2, bz);
  winGrid(ctx, { axis: "x", at: side * 7, sign: side, center: bz, span: 6, cols: 4, y0: 0.9, rows: 1, floorH: 2.9 });
  return { signMat: null, top: 13.4, scaffold: { w: 14, d: 9, h: 11, cx: 0, cz: bz, y0: 0 } };
}

function buildTeam(ctx: Ctx) {
  const { B, paint, paintDark, trim, glass, green, side } = ctx;
  B.block(paint, 18, 7, 10, 0, 0, -0.5);
  B.block(paintDark, 18.4, 0.6, 10.4, 0, 7, -0.5);
  B.block(trim, 18.15, 0.2, 10.15, 0, 3.5, -0.5);
  B.block(glass, 3.2, 2.6, 0.3, 0, 0, 4.55);
  B.block(trim, 4.2, 0.35, 1.6, 0, 2.7, 5.2);
  // rooftop garden: lawn, planters, railing, little pergola
  B.block(green, 17, 0.35, 9, 0, 7.6, -0.5);
  for (const sx of [-1, 1]) B.block(trim, 0.2, 0.9, 10.2, sx * 9.1, 7.6, -0.5);
  B.block(trim, 18.2, 0.9, 0.2, 0, 7.6, 4.6);
  B.block(trim, 18.2, 0.9, 0.2, 0, 7.6, -5.6);
  const leaf = flat(PALETTE.leaf[1]);
  const leaf2 = flat(PALETTE.leaf[3]);
  const bush = new THREE.IcosahedronGeometry(1, 0);
  const spots: [number, number, number][] = [
    [-6.5, 2.5, 1.2], [-4.6, 3, 0.9], [-7, -3, 1.4], [5.5, -3.2, 1.3], [7.2, 2.6, 1], [3.6, 3.1, 0.8], [-1.5, -3.4, 1.1],
  ];
  spots.forEach(([x, z, s], i) => {
    const g = bush.clone().scale(s, s * 0.9, s);
    B.add(i % 2 ? leaf : leaf2, g, x, 8.0 + s * 0.6, z - 0.5);
    g.dispose();
  });
  bush.dispose();
  for (const [x, z] of [[-2, 1.5], [2, 1.5], [-2, -1.5], [2, -1.5]] as const) B.block(trim, 0.25, 2.4, 0.25, x, 7.95, z - 0.5);
  B.block(paintDark, 4.6, 0.25, 3.6, 0, 10.35, -0.5);
  B.block(trim, 3, 0.5, 1, 6, 7.95, -0.5);
  winGrid(ctx, { axis: "z", at: 4.5, sign: 1, center: 0, span: 14.5, cols: 7, y0: 5.1, rows: 1, floorH: 3.5 });
  winGrid(ctx, { axis: "z", at: 4.5, sign: 1, center: -5.6, span: 3.4, cols: 2, y0: 1.6, rows: 1, floorH: 3.5 });
  winGrid(ctx, { axis: "z", at: 4.5, sign: 1, center: 5.6, span: 3.4, cols: 2, y0: 1.6, rows: 1, floorH: 3.5 });
  winGrid(ctx, { axis: "x", at: side * 9, sign: side, center: -0.5, span: 6.4, cols: 3, y0: 1.6, rows: 2, floorH: 3.5 });
  return { signMat: null, top: 10.6, scaffold: { w: 18, d: 10, h: 7, cx: 0, cz: -0.5, y0: 0 } };
}

function buildLab(ctx: Ctx) {
  const { B, paint, paintDark, trim, glass, metal, side } = ctx;
  B.block(paint, 11, 8, 10, 0, 0, -0.5);
  B.block(paintDark, 11.4, 0.6, 10.4, 0, 8, -0.5);
  B.block(trim, 11.15, 0.25, 10.15, 0, 4, -0.5);
  // low annex on the hidden side
  B.block(paintDark, 3.5, 4.2, 7, -side * 7.1, 0, -1.2);
  B.block(trim, 3.8, 0.35, 7.3, -side * 7.1, 4.2, -1.2);
  B.block(glass, 2.8, 2.5, 0.3, 0, 0, 4.55);
  B.block(trim, 3.8, 0.35, 1.4, 0, 2.6, 5.1);
  // white dome with a dark observation slot
  const dome = new THREE.SphereGeometry(3.6, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  B.add(trim, dome, side * 1.3, 8.6, -1.6);
  dome.dispose();
  const ring = new THREE.CylinderGeometry(3.9, 3.9, 0.6, 12);
  B.add(paintDark, ring, side * 1.3, 8.9, -1.6);
  ring.dispose();
  B.block(metal, 1, 0.12, 3.8, side * 1.3, 9.3, -1.6, 0.6);
  // antenna mast with a dish
  B.block(metal, 0.3, 6.5, 0.3, -side * 3.6, 8.6, 2.6);
  const tip = new THREE.SphereGeometry(0.45, 8, 6);
  B.add(new THREE.MeshStandardMaterial({ color: PALETTE.coral, flatShading: true, roughness: 0.6 }), tip, -side * 3.6, 15.3, 2.6);
  tip.dispose();
  const dish = new THREE.ConeGeometry(1.2, 0.6, 10, 1, true);
  B.add(trim, dish, -side * 3.6, 12.2, 2.6, 0, -0.9);
  dish.dispose();
  B.block(metal, 1.6, 1, 1.2, -side * 3.4, 8.6, -3.6);
  B.block(metal, 1.6, 1, 1.2, -side * 1.2, 8.6, -3.9);
  winGrid(ctx, { axis: "z", at: 4.5, sign: 1, center: 0, span: 8, cols: 4, y0: 5.9, rows: 1, floorH: 3 });
  winGrid(ctx, { axis: "z", at: 4.5, sign: 1, center: -3.6, span: 1, cols: 1, y0: 1.8, rows: 1, floorH: 3 });
  winGrid(ctx, { axis: "z", at: 4.5, sign: 1, center: 3.6, span: 1, cols: 1, y0: 1.8, rows: 1, floorH: 3 });
  winGrid(ctx, { axis: "x", at: side * 5.5, sign: side, center: -0.5, span: 6.6, cols: 3, y0: 1.8, rows: 2, floorH: 4 });
  return { signMat: null, top: 15.5, scaffold: { w: 11, d: 10, h: 8, cx: 0, cz: -0.5, y0: 0 } };
}

function buildAssessment(ctx: Ctx) {
  const { B, paint, paintDark, trim, metal, side } = ctx;
  // steps
  for (let i = 0; i < 3; i++) B.block(trim, 16 - i * 0.6, 0.4, 15 - i * 1.2, 0, i * 0.4, 0.6 - i * 0.6);
  const y0 = 1.2;
  B.block(paint, 15, 7, 9, 0, y0, -2.4);
  B.block(trim, 15.3, 0.25, 9.3, 0, y0 + 3.6, -2.4);
  // portico: columns, entablature and pediment
  for (let i = 0; i < 6; i++) {
    const col = new THREE.CylinderGeometry(0.5, 0.58, 6.2, 8);
    B.add(trim, col, -6 + i * 2.4, y0 + 3.1, 3.6);
    col.dispose();
  }
  B.block(trim, 15.6, 0.9, 4.4, 0, y0 + 6.2, 1.9);
  B.block(paintDark, 15.6, 0.5, 13.8, 0, y0 + 7, -0.3);
  const tri = new THREE.Shape();
  tri.moveTo(-7.8, 0);
  tri.lineTo(7.8, 0);
  tri.lineTo(0, 2.8);
  tri.closePath();
  const ped = new THREE.ExtrudeGeometry(tri, { depth: 13.8, bevelEnabled: false });
  B.add(paint, ped, 0, y0 + 7.5, -7.2);
  ped.dispose();
  const pedFace = new THREE.ShapeGeometry(tri);
  pedFace.scale(0.8, 0.8, 1);
  B.add(trim, pedFace, 0, y0 + 7.7, 6.65);
  pedFace.dispose();
  winGrid(ctx, { axis: "z", at: 2.1, sign: 1, center: 0, span: 9, cols: 4, y0: y0 + 2, rows: 2, floorH: 3 });
  winGrid(ctx, { axis: "x", at: side * 7.5, sign: side, center: -2.4, span: 5.6, cols: 3, y0: y0 + 2, rows: 2, floorH: 3 });
  // civic flag on the roof ridge
  B.block(metal, 0.2, 5, 0.2, -side * 5.5, y0 + 7.4, -2.4);
  const flagGeo = new THREE.PlaneGeometry(2.6, 1.5);
  flagGeo.translate(1.3, 0, 0);
  const cloth = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ color: PALETTE.coral, side: THREE.DoubleSide, roughness: 0.8 }));
  cloth.position.set(-side * 5.5, y0 + 11.6, -2.4);
  cloth.rotation.y = side > 0 ? Math.PI / 4 : -Math.PI / 4;
  ctx.root.add(cloth);
  return { signMat: null, top: y0 + 10.8, scaffold: { w: 15, d: 9, h: 7, cx: 0, cz: -2.4, y0 } };
}

const BUILDERS: Record<BuildingId, (ctx: Ctx) => { signMat: THREE.MeshStandardMaterial | null; top: number; scaffold: ScaffoldBox }> = {
  hq: buildHq,
  planning: buildPlanning,
  team: buildTeam,
  lab: buildLab,
  assessment: buildAssessment,
};

/* ------------------------------------------------------------------ scaffolding and crane */

interface ScaffoldBox {
  w: number;
  d: number;
  h: number;
  cx: number;
  cz: number;
  y0: number;
}

function buildScaffold(box: ScaffoldBox, pipe: THREE.Material, plank: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const B = new Batcher();
  const off = 1.0;
  const hw = box.w / 2 + off;
  const hd = box.d / 2 + off;
  const top = box.y0 + box.h;
  const levels = Math.max(2, Math.round(box.h / 3));
  const lh = (top - 0) / levels;
  const t = 0.2;
  const along = (len: number) => Math.max(2, Math.round(len / 3.2));
  // poles
  for (const sz of [-1, 1]) {
    const n = along(hw * 2);
    for (let i = 0; i <= n; i++) B.block(pipe, t, top + 0.8, t, box.cx - hw + (2 * hw * i) / n, 0, box.cz + sz * hd);
  }
  for (const sx of [-1, 1]) {
    const n = along(hd * 2);
    for (let i = 1; i < n; i++) B.block(pipe, t, top + 0.8, t, box.cx + sx * hw, 0, box.cz - hd + (2 * hd * i) / n);
  }
  // rails and planks at each level
  for (let l = 1; l <= levels; l++) {
    const y = l * lh;
    for (const sz of [-1, 1]) {
      B.box(pipe, hw * 2 + t, t, t, box.cx, y + 0.9, box.cz + sz * hd);
      B.box(plank, hw * 2, 0.18, 0.9, box.cx, y, box.cz + sz * (hd - 0.45));
    }
    for (const sx of [-1, 1]) {
      B.box(pipe, t, t, hd * 2 + t, box.cx + sx * hw, y + 0.9, box.cz);
      B.box(plank, 0.9, 0.18, hd * 2, box.cx + sx * (hw - 0.45), y, box.cz);
    }
  }
  // a couple of diagonal braces on the front
  const diag = Math.hypot(lh, 2 * hw / along(hw * 2));
  const brace = new THREE.BoxGeometry(t * 0.8, diag, t * 0.8);
  for (let l = 0; l < levels; l += 2) {
    const ang = Math.atan2(2 * hw / along(hw * 2), lh);
    B.add(pipe, brace, box.cx - hw + hw / along(hw * 2), l * lh + lh / 2, box.cz + hd, 0, 0, -ang);
  }
  brace.dispose();
  B.build(g, { cast: false, receive: true });
  return g;
}

function buildCrane(height: number, yellow: THREE.Material, dark: THREE.Material, concrete: THREE.Material): { crane: THREE.Group; head: THREE.Group } {
  const crane = new THREE.Group();
  const B = new Batcher();
  const m = 0.9; // mast half width
  B.block(concrete, 3, 0.8, 3, 0, 0, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.block(yellow, 0.22, height, 0.22, sx * m, 0.8, sz * m);
  for (let y = 2.8; y < height; y += 2) {
    B.box(yellow, m * 2, 0.16, 0.16, 0, y, m);
    B.box(yellow, m * 2, 0.16, 0.16, 0, y, -m);
    B.box(yellow, 0.16, 0.16, m * 2, m, y, 0);
    B.box(yellow, 0.16, 0.16, m * 2, -m, y, 0);
  }
  B.build(crane);
  const head = new THREE.Group();
  head.position.y = height + 0.8;
  const H = new Batcher();
  H.block(dark, 2, 1.6, 2, 0.4, 0, 0.9);
  H.box(yellow, 20, 0.7, 0.9, 6, 2.0, 0);
  H.box(yellow, 0.25, 3.2, 0.25, 0, 3.2, 0);
  H.box(yellow, 7, 0.6, 0.9, -5, 2.0, 0);
  H.block(concrete, 2.4, 1.6, 1.6, -7.2, 0.6, 0);
  H.box(dark, 0.08, 7, 0.08, 13, -1.6, 0);
  H.block(dark, 0.7, 0.6, 0.7, 13, -5.4, 0);
  H.build(head);
  crane.add(head);
  return { crane, head };
}

/* ------------------------------------------------------------------ public */

const SHARED: { yellow?: THREE.MeshStandardMaterial; dark?: THREE.MeshStandardMaterial; concrete?: THREE.MeshStandardMaterial } = {};

export function buildBuilding(id: BuildingId, accent: string, slot: BuildingSlot): BuildingRig {
  const root = new THREE.Group();
  root.position.set(slot.x, 0, slot.z);
  root.rotation.y = slot.rotY;

  const accentC = new THREE.Color(accent);
  const blends: BlendMat[] = [];
  const blend = (fromHex: string, to: THREE.Color, opts: THREE.MeshStandardMaterialParameters = {}) => {
    const from = new THREE.Color(fromHex);
    const mat = flat(from.clone(), opts);
    blends.push({ mat, from, to });
    return mat;
  };
  const ctx: Ctx = {
    B: new Batcher(),
    paint: blend(PALETTE.concrete, accentC),
    paintDark: blend(PALETTE.concreteDark, darken(accent, 0.28)),
    trim: blend(PALETTE.concreteLight, new THREE.Color(PALETTE.paper2)),
    glass: blend("#A7ADB3", new THREE.Color("#A9CCEB"), { roughness: 0.25, metalness: 0.1 }),
    metal: flat("#5E6B82", { roughness: 0.6 }),
    green: blend("#B2B19F", new THREE.Color("#8FBF73")),
    windows: [],
    side: slot.rotY !== 0 ? -1 : 1,
    root,
  };
  const built = BUILDERS[id](ctx);
  ctx.B.build(root, { cast: true, receive: true });

  // windows: one InstancedMesh per building, emissive is driven by the engine
  const windowMat = new THREE.MeshStandardMaterial({
    color: "#36506E",
    emissive: "#FFC56B",
    emissiveIntensity: 0,
    roughness: 0.35,
    metalness: 0.1,
    flatShading: true,
  });
  const winGeo = new THREE.BoxGeometry(WIN_W, WIN_H, 0.18);
  const windows = new THREE.InstancedMesh(winGeo, windowMat, Math.max(1, ctx.windows.length));
  windows.count = ctx.windows.length;
  ctx.windows.forEach((m, i) => windows.setMatrixAt(i, m));
  windows.receiveShadow = true;
  root.add(windows);

  // scaffolding (per building material so it can fade on its own)
  const pipe = flat(PALETTE.sun, { roughness: 0.6 });
  const plank = flat("#B88A55");
  const scaffold = buildScaffold(built.scaffold, pipe, plank);
  root.add(scaffold);

  SHARED.yellow ??= flat(PALETTE.sun, { roughness: 0.6 });
  SHARED.dark ??= flat("#3A4660", { roughness: 0.7 });
  SHARED.concrete ??= flat(PALETTE.concrete);
  const craneH = slot.height + 9;
  const { crane, head } = buildCrane(craneH, SHARED.yellow, SHARED.dark, SHARED.concrete);
  crane.position.set(-ctx.side * (slot.halfW + 2.6), 0, -slot.halfD - 2);
  head.rotation.y = slot.chapter * 1.3;
  root.add(crane);

  // completed: a gold star pennant on the roof
  const star = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: "#F2B640", emissive: "#F2B640", emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.2, flatShading: true });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.5, 6), flat("#5E6B82"));
  pole.position.y = 2.25;
  const starGeo = new THREE.ExtrudeGeometry(starShape(1.5, 0.65), { depth: 0.35, bevelEnabled: false });
  starGeo.translate(0, 0, -0.175);
  const starMesh = new THREE.Mesh(starGeo, gold);
  starMesh.position.y = 5.4;
  starMesh.rotation.y = Math.PI / 4 - slot.rotY;
  const pennantGeo = new THREE.BufferGeometry();
  pennantGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 2.4, -0.55, 0, 0, -1.1, 0], 3));
  pennantGeo.computeVertexNormals();
  const pennant = new THREE.Mesh(pennantGeo, new THREE.MeshStandardMaterial({ color: "#F2B640", side: THREE.DoubleSide, roughness: 0.6 }));
  pennant.position.y = 4.4;
  pennant.rotation.y = Math.PI / 4 - slot.rotY;
  star.add(pole, starMesh, pennant);
  star.position.set(0, built.top, 0);
  star.visible = false;
  root.add(star);

  // in progress: a purple flag planted by the entrance
  const flag = new THREE.Group();
  const fpole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 6, 6), flat("#3A4660"));
  fpole.position.y = 3;
  const clothGeo = new THREE.PlaneGeometry(3, 1.8, 6, 1);
  clothGeo.translate(1.5, 0, 0);
  const flagCloth = new THREE.Mesh(clothGeo, new THREE.MeshStandardMaterial({ color: PALETTE.purple, side: THREE.DoubleSide, roughness: 0.8 }));
  flagCloth.position.y = 5;
  flagCloth.rotation.y = Math.PI / 4 - slot.rotY;
  flag.add(fpole, flagCloth);
  flag.position.set(ctx.side * (slot.halfW - 1), 0, slot.halfD + 2.6);
  flag.visible = false;
  root.add(flag);

  return {
    id,
    root,
    blends,
    windowMat,
    signMat: built.signMat,
    scaffold,
    scaffoldMats: [pipe, plank],
    scaffoldHeight: built.scaffold.h + built.scaffold.y0,
    crane,
    craneHead: head,
    star,
    flag,
    flagCloth,
  };
}

/** Shared crane materials are created lazily; dispose them once on engine teardown. */
export function disposeShared(): void {
  for (const k of ["yellow", "dark", "concrete"] as const) {
    SHARED[k]?.dispose();
    SHARED[k] = undefined;
  }
}
