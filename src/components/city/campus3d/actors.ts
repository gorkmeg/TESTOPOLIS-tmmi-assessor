/**
 * Campus life: a handful of cars on the ring road and pedestrians on the sidewalks and
 * plaza. Everything is instanced; positions are a pure function of time so the scene
 * can freeze (reduced motion) without any state to reset.
 */
import * as THREE from "three";
import { PALETTE, flat } from "./kit";
import { ROAD_WIDTH, makeRng } from "./layout";

interface Path {
  pts: THREE.Vector3[];
  len: number;
  cum: number[];
}

function makePath(pts: THREE.Vector3[]): Path {
  const cum = [0];
  for (let i = 1; i <= pts.length; i++) cum.push(cum[i - 1] + pts[i - 1].distanceTo(pts[i % pts.length]));
  return { pts, len: cum[pts.length], cum };
}

/** Offset a closed polyline sideways (positive = to the right of travel). */
function offsetLoop(pts: THREE.Vector3[], off: number): THREE.Vector3[] {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    const tx = b.x - a.x;
    const tz = b.z - a.z;
    const l = Math.hypot(tx, tz) || 1;
    return new THREE.Vector3(p.x + (-tz / l) * off, 0, p.z + (tx / l) * off);
  });
}

function sample(path: Path, dist: number, out: THREE.Vector3, dir: THREE.Vector3): void {
  const d = ((dist % path.len) + path.len) % path.len;
  let lo = 0;
  let hi = path.pts.length;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (path.cum[mid] <= d) lo = mid;
    else hi = mid;
  }
  const a = path.pts[lo];
  const b = path.pts[(lo + 1) % path.pts.length];
  const t = (d - path.cum[lo]) / (path.cum[lo + 1] - path.cum[lo] || 1);
  out.lerpVectors(a, b, t);
  dir.subVectors(b, a).normalize();
}

interface Car {
  path: Path;
  start: number;
  speed: number;
  sign: 1 | -1;
}
interface Walker {
  path: Path;
  start: number;
  speed: number;
  sign: 1 | -1;
  scale: number;
  phase: number;
}

export class Actors {
  readonly group = new THREE.Group();
  private cars: Car[] = [];
  private walkers: Walker[] = [];
  private carBody: THREE.InstancedMesh;
  private carCabin: THREE.InstancedMesh;
  private carWheels: THREE.InstancedMesh;
  private carShadow: THREE.InstancedMesh;
  private pBody: THREE.InstancedMesh;
  private pHead: THREE.InstancedMesh;
  private pLegs: THREE.InstancedMesh;
  private d = new THREE.Object3D();
  private p = new THREE.Vector3();
  private dir = new THREE.Vector3();

  constructor(ring: THREE.Vector3[]) {
    const rng = makeRng(77);
    const lane = ROAD_WIDTH / 4;
    // Right-hand traffic: the clockwise lane and the counter-clockwise lane.
    const laneA = makePath(offsetLoop(ring, lane));
    const laneB = makePath(offsetLoop([...ring].reverse(), lane));
    for (let i = 0; i < 3; i++) this.cars.push({ path: laneA, start: (laneA.len / 3) * i, speed: 6.5, sign: 1 });
    for (let i = 0; i < 2; i++) this.cars.push({ path: laneB, start: (laneB.len / 2) * i + 20, speed: 5.5, sign: 1 });

    const walkOut = makePath(offsetLoop(ring, ROAD_WIDTH / 2 + 1.4));
    const walkIn = makePath(offsetLoop(ring, -(ROAD_WIDTH / 2 + 1.4)));
    const plaza = makePath(Array.from({ length: 48 }, (_, i) => new THREE.Vector3(Math.cos((i / 48) * Math.PI * 2) * 7.4, 0, Math.sin((i / 48) * Math.PI * 2) * 7.4)));
    const paths = [walkOut, walkOut, walkOut, walkOut, walkIn, walkIn, walkIn, plaza, plaza, plaza];
    paths.forEach((path) =>
      this.walkers.push({ path, start: rng() * path.len, speed: 1.1 + rng() * 0.5, sign: rng() > 0.5 ? 1 : -1, scale: 0.9 + rng() * 0.2, phase: rng() * 6 }),
    );

    const carCols = [PALETTE.coral, PALETTE.teal, "#FBFAF6", "#2F6FD6", PALETTE.sun];
    const nc = this.cars.length;
    const bodyGeo = new THREE.BoxGeometry(2.1, 1, 4);
    bodyGeo.translate(0, 0.9, 0);
    const cabinGeo = new THREE.BoxGeometry(1.8, 0.85, 2.1);
    cabinGeo.translate(0, 1.82, -0.25);
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.35, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    const shadowGeo = new THREE.PlaneGeometry(2.6, 4.6);
    shadowGeo.rotateX(-Math.PI / 2);
    this.carBody = new THREE.InstancedMesh(bodyGeo, flat("#ffffff", { roughness: 0.5 }), nc);
    this.carCabin = new THREE.InstancedMesh(cabinGeo, flat("#DCE9F5", { roughness: 0.3 }), nc);
    this.carWheels = new THREE.InstancedMesh(wheelGeo, flat("#26324A"), nc * 4);
    this.carShadow = new THREE.InstancedMesh(shadowGeo, new THREE.MeshBasicMaterial({ color: "#6B6450", transparent: true, opacity: 0.22, depthWrite: false }), nc);
    const c = new THREE.Color();
    for (let i = 0; i < nc; i++) this.carBody.setColorAt(i, c.set(carCols[i % carCols.length]));

    const n = this.walkers.length;
    const shirt = [PALETTE.coral, PALETTE.teal, PALETTE.purple, PALETTE.sun, "#2F6FD6", "#FBFAF6", "#E58FA5", "#8DB474"];
    const skin = ["#F1C7A5", "#E0AC85", "#C68863", "#8D5A3B", "#F6D5BD"];
    const pants = ["#14213D", "#3D4A66", "#5C677D", "#6B4F3A"];
    const torso = new THREE.BoxGeometry(0.85, 1.05, 0.55);
    torso.translate(0, 1.55, 0);
    const head = new THREE.IcosahedronGeometry(0.42, 1);
    head.translate(0, 2.4, 0);
    const leg = new THREE.BoxGeometry(0.3, 1, 0.34);
    leg.translate(0, -0.5, 0);
    this.pBody = new THREE.InstancedMesh(torso, flat("#ffffff"), n);
    this.pHead = new THREE.InstancedMesh(head, flat("#ffffff"), n);
    this.pLegs = new THREE.InstancedMesh(leg, flat("#ffffff"), n * 2);
    for (let i = 0; i < n; i++) {
      this.pBody.setColorAt(i, c.set(shirt[i % shirt.length]));
      this.pHead.setColorAt(i, c.set(skin[Math.floor(rng() * skin.length)]));
      const pc = pants[Math.floor(rng() * pants.length)];
      this.pLegs.setColorAt(i * 2, c.set(pc));
      this.pLegs.setColorAt(i * 2 + 1, c.set(pc));
    }
    for (const m of [this.carBody, this.carCabin, this.carWheels, this.carShadow, this.pBody, this.pHead, this.pLegs]) {
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      m.receiveShadow = m !== this.carShadow;
      this.group.add(m);
    }
    this.update(0);
  }

