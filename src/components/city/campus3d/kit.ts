/**
 * Small three.js toolkit for the campus: flat materials, a per-material geometry batcher
 * (static props become one mesh per material), canvas textures and road ribbons.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const PALETTE = {
  navy: "#14213D",
  sky: "#BFD9F2",
  teal: "#159A8C",
  purple: "#7B5CD6",
  sun: "#F2B640",
  coral: "#E8634A",
  paper: "#F4F1EA",
  paper2: "#FBFAF6",
  grass: "#BCCBA3",
  grassDark: "#AFC096",
  grassLight: "#C8D4B1",
  sand: "#E6D5AE",
  sandEdge: "#D7C49A",
  walk: "#EFE8D6",
  fog: "#D3E2EE",
  concrete: "#AEB7C4",
  concreteDark: "#929CAB",
  concreteLight: "#C9D0DA",
  leaf: ["#7FA86A", "#8DB474", "#6F9B62", "#98B97A", "#7AA273"],
  pine: ["#5E8C61", "#6B9868", "#557F58"],
  trunk: "#8A6A4A",
} as const;

export function flat(color: THREE.ColorRepresentation, opts: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, flatShading: true, ...opts });
}

/** Collects transformed geometries per material and merges them into one mesh each. */
export class Batcher {
  private groups = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private v = new THREE.Vector3();
  private s = new THREE.Vector3(1, 1, 1);

  add(material: THREE.Material, geo: THREE.BufferGeometry, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0): void {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    // Keep only the attributes every merged geometry shares.
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal" && name !== "uv") g.deleteAttribute(name);
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2));
    this.e.set(rx, ry, rz, "YXZ");
    this.q.setFromEuler(this.e);
    this.m.compose(this.v.set(x, y, z), this.q, this.s);
    g.applyMatrix4(this.m);
    const list = this.groups.get(material);
    if (list) list.push(g);
    else this.groups.set(material, [g]);
  }

  box(material: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0): void {
    const g = new THREE.BoxGeometry(w, h, d);
    this.add(material, g, x, y, z, ry);
    g.dispose();
  }

  /** Box resting on y (bottom at y). */
  block(material: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0): void {
    this.box(material, w, h, d, x, y + h / 2, z, ry);
  }

  build(parent: THREE.Object3D, { cast = false, receive = true } = {}): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    for (const [material, geos] of this.groups) {
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, material);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
      parent.add(mesh);
      out.push(mesh);
    }
    this.groups.clear();
    return out;
  }
}

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Flat ribbon along a polyline on the ground (closed or open). */
export function ribbon(points: THREE.Vector3[], width: number, y: number, closed: boolean): THREE.BufferGeometry {
  const n = points.length;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const prev = points[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const next = points[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let tx = next.x - prev.x;
    let tz = next.z - prev.z;
    const len = Math.hypot(tx, tz) || 1;
    tx /= len;
    tz /= len;
    const nx = -tz * (width / 2);
    const nz = tx * (width / 2);
    pos.push(points[i].x + nx, y, points[i].z + nz, points[i].x - nx, y, points[i].z - nz);
  }
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = ((i + 1) % n) * 2;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Ribbons are drawn on the ground; force normals straight up regardless of winding.
  const nrm = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
  return g;
}

/** Five-point star outline, for the completed pennant. */
export function starShape(outer: number, inner: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

/** Free GPU memory for everything under `root`. */
export function disposeTree(root: THREE.Object3D): void {
  const seen = new Set<unknown>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry && !seen.has(mesh.geometry)) {
      seen.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
    for (const m of mats) {
      if (seen.has(m)) continue;
      seen.add(m);
      for (const v of Object.values(m)) if (v instanceof THREE.Texture && !seen.has(v)) {
        seen.add(v);
        v.dispose();
      }
      m.dispose();
    }
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
}

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
