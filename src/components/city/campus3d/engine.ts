/**
 * TESTOPOLIS campus renderer. Imported lazily (dynamic import) by Campus3D so three.js
 * only loads on the campus screen.
 *
 * Camera: orthographic, classic isometric (30 deg elevation, 45 deg yaw). The view is
 * described by a ground target and a scale in pixels per world unit, which makes panning
 * and fit-to-screen exact. Status visuals are driven by eased per-building values.
 */
import * as THREE from "three";
import type { BuildingId } from "@/types/game";
import { Actors } from "./actors";
import { buildBuilding, disposeShared, type BuildingRig } from "./buildings";
import { PALETTE, disposeTree, easeInOut, easeOutBack, flat } from "./kit";
import { CAMPUS_ORDER, SLOTS, type CampusStatus } from "./layout";
import { buildWorld } from "./world";

export type { CampusStatus };

export interface ScreenRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CampusEngineOptions {
  canvas: HTMLCanvasElement;
  accents: Record<BuildingId, string>;
  /** Statuses the learner saw last time; the scene starts here and animates to `statuses`. */
  initialStatuses: Record<BuildingId, CampusStatus>;
  statuses: Record<BuildingId, CampusStatus>;
  selected: BuildingId | null;
  reducedMotion: boolean;
  onProject: (rects: Record<BuildingId, ScreenRect>) => void;
}

const EL = (30 * Math.PI) / 180;
const YAW = Math.PI / 4;
const CAM_DIST = 220;
const CAM_DIR = new THREE.Vector3();
const RIGHT = new THREE.Vector3();
const UP_GROUND = new THREE.Vector3();
/** Camera basis for a yaw angle (the camera sits at +sin/+cos of yaw, looking back at the target). */
function setBasis(yaw: number): void {
  CAM_DIR.set(Math.cos(EL) * Math.sin(yaw), Math.sin(EL), Math.cos(EL) * Math.cos(yaw));
  RIGHT.set(Math.cos(yaw), 0, -Math.sin(yaw));
  UP_GROUND.set(-Math.sin(yaw), 0, -Math.cos(yaw));
}
setBasis(YAW);
const HOME = new THREE.Vector3(-2.5, 0, -2.5);
const PAN_LIMIT = 95;
const FLY_SECONDS = 0.8;

interface Levels {
  color: number;
  scaffold: number;
  crane: number;
  lit: number;
}
const TARGET: Record<CampusStatus, Levels> = {
  locked: { color: 0, scaffold: 1, crane: 1, lit: 0 },
  available: { color: 0.62, scaffold: 1, crane: 0, lit: 0 },
  in_progress: { color: 0.82, scaffold: 1, crane: 0, lit: 0 },
  completed: { color: 1, scaffold: 0, crane: 0, lit: 1 },
};

interface BState {
  rig: BuildingRig;
  status: CampusStatus;
  now: Levels;
  pin: THREE.Group;
  pulse: THREE.Mesh;
}

interface Particle {
  alive: boolean;
  p: THREE.Vector3;
  v: THREE.Vector3;
  r: THREE.Euler;
  life: number;
}