  update(t: number): void {
    const { d, p, dir } = this;
    this.cars.forEach((car, i) => {
      sample(car.path, car.start + t * car.speed, p, dir);
      const yaw = Math.atan2(dir.x, dir.z);
      d.position.copy(p);
      d.position.y = 0.08;
      d.rotation.set(0, yaw, 0);
      d.scale.setScalar(1);
      d.updateMatrix();
      this.carBody.setMatrixAt(i, d.matrix);
      this.carCabin.setMatrixAt(i, d.matrix);
      d.position.set(p.x + 0.5, 0.11, p.z - 0.4);
      d.updateMatrix();
      this.carShadow.setMatrixAt(i, d.matrix);
      const roll = (t * car.speed) / 0.42;
      let w = 0;
      for (const sx of [-1, 1])
        for (const sz of [-1.25, 1.25]) {
          const cos = Math.cos(yaw);
          const sin = Math.sin(yaw);
          const lx = sx * 1.05;
          d.position.set(p.x + lx * cos + sz * sin, 0.5, p.z - lx * sin + sz * cos);
          d.rotation.set(roll, yaw, 0, "YXZ");
          d.updateMatrix();
          this.carWheels.setMatrixAt(i * 4 + w++, d.matrix);
        }
      d.rotation.order = "XYZ";
    });
    this.walkers.forEach((wk, i) => {
      const dist = wk.start + wk.sign * t * wk.speed;
      sample(wk.path, dist, p, dir);
      if (wk.sign < 0) dir.negate();
      const yaw = Math.atan2(dir.x, dir.z);
      const ph = t * 7 * wk.speed + wk.phase;
      const bob = Math.abs(Math.sin(ph)) * 0.12;
      const s = wk.scale;
      d.rotation.set(0, yaw, 0);
      d.scale.setScalar(s);
      d.position.set(p.x, 0.1 + bob, p.z);
      d.updateMatrix();
      this.pBody.setMatrixAt(i, d.matrix);
      this.pHead.setMatrixAt(i, d.matrix);
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      for (const side of [-1, 1]) {
        const lx = side * 0.2 * s;
        d.position.set(p.x + lx * cos, 0.1 + 1.05 * s + bob, p.z - lx * sin);
        d.rotation.set(Math.sin(ph) * 0.6 * side, yaw, 0, "YXZ");
        d.updateMatrix();
        this.pLegs.setMatrixAt(i * 2 + (side > 0 ? 1 : 0), d.matrix);
      }
      d.rotation.order = "XYZ";
    });
    for (const m of [this.carBody, this.carCabin, this.carWheels, this.carShadow, this.pBody, this.pHead, this.pLegs]) m.instanceMatrix.needsUpdate = true;
  }
}
