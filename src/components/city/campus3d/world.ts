/**
 * Static campus environment: a wide ground that fades into fog, the ring road through the
 * five NOVA stops, spur roads into the distance, plaza and fountain, instanced trees and
 * lamps, and faint city blocks on the horizon. Nothing here moves.
 */
import * as THREE from "three";
import type { BuildingId } from "@/types/game";
import { Batcher, PALETTE, canvasTexture, flat, ribbon } from "./kit";
import { CAMPUS_ORDER, PLAZA_RADIUS, ROAD_RADIUS, ROAD_WIDTH, SLOTS, SPUR_ANGLES, makeRng, screenAngleToWorld } from "./layout";

export interface WorldBuild {
  group: THREE.Group;
  /** Evenly spaced points along the closed ring road (no duplicate end point). */
  ring: THREE.Vector3[];
  /** Lamp heads, so their glow can follow the campus progress. */
  lampMat: THREE.MeshStandardMaterial;
}

/** Ground direction the sun shadows fall toward (x, z), used for fake blob shadows. */
export const SHADOW_DIR: [number, number] = [0.8, -0.6];

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

const S2 = Math.SQRT1_2;
/** Screen-space coordinates of a ground point: sx to the right, sy into the distance. */
const toScreen = (x: number, z: number): [number, number] => [(x - z) * S2, (-x - z) * S2];