export class CampusEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 900);
  private target = HOME.clone();
  private ppu = 10;
  private width = 1;
  private insetTop = 0;
  private insetBottom = 0;
  private height = 1;
  private fly: { fromT: THREE.Vector3; toT: THREE.Vector3; fromP: number; toP: number; fromY: number; toY: number; t: number } | null = null;
  private yaw = YAW;
  private buildings = new Map<BuildingId, BState>();
  private actors: Actors;
  private lampMat: THREE.MeshStandardMaterial;
  private selRing: THREE.Mesh;
  private selected: BuildingId | null;
  private reduced: boolean;
  private raf = 0;
  private last = 0;
  private clock = 0;
  private dirty = true;
  private camMoved = true;
  private particles: Particle[] = [];
  private confetti: THREE.InstancedMesh;
  private onProject: CampusEngineOptions["onProject"];
  private resizeObs: ResizeObserver;
  private disposed = false;
  private tmp = new THREE.Vector3();
  private ray = new THREE.Raycaster();
  private ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  constructor(opts: CampusEngineOptions) {
    this.reduced = opts.reducedMotion;
    this.selected = opts.selected;
    this.onProject = opts.onProject;

    const r = new THREE.WebGLRenderer({ canvas: opts.canvas, antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.shadowMap.enabled = true;
    // three r187 removed PCFSoftShadowMap; PCF with a blur radius gives the soft edge.
    r.shadowMap.type = THREE.PCFShadowMap;
    r.shadowMap.autoUpdate = false;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.0;
    this.renderer = r;

    const s = this.scene;
    s.background = new THREE.Color(PALETTE.fog);
    s.fog = new THREE.Fog(PALETTE.fog, CAM_DIST + 8, CAM_DIST + 125);

    const hemi = new THREE.HemisphereLight("#D6E8FA", "#B4BE97", 1.15);
    s.add(hemi);
    const sun = new THREE.DirectionalLight("#FFD9A0", 3.1);
    // from screen upper-left, ~38 deg above the horizon
    const elev = (38 * Math.PI) / 180;
    sun.position.set(-0.8 * Math.cos(elev), Math.sin(elev), 0.6 * Math.cos(elev)).multiplyScalar(120);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -75;
    sc.right = 75;
    sc.top = 75;
    sc.bottom = -75;
    sc.near = 10;
    sc.far = 300;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.04;
    sun.shadow.radius = 4;
    sun.shadow.blurSamples = 12;
    s.add(sun, sun.target);

    const world = buildWorld();
    s.add(world.group);
    this.lampMat = world.lampMat;
    this.actors = new Actors(world.ring);
    s.add(this.actors.group);

    // selection ring (shared) and per-building markers
    const ringGeo = new THREE.RingGeometry(0.86, 1, 48);
    ringGeo.rotateX(-Math.PI / 2);
    this.selRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: PALETTE.sun, transparent: true, opacity: 0.95, depthWrite: false }));
    this.selRing.renderOrder = 2;
    s.add(this.selRing);

    for (const id of CAMPUS_ORDER) {
      const slot = SLOTS[id];
      const rig = buildBuilding(id, opts.accents[id], slot);
      s.add(rig.root);
      const pin = this.makePin();
      pin.position.set(slot.x, slot.height + 6, slot.z);
      s.add(pin);
      const pulse = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: PALETTE.purple, transparent: true, opacity: 0.8, depthWrite: false }));
      pulse.position.set(slot.x, 0.2, slot.z);
      pulse.renderOrder = 2;
      pulse.scale.setScalar(Math.max(slot.halfW, slot.halfD) + 2.6);
      s.add(pulse);
      const st = opts.initialStatuses[id];
      const b: BState = { rig, status: st, now: { ...TARGET[st] }, pin, pulse };
      this.buildings.set(id, b);
      this.applyLevels(b);
    }

    const cGeo = new THREE.BoxGeometry(0.5, 0.5, 0.12);
    this.confetti = new THREE.InstancedMesh(cGeo, new THREE.MeshBasicMaterial({ color: "#ffffff" }), 90);
    const cols = [PALETTE.sun, PALETTE.coral, PALETTE.teal, PALETTE.purple, PALETTE.sky];
    const c = new THREE.Color();
    for (let i = 0; i < 90; i++) {
      this.confetti.setColorAt(i, c.set(cols[i % cols.length]));
      this.particles.push({ alive: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), life: 0 });
    }
    this.confetti.count = 0;
    this.confetti.frustumCulled = false;
    s.add(this.confetti);

    const parent = opts.canvas.parentElement ?? opts.canvas;
    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(parent);
    this.resize();
    this.ppu = this.overviewPpu();
    this.updateCamera();
    this.renderer.shadowMap.needsUpdate = true;

    this.setStatuses(opts.statuses);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.start();
  }

  /* ------------------------------------------------------------ public API */

  setStatuses(statuses: Record<BuildingId, CampusStatus>): void {
    for (const id of CAMPUS_ORDER) {
      const b = this.buildings.get(id);
      if (!b || b.status === statuses[id]) continue;
      const becameComplete = statuses[id] === "completed" && b.status !== "completed";
      b.status = statuses[id];
      if (this.reduced) {
        b.now = { ...TARGET[b.status] };
        this.applyLevels(b);
      } else if (becameComplete) this.burst(id);
    }
    this.dirty = true;
  }

  /** Screen space covered by HUD panels (px); the overview is centred in what is left. */
  setInsets(top: number, bottom: number): void {
    if (top === this.insetTop && bottom === this.insetBottom) return;
    const wasOverview = !this.fly && Math.abs(this.ppu - this.overviewPpu()) < 0.01 && this.target.distanceTo(HOME) < 0.01;
    this.insetTop = top;
    this.insetBottom = bottom;
    if (wasOverview) this.ppu = this.overviewPpu();
    this.updateCamera();
  }

  setSelected(id: BuildingId | null): void {
    this.selected = id;
    this.dirty = true;
  }

  setReducedMotion(on: boolean): void {
    this.reduced = on;
    if (on) {
      for (const b of this.buildings.values()) {
        b.now = { ...TARGET[b.status] };
        this.applyLevels(b);
      }
      if (this.fly) {
        this.target.copy(this.fly.toT);
        this.ppu = this.fly.toP;
        this.yaw = this.fly.toY;
        this.fly = null;
        this.updateCamera();
      }
    }
    this.dirty = true;
  }

  focus(id: BuildingId): void {
    const s = SLOTS[id];
    const t = new THREE.Vector3(s.x, s.height * 0.4, s.z);
    this.flyTo(t, this.clampPpu(this.overviewPpu() * (s.height > 20 ? 1.8 : 2.2)));
  }

  /** Back to the overview: home target, fitting zoom and the default yaw. */
  overview(): void {
    const turns = Math.round((this.yaw - YAW) / (Math.PI * 2));
    this.flyTo(HOME.clone(), this.overviewPpu(), YAW + turns * Math.PI * 2);
  }

  /** Rotate the view around the current target. Animated steps unless reduced motion or `instant`. */
  rotateBy(delta: number, instant = false): void {
    if (instant || this.reduced) {
      const base = this.fly ? this.fly.toY : this.yaw;
      this.fly = null;
      this.yaw = base + delta;
      this.updateCamera();
      return;
    }
    const from = this.fly ? this.fly.toY : this.yaw;
    // snap animated steps to the 45 deg grid so Q/E always land on an iso angle
    const step = Math.PI / 4;
    const to = Math.round((from + delta) / step) * step;
    this.flyTo(this.fly ? this.fly.toT.clone() : this.target.clone(), this.fly ? this.fly.toP : this.ppu, to);
  }

  /** Pan by a screen-pixel delta (drag). */
  panBy(dx: number, dy: number): void {
    this.fly = null;
    this.target.addScaledVector(RIGHT, -dx / this.ppu);
    this.target.addScaledVector(UP_GROUND, dy / (this.ppu * Math.sin(EL)));
    this.clampTarget();
    this.updateCamera();
  }

  /** Zoom by a factor around a screen point (defaults to the centre). */
  zoomBy(factor: number, px = this.width / 2, py = this.height / 2): void {
    this.fly = null;
    const before = this.groundAt(px, py);
    this.ppu = this.clampPpu(this.ppu * factor);
    this.updateCamera();
    const after = this.groundAt(px, py);
    if (before && after) {
      this.target.add(before.sub(after));
      this.clampTarget();
      this.updateCamera();
    }
  }

  zoomLimits(): { canIn: boolean; canOut: boolean } {
    const [lo, hi] = this.ppuRange();
    return { canIn: this.ppu < hi - 0.01, canOut: this.ppu > lo + 0.01 };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.resizeObs.disconnect();
    disposeTree(this.scene);
    disposeShared();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /* ------------------------------------------------------------ camera */

  private ppuRange(): [number, number] {
    const base = this.overviewPpu();
    return [base * 0.7, Math.max(base * 3.4, 18)];
  }

  private clampPpu(p: number): number {
    const [lo, hi] = this.ppuRange();
    return Math.min(hi, Math.max(lo, p));
  }

  private overviewPpu(): number {
    // Fit the ring of buildings (about 104 x 72 world units on screen), but keep buildings
    // legible on phones — there the learner pans.
    const h = Math.max(200, this.height - this.insetTop - this.insetBottom);
    return Math.max(4.4, Math.min(this.width / 132, h / 64));
  }

  private clampTarget(): void {
    const r = Math.hypot(this.target.x, this.target.z);
    if (r > PAN_LIMIT) {
      this.target.x *= PAN_LIMIT / r;
      this.target.z *= PAN_LIMIT / r;
    }
  }

  private flyTo(t: THREE.Vector3, p: number, yaw = this.fly ? this.fly.toY : this.yaw): void {
    if (this.reduced) {
      this.fly = null;
      this.target.copy(t);
      this.ppu = p;
      this.yaw = yaw;
      this.updateCamera();
      return;
    }
    this.fly = { fromT: this.target.clone(), toT: t, fromP: this.ppu, toP: p, fromY: this.yaw, toY: yaw, t: 0 };
    this.dirty = true;
  }

  private updateCamera(): void {
    const cam = this.camera;
    const hw = this.width / (2 * this.ppu);
    const hh = this.height / (2 * this.ppu);
    cam.left = -hw;
    cam.right = hw;
    // Shift the frame so the target sits in the middle of the area the HUD leaves free.
    const off = (this.insetTop - this.insetBottom) / 2 / this.ppu;
    cam.top = hh + off;
    cam.bottom = -hh + off;
    setBasis(this.yaw);
    cam.position.copy(this.target).addScaledVector(CAM_DIR, CAM_DIST);
    cam.lookAt(this.target);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    this.camMoved = true;
    this.dirty = true;
  }

  private groundAt(px: number, py: number): THREE.Vector3 | null {
    const ndc = new THREE.Vector2((px / this.width) * 2 - 1, -(py / this.height) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    return this.ray.ray.intersectPlane(this.ground, new THREE.Vector3());
  }

  private resize(): void {
    const el = this.renderer.domElement.parentElement ?? this.renderer.domElement;
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    if (w === this.width && h === this.height) return;
    const wasOverview = Math.abs(this.ppu - this.overviewPpu()) < 0.01;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    if (wasOverview) this.ppu = this.overviewPpu();
    this.ppu = this.clampPpu(this.ppu);
    this.updateCamera();
  }

  /* ------------------------------------------------------------ status visuals */

  private makePin(): THREE.Group {
    const g = new THREE.Group();
    const body = flat(PALETTE.sun, { roughness: 0.5, emissive: PALETTE.sun, emissiveIntensity: 0.25 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3.2, 12), body);
    cone.rotation.x = Math.PI;
    cone.position.y = 1.6;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1.55, 14, 10), body);
    ball.position.y = 3.6;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), flat(PALETTE.navy));
    dot.position.set(0, 3.6, 0);
    dot.scale.set(1, 1, 1);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.2, 6, 18), flat(PALETTE.paper2));
    ring.position.y = 3.6;
    ring.rotation.y = YAW;
    g.add(cone, ball, ring);
    g.visible = false;
    return g;
  }

  private applyLevels(b: BState): void {
    const { rig, now } = b;
    for (const bl of rig.blends) bl.mat.color.lerpColors(bl.from, bl.to, now.color);
    rig.windowMat.emissiveIntensity = now.lit * 1.7;
    rig.windowMat.color.set(now.lit > 0.5 ? "#4A5F78" : "#36506E");
    if (rig.signMat) rig.signMat.emissiveIntensity = 0.3 + now.lit * 0.9;

    const sv = now.scaffold;
    rig.scaffold.visible = sv > 0.01;
    rig.scaffold.position.y = -(1 - sv) * rig.scaffoldHeight * 0.6;
    for (const m of rig.scaffoldMats) {
      const fading = sv < 0.999;
      if (m.transparent !== fading) {
        m.transparent = fading;
        m.needsUpdate = true;
      }
      m.opacity = sv;
    }
    rig.crane.visible = now.crane > 0.01;
    rig.crane.scale.set(1, Math.max(0.01, now.crane), 1);

    rig.star.visible = now.lit > 0.01;
    rig.star.scale.setScalar(Math.max(0.01, easeOutBack(Math.min(1, now.lit))));
    rig.flag.visible = b.status === "in_progress";
    b.pin.visible = b.status === "available";
    b.pulse.visible = b.status === "in_progress";
  }

  private stepLevels(b: BState, dt: number): boolean {
    const goal = TARGET[b.status];
    let moving = false;
    for (const k of ["color", "scaffold", "crane", "lit"] as const) {
      const diff = goal[k] - b.now[k];
      if (Math.abs(diff) < 1e-3) {
        b.now[k] = goal[k];
        continue;
      }
      const step = dt * (k === "lit" ? 0.9 : 1.1);
      b.now[k] += Math.sign(diff) * Math.min(Math.abs(diff), step);
      moving = true;
    }
    this.applyLevels(b);
    return moving;
  }

  private burst(id: BuildingId): void {
    const s = SLOTS[id];
    let n = 0;
    for (const p of this.particles) {
      if (p.alive || n >= 45) continue;
      n++;
      p.alive = true;
      p.life = 1.6 + Math.random() * 0.8;
      p.p.set(s.x + (Math.random() - 0.5) * 4, s.height + 2, s.z + (Math.random() - 0.5) * 4);
      const a = Math.random() * Math.PI * 2;
      const sp = 4 + Math.random() * 6;
      p.v.set(Math.cos(a) * sp, 10 + Math.random() * 8, Math.sin(a) * sp);
      p.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    }
  }

  private stepParticles(dt: number): boolean {
    const d = new THREE.Object3D();
    let i = 0;
    for (const p of this.particles) {
      if (!p.alive) continue;
      p.life -= dt;
      if (p.life <= 0 || p.p.y < 0) {
        p.alive = false;
        continue;
      }
      p.v.y -= 18 * dt;
      p.v.multiplyScalar(1 - dt * 0.8);
      p.p.addScaledVector(p.v, dt);
      p.r.x += dt * 6;
      p.r.y += dt * 4;
      d.position.copy(p.p);
      d.rotation.copy(p.r);
      d.updateMatrix();
      this.confetti.setMatrixAt(i++, d.matrix);
    }
    this.confetti.count = i;
    this.confetti.instanceMatrix.needsUpdate = true;
    return i > 0;
  }

  /* ------------------------------------------------------------ loop */

  private onVisibility = () => {
    if (document.hidden) cancelAnimationFrame(this.raf);
    else this.start();
  };

  private start(): void {
    if (this.disposed) return;
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    this.dirty = true;
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    let active = false;

    if (this.fly) {
      this.fly.t = Math.min(1, this.fly.t + dt / FLY_SECONDS);
      const k = easeInOut(this.fly.t);
      this.target.lerpVectors(this.fly.fromT, this.fly.toT, k);
      this.ppu = this.fly.fromP + (this.fly.toP - this.fly.fromP) * k;
      this.yaw = this.fly.fromY + (this.fly.toY - this.fly.fromY) * k;
      this.updateCamera();
      if (this.fly.t >= 1) this.fly = null;
      active = true;
    }

    if (!this.reduced) {
      this.clock += dt;
      for (const b of this.buildings.values()) if (this.stepLevels(b, dt)) active = true;
      if (this.stepParticles(dt)) active = true;
      this.ambient(this.clock);
      active = true;
    }

    // selection ring follows the selected building
    const sel = this.selected ? SLOTS[this.selected] : null;
    this.selRing.visible = !!sel;
    if (sel) {
      const rad = Math.max(sel.halfW, sel.halfD) + 3.2;
      const pulse = this.reduced ? 1 : 1 + Math.sin(this.clock * 3) * 0.025;
      this.selRing.position.set(sel.x, 0.22, sel.z);
      this.selRing.scale.setScalar(rad * pulse);
    }

    let done = 0;
    for (const b of this.buildings.values()) if (b.status === "completed") done++;
    this.lampMat.emissiveIntensity = 0.15 + done * 0.12;

    if (active || this.dirty) {
      this.renderer.render(this.scene, this.camera);
      this.dirty = false;
    }
    if (this.camMoved) {
      this.camMoved = false;
      this.project();
    }
  };

  private ambient(t: number): void {
    this.actors.update(t);
    for (const [id, b] of this.buildings) {
      const slot = SLOTS[id];
      if (b.rig.crane.visible) b.rig.craneHead.rotation.y = slot.chapter * 1.3 + t * 0.18;
      if (b.pin.visible) {
        b.pin.position.y = slot.height + 6 + Math.abs(Math.sin(t * 2.4)) * 1.6;
        b.pin.rotation.y = t * 1.2;
      }
      if (b.pulse.visible) {
        const f = (t * 0.6) % 1;
        const base = Math.max(slot.halfW, slot.halfD) + 2;
        b.pulse.scale.setScalar(base * (1 + f * 0.5));
        (b.pulse.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - f);
      }
      if (b.rig.flag.visible) b.rig.flagCloth.rotation.z = Math.sin(t * 3 + slot.chapter) * 0.08;
    }
  }

  private project(): void {
    const rects = {} as Record<BuildingId, ScreenRect>;
    const v = this.tmp;
    for (const id of CAMPUS_ORDER) {
      const s = SLOTS[id];
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      const cos = Math.cos(s.rotY);
      const sin = Math.sin(s.rotY);
      for (const lx of [-s.halfW, s.halfW])
        for (const lz of [-s.halfD, s.halfD])
          // include headroom for the status pin / star so name tags sit above them
          for (const y of [0, s.height + 10]) {
            v.set(s.x + lx * cos + lz * sin, y, s.z - lx * sin + lz * cos).project(this.camera);
            const px = (v.x * 0.5 + 0.5) * this.width;
            const py = (-v.y * 0.5 + 0.5) * this.height;
            minX = Math.min(minX, px);
            maxX = Math.max(maxX, px);
            minY = Math.min(minY, py);
            maxY = Math.max(maxY, py);
          }
      rects[id] = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    }
    this.onProject(rects);
  }
}