export function buildWorld(): WorldBuild {
  const group = new THREE.Group();
  const rng = makeRng(440);

  /* ground */
  const groundMat = flat(PALETTE.grass, { flatShading: false });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // soft meadow patches so the grass is not one flat sheet
  const patchGeo = new THREE.CircleGeometry(1, 12);
  patchGeo.rotateX(-Math.PI / 2);
  const patchMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1 });
  const PATCHES = 70;
  const patches = new THREE.InstancedMesh(patchGeo, patchMat, PATCHES);
  const d = new THREE.Object3D();
  const c = new THREE.Color();
  for (let i = 0; i < PATCHES; i++) {
    const a = rng() * Math.PI * 2;
    const r = 30 + rng() * 190;
    const s = 6 + rng() * 22;
    d.position.set(Math.cos(a) * r, 0.02 + i * 0.0004, Math.sin(a) * r);
    d.scale.set(s * (1 + rng() * 0.8), 1, s);
    d.rotation.set(0, rng() * Math.PI, 0);
    d.updateMatrix();
    patches.setMatrixAt(i, d.matrix);
    patches.setColorAt(i, c.set(rng() > 0.5 ? PALETTE.grassDark : PALETTE.grassLight));
  }
  patches.receiveShadow = true;
  group.add(patches);

  /* roads */
  const stops = CAMPUS_ORDER.map((id) => new THREE.Vector3(SLOTS[id].stop[0], 0, SLOTS[id].stop[1]));
  const curve = new THREE.CatmullRomCurve3(stops, true, "centripetal");
  const ring = curve.getSpacedPoints(360);
  ring.pop();

  const sandMat = flat(PALETTE.sand, { flatShading: false });
  const edgeMat = flat(PALETTE.walk, { flatShading: false });
  const curbMat = flat(PALETTE.sandEdge, { flatShading: false });
  const lineMat = flat(PALETTE.paper2, { flatShading: false });
  const R = new Batcher();
  const addRibbon = (mat: THREE.Material, pts: THREE.Vector3[], w: number, y: number, closed: boolean) => {
    const g = ribbon(pts, w, y, closed);
    R.add(mat, g, 0, 0, 0);
    g.dispose();
  };
  addRibbon(edgeMat, ring, ROAD_WIDTH + 4.6, 0.04, true);
  addRibbon(curbMat, ring, ROAD_WIDTH + 0.7, 0.06, true);
  addRibbon(sandMat, ring, ROAD_WIDTH, 0.08, true);

  const spurs: [number, number, number, number][] = [];
  for (const ang of SPUR_ANGLES) {
    const [ax, az] = screenAngleToWorld(ang, ROAD_RADIUS);
    const [bx, bz] = screenAngleToWorld(ang, 460);
    spurs.push([ax, az, bx, bz]);
    const pts = [new THREE.Vector3(ax, 0, az), new THREE.Vector3(bx, 0, bz)];
    addRibbon(edgeMat, pts, ROAD_WIDTH + 4.6, 0.035, false);
    addRibbon(curbMat, pts, ROAD_WIDTH + 0.7, 0.055, false);
    addRibbon(sandMat, pts, ROAD_WIDTH, 0.075, false);
  }

  // dashed centre line on the ring
  const dash = new THREE.BoxGeometry(0.28, 0.02, 1.4);
  for (let i = 0; i < ring.length; i += 6) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    R.add(lineMat, dash, a.x, 0.1, a.z, Math.atan2(b.x - a.x, b.z - a.z));
  }
  dash.dispose();

  // driveways and building pads
  const driveways: [number, number, number, number][] = [];
  for (const id of CAMPUS_ORDER) {
    const s = SLOTS[id];
    driveways.push([s.x, s.z, s.stop[0], s.stop[1]]);
    addRibbon(edgeMat, [new THREE.Vector3(s.x, 0, s.z), new THREE.Vector3(s.stop[0], 0, s.stop[1])], 4, 0.05, false);
    const pad = new THREE.BoxGeometry(s.halfW * 2 + 5, 0.12, s.halfD * 2 + 6);
    R.add(edgeMat, pad, s.x, 0.06, s.z, s.rotY);
    pad.dispose();
  }

  /* plaza and fountain */
  const plaza = new THREE.CircleGeometry(PLAZA_RADIUS, 40);
  plaza.rotateX(-Math.PI / 2);
  R.add(edgeMat, plaza, 0, 0.05, 0);
  plaza.dispose();
  const inner = new THREE.RingGeometry(5.2, 6.2, 40);
  inner.rotateX(-Math.PI / 2);
  R.add(curbMat, inner, 0, 0.07, 0);
  inner.dispose();
  for (const ang of [36, 108, 180, 252, 324]) {
    const [x, z] = screenAngleToWorld(ang, 1);
    addRibbon(edgeMat, [new THREE.Vector3(x * PLAZA_RADIUS, 0, z * PLAZA_RADIUS), new THREE.Vector3(x * (ROAD_RADIUS - 3), 0, z * (ROAD_RADIUS - 3))], 2.6, 0.045, false);
  }
  R.build(group, { cast: false, receive: true });

  const P = new Batcher();
  const stone = flat(PALETTE.paper2);
  const stoneDark = flat("#D9D1BF");
  const water = new THREE.MeshStandardMaterial({ color: "#8EC3E6", roughness: 0.2, metalness: 0.1 });
  const cyl = (r1: number, r2: number, h: number, seg: number) => new THREE.CylinderGeometry(r1, r2, h, seg);
  const basin = cyl(3.4, 3.6, 0.9, 16);
  P.add(stone, basin, 0, 0.45, 0);
  const pool = cyl(3, 3, 0.1, 16);
  P.add(water, pool, 0, 0.86, 0);
  const column = cyl(0.45, 0.6, 2.4, 8);
  P.add(stoneDark, column, 0, 1.6, 0);
  const bowl = cyl(1.4, 0.5, 0.6, 12);
  P.add(stone, bowl, 0, 3, 0);
  const bowlWater = cyl(1.2, 1.2, 0.08, 12);
  P.add(water, bowlWater, 0, 3.28, 0);
  [basin, pool, column, bowl, bowlWater].forEach((g) => g.dispose());
  // benches around the plaza
  const wood = flat("#B88A55");
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const x = Math.cos(a) * 8.6;
    const z = Math.sin(a) * 8.6;
    const ry = -a + Math.PI / 2;
    P.box(wood, 2.6, 0.2, 0.8, x, 0.65, z, ry);
    P.box(flat("#5E6B82"), 2.4, 0.55, 0.15, x, 0.3, z, ry);
  }
  P.build(group, { cast: false, receive: true });

  /* trees: instanced broadleaf and pines, with soft blob shadows */
  type TreeSpot = { x: number; z: number; s: number; pine: boolean };
  const trees: TreeSpot[] = [];
  const blocked = (x: number, z: number, margin: number) => {
    const r = Math.hypot(x, z);
    if (r < PLAZA_RADIUS + 1.5) return true;
    if (Math.abs(r - ROAD_RADIUS) < ROAD_WIDTH / 2 + 3 + margin) return true;
    for (const [ax, az, bx, bz] of spurs) if (distToSegment(x, z, ax, az, bx, bz) < ROAD_WIDTH / 2 + 3.2 + margin) return true;
    for (const [ax, az, bx, bz] of driveways) if (distToSegment(x, z, ax, az, bx, bz) < 3.2 + margin) return true;
    for (const id of CAMPUS_ORDER) {
      const s = SLOTS[id];
      if (Math.hypot(x - s.x, z - s.z) < Math.max(s.halfW, s.halfD) + 6.5 + margin) return true;
      // keep the crane spot clear
      const side = s.rotY !== 0 ? -1 : 1;
      const lx = -side * (s.halfW + 2.6);
      const lz = -s.halfD - 2;
      const cx = s.x + lx * Math.cos(s.rotY) + lz * Math.sin(s.rotY);
      const cz = s.z - lx * Math.sin(s.rotY) + lz * Math.cos(s.rotY);
      if (Math.hypot(x - cx, z - cz) < 3 + margin) return true;
    }
    return false;
  };
  const tryTree = (x: number, z: number, s: number, pine: boolean) => {
    if (blocked(x, z, s * 0.6)) return;
    for (const t of trees) if (Math.hypot(t.x - x, t.z - z) < (t.s + s) * 1.25) return;
    trees.push({ x, z, s, pine });
  };
  // inner ring
  for (let i = 0; i < 40; i++) {
    const a = rng() * Math.PI * 2;
    const r = PLAZA_RADIUS + 2.5 + rng() * 6;
    tryTree(Math.cos(a) * r, Math.sin(a) * r, 0.75 + rng() * 0.3, false);
  }
  // campus band, denser in clusters
  for (let k = 0; k < 26; k++) {
    const a = rng() * Math.PI * 2;
    const r = 33 + rng() * 34;
    const cx = Math.cos(a) * r;
    const cz = Math.sin(a) * r;
    const pine = rng() > 0.6;
    for (let i = 0; i < 6; i++) tryTree(cx + (rng() - 0.5) * 12, cz + (rng() - 0.5) * 12, 0.9 + rng() * 0.6, pine ? rng() > 0.25 : rng() > 0.85);
  }
  // countryside out to the fog
  for (let k = 0; k < 70; k++) {
    const a = rng() * Math.PI * 2;
    const r = 68 + rng() * 150;
    const cx = Math.cos(a) * r;
    const cz = Math.sin(a) * r;
    const pine = rng() > 0.45;
    const n = 3 + Math.floor(rng() * 7);
    for (let i = 0; i < n; i++) tryTree(cx + (rng() - 0.5) * 22, cz + (rng() - 0.5) * 22, 1.1 + rng() * 0.8, pine ? rng() > 0.2 : rng() > 0.8);
  }
  // a foreground row along the near edge of the campus
  for (let i = 0; i < 40; i++) {
    const sx = -70 + i * 3.6 + (rng() - 0.5) * 2;
    const sy = -44 - rng() * 10;
    const x = (sx - sy) * S2;
    const z = (-sx - sy) * S2;
    tryTree(x, z, 1 + rng() * 0.5, rng() > 0.6);
  }

  const broad = trees.filter((t) => !t.pine);
  const pines = trees.filter((t) => t.pine);
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.32, 1.8, 6);
  trunkGeo.translate(0, 0.9, 0);
  const crownGeo = new THREE.IcosahedronGeometry(1.7, 0);
  crownGeo.translate(0, 3.2, 0);
  const pineGeo = new THREE.ConeGeometry(1.6, 4.6, 7);
  pineGeo.translate(0, 3.6, 0);
  const pine2Geo = new THREE.ConeGeometry(1.2, 3, 7);
  pine2Geo.translate(0, 5.6, 0);
  const trunkMat = flat(PALETTE.trunk);
  const leafMat = flat("#ffffff");
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
  const crowns = new THREE.InstancedMesh(crownGeo, leafMat, broad.length);
  const pineLow = new THREE.InstancedMesh(pineGeo, leafMat, pines.length);
  const pineTop = new THREE.InstancedMesh(pine2Geo, leafMat, pines.length);
  const blobGeo = new THREE.CircleGeometry(1, 14);
  blobGeo.rotateX(-Math.PI / 2);
  const blobMat = new THREE.MeshBasicMaterial({ color: "#5F7350", transparent: true, opacity: 0.22, depthWrite: false });
  const blobs = new THREE.InstancedMesh(blobGeo, blobMat, trees.length);
  trees.forEach((t, i) => {
    d.position.set(t.x, 0, t.z);
    d.rotation.set(0, rng() * Math.PI * 2, 0);
    d.scale.set(t.s, t.s * (0.9 + rng() * 0.25), t.s);
    d.updateMatrix();
    trunks.setMatrixAt(i, d.matrix);
    d.position.set(t.x + SHADOW_DIR[0] * 1.6 * t.s, 0.1, t.z + SHADOW_DIR[1] * 1.6 * t.s);
    d.rotation.set(0, 0, 0);
    d.scale.set(2 * t.s, 1, 1.5 * t.s);
    d.updateMatrix();
    blobs.setMatrixAt(i, d.matrix);
  });
  broad.forEach((t, i) => {
    d.position.set(t.x, 0, t.z);
    d.rotation.set(0, rng() * Math.PI, 0);
    d.scale.setScalar(t.s);
    d.updateMatrix();
    crowns.setMatrixAt(i, d.matrix);
    crowns.setColorAt(i, c.set(PALETTE.leaf[Math.floor(rng() * PALETTE.leaf.length)]));
  });
  pines.forEach((t, i) => {
    d.position.set(t.x, 0, t.z);
    d.rotation.set(0, rng() * Math.PI, 0);
    d.scale.setScalar(t.s);
    d.updateMatrix();
    pineLow.setMatrixAt(i, d.matrix);
    pineTop.setMatrixAt(i, d.matrix);
    const col = PALETTE.pine[Math.floor(rng() * PALETTE.pine.length)];
    pineLow.setColorAt(i, c.set(col));
    pineTop.setColorAt(i, c.set(col).offsetHSL(0, 0, 0.04));
  });
  for (const m of [trunks, crowns, pineLow, pineTop]) {
    m.receiveShadow = true;
    group.add(m);
  }
  group.add(blobs);

  /* street lamps along the ring */
  const lampSpots: [number, number][] = [];
  for (let i = 0; i < ring.length; i += 24) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const tx = b.x - a.x;
    const tz = b.z - a.z;
    const len = Math.hypot(tx, tz) || 1;
    const off = (ROAD_WIDTH / 2 + 1.7) * (i % 48 === 0 ? 1 : -1);
    lampSpots.push([a.x + (-tz / len) * off, a.z + (tx / len) * off]);
  }
  const postGeo = new THREE.CylinderGeometry(0.12, 0.16, 4.2, 6);
  postGeo.translate(0, 2.1, 0);
  const headGeo = new THREE.BoxGeometry(0.8, 0.45, 0.8);
  headGeo.translate(0, 4.35, 0);
  const posts = new THREE.InstancedMesh(postGeo, flat("#3A4660"), lampSpots.length);
  const lampMat = new THREE.MeshStandardMaterial({ color: "#FFF4D8", emissive: "#FFD27A", emissiveIntensity: 0.15, roughness: 0.5 });
  const heads = new THREE.InstancedMesh(headGeo, lampMat, lampSpots.length);
  lampSpots.forEach(([x, z], i) => {
    d.position.set(x, 0, z);
    d.rotation.set(0, 0, 0);
    d.scale.setScalar(1);
    d.updateMatrix();
    posts.setMatrixAt(i, d.matrix);
    heads.setMatrixAt(i, d.matrix);
  });
  group.add(posts, heads);

  /* faint city blocks on the horizon */
  const towers: { x: number; z: number; w: number; d: number; h: number; col: string }[] = [];
  const cityCols = ["#DCE3EA", "#E6E1D6", "#CBD6E1", "#D8D1C4", "#C5D2DD", "#E9E4DA"];
  for (let k = 0; k < 22; k++) {
    let cx = 0;
    let cz = 0;
    for (let tries = 0; tries < 20; tries++) {
      const a = rng() * Math.PI * 2;
      const r = 140 + rng() * 170;
      cx = Math.cos(a) * r;
      cz = Math.sin(a) * r;
      const [sx, sy] = toScreen(cx, cz);
      if (sy > 70 || Math.abs(sx) > 150) break;
    }
    const n = 4 + Math.floor(rng() * 6);
    for (let i = 0; i < n; i++) {
      const x = cx + (i % 3) * 13 + (rng() - 0.5) * 3;
      const z = cz + Math.floor(i / 3) * 13 + (rng() - 0.5) * 3;
      if (blocked(x, z, 4)) continue;
      towers.push({ x, z, w: 7 + rng() * 4, d: 7 + rng() * 4, h: 6 + Math.pow(rng(), 1.6) * 40, col: cityCols[Math.floor(rng() * cityCols.length)] });
    }
  }
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  blockGeo.translate(0, 0.5, 0);
  const blocks = new THREE.InstancedMesh(blockGeo, flat("#ffffff"), towers.length);
  towers.forEach((t, i) => {
    d.position.set(t.x, 0, t.z);
    d.rotation.set(0, 0, 0);
    d.scale.set(t.w, t.h, t.d);
    d.updateMatrix();
    blocks.setMatrixAt(i, d.matrix);
    blocks.setColorAt(i, c.set(t.col));
  });
  group.add(blocks);

  /* numbered stop markers */
  CAMPUS_ORDER.forEach((id: BuildingId, i) => {
    const s = SLOTS[id];
    const dx = s.x - s.stop[0];
    const dz = s.z - s.stop[1];
    const len = Math.hypot(dx, dz) || 1;
    const px = s.stop[0] + (dx / len) * (ROAD_WIDTH / 2 + 1.6) + (-dz / len) * 3.2;
    const pz = s.stop[1] + (dz / len) * (ROAD_WIDTH / 2 + 1.6) + (dx / len) * 3.2;
    const tex = canvasTexture(128, 128, (g, w, h) => {
      g.fillStyle = PALETTE.sun;
      g.beginPath();
      g.arc(w / 2, h / 2, 60, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = PALETTE.navy;
      g.beginPath();
      g.arc(w / 2, h / 2, 50, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.font = "800 66px system-ui, 'Segoe UI', sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(i + 1), w / 2, h / 2 + 4);
    });
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, fog: false }));
    sprite.scale.set(2.8, 2.8, 1);
    sprite.position.set(px, 4.4, pz);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3, 6), flat("#3A4660"));
    post.position.set(px, 1.5, pz);
    group.add(sprite, post);
  });

  return { group, ring, lampMat };
}
