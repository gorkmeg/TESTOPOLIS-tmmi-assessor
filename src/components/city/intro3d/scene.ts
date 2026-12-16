/**
 * TESTOPOLIS intro scene: a warm close-up of the NOVA campus entrance with chunky
 * TESTOPOLIS letters lying on the plaza, Alex standing beside them and a small QA drone
 * scanning the letters. Loaded lazily by IntroScene3D.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Batcher, canvasTexture, disposeTree, flat } from "../campus3d/kit";
import { makeRng } from "../campus3d/layout";

const aspect0 = (w: number, h: number) => w / h;

const WARM = {
  ground: "#E9A04B",
  tileA: "#F2B862",
  tileB: "#EDAA55",
  tileC: "#F5C374",
  fog: "#F4CB92",
  letter: "#FFF7EA",
  letterSide: "#F7E6CB",
  coral: "#E8634A",
  teal: "#159A8C",
  water: "#2BB3A3",
  navy: "#14213D",
  yellow: "#F2B640",
  leaf: ["#7DB356", "#92C25A", "#6AA650", "#A5CB5E"],
  grass: ["#A9C64C", "#B9CF55", "#95BB45"],
  wood: "#C98A4B",
  woodDark: "#9E6634",
};

/* 3x5 pixel font for the letters we need. */
const FONT: Record<string, string[]> = {
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  E: ["###", "#..", "##.", "#..", "###"],
  S: ["###", "#..", "###", "..#", "###"],
  O: ["###", "#.#", "#.#", "#.#", "###"],
  P: ["###", "#.#", "###", "#..", "#.."],
  L: ["#..", "#..", "#..", "#..", "###"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
};
const CELL = 1.15;
const LETTER_H = 1.3;

/** Merge one word into a list of rounded "runs" (horizontal strokes) centred at the origin. */
function wordGeometry(word: string): { geo: THREE.BufferGeometry; width: number } {
  const geos: THREE.BufferGeometry[] = [];
  const cols = word.length * 4 - 1;
  const width = cols * CELL;
  let col = 0;
  for (const ch of word) {
    const rows = FONT[ch];
    rows.forEach((row, r) => {
      let c = 0;
      while (c < 3) {
        if (row[c] !== "#") {
          c++;
          continue;
        }
        let e = c;
        while (e + 1 < 3 && row[e + 1] === "#") e++;
        const len = e - c + 1;
        // vertical strokes: extend the run down while the column continues, for solid stems
        const g = new RoundedBoxGeometry(len * CELL + 0.02, LETTER_H, CELL + 0.06, 3, 0.26);
        g.translate(-width / 2 + (col + c + len / 2) * CELL, LETTER_H / 2, (r - 2) * CELL);
        geos.push(g);
        c = e + 1;
      }
    });
    col += 4;
  }
  const geo = mergeGeometries(geos, false) ?? new THREE.BufferGeometry();
  geos.forEach((g) => g.dispose());
  return { geo, width };
}

interface Layout {
  letters: THREE.Group;
  halfW: number;
  halfD: number;
  alex: THREE.Vector3;
  alexRot: number;
  fitW: number;
  fitD: number;
}

export class IntroScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 1, 500);
  private layouts: { wide: Layout; tall: Layout };
  private layout: Layout;
  private alex = new THREE.Group();
  private alexBody = new THREE.Group();
  private drone = new THREE.Group();
  private beam: THREE.Mesh;
  private scanSpot: THREE.Mesh;
  private droneRing: THREE.Mesh;
  private reduced: boolean;
  private raf = 0;
  private last = 0;
  private t = 0;
  private w = 1;
  private h = 1;
  private pointer = new THREE.Vector2();
  private sway = new THREE.Vector2();
  private disposed = false;
  private resizeObs: ResizeObserver;
  private dirty = true;

  constructor(canvas: HTMLCanvasElement, reducedMotion: boolean) {
    this.reduced = reducedMotion;
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NeutralToneMapping;
    this.renderer = r;

    const s = this.scene;
    s.background = new THREE.Color(WARM.fog);
    s.fog = new THREE.Fog(WARM.fog, 70, 190);
    s.add(new THREE.HemisphereLight("#FFE9C9", "#D9893A", 1.25));
    const sun = new THREE.DirectionalLight("#FFD9A0", 3.0);
    sun.position.set(-40, 55, 28);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -45;
    sc.right = 45;
    sc.top = 35;
    sc.bottom = -35;
    sc.near = 10;
    sc.far = 180;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 5;
    s.add(sun, sun.target);

    this.buildGround();
    this.layouts = { wide: this.buildLetters(["TESTOPOLIS"]), tall: this.buildLetters(["TESTO", "POLIS"]) };
    this.layout = this.layouts.wide;
    this.buildAlex();
    const { beam, spot, ring } = this.buildDrone();
    this.beam = beam;
    this.scanSpot = spot;
    this.droneRing = ring;
    this.buildProps();

    const parent = canvas.parentElement ?? canvas;
    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(parent);
    this.resize();
    window.addEventListener("pointermove", this.onPointer);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.start();
  }

  setReducedMotion(on: boolean): void {
    this.reduced = on;
    this.dirty = true;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("pointermove", this.onPointer);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.resizeObs.disconnect();
    disposeTree(this.scene);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /* ------------------------------------------------------------ build */

  private buildGround(): void {
    const s = this.scene;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), flat(WARM.ground, { flatShading: false }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    s.add(ground);

    // plaza tiles
    const rng = makeRng(5);
    const tile = new RoundedBoxGeometry(1.9, 0.3, 1.9, 2, 0.08);
    const spots: [number, number][] = [];
    for (let x = -29; x <= 29; x += 2) for (let z = -11; z <= 15; z += 2) spots.push([x, z]);
    const tiles = new THREE.InstancedMesh(tile, flat("#ffffff", { flatShading: false }), spots.length);
    const d = new THREE.Object3D();
    const c = new THREE.Color();
    const cols = [WARM.tileA, WARM.tileB, WARM.tileC];
    spots.forEach(([x, z], i) => {
      d.position.set(x, 0.02 + rng() * 0.05, z);
      d.updateMatrix();
      tiles.setMatrixAt(i, d.matrix);
      tiles.setColorAt(i, c.set(cols[Math.floor(rng() * cols.length)]));
    });
    tiles.receiveShadow = true;
    s.add(tiles);

    // road into the campus, behind the gate
    const B = new Batcher();
    const sand = flat("#F0C27A", { flatShading: false });
    B.box(sand, 9, 0.12, 160, 0, 0.06, -92);
    B.box(flat(WARM.coral), 9.6, 0.14, 0.5, 0, 0.07, -12.6);
    B.build(s, { cast: false, receive: true });
  }

  private buildLetters(words: string[]): Layout {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: WARM.letter, roughness: 0.55, metalness: 0 });
    const depth = 5 * CELL;
    const gap = 2.2;
    let halfW = 0;
    words.forEach((w, i) => {
      const { geo, width } = wordGeometry(w);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(0, 0.18, (i - (words.length - 1) / 2) * (depth + gap));
      // a slight playful scatter, as if the letters were dropped on the plaza
      mesh.rotation.y = (i % 2 ? 1 : -1) * 0.015;
      group.add(mesh);
      halfW = Math.max(halfW, width / 2);
    });
    const halfD = (words.length * depth + (words.length - 1) * gap) / 2;
    group.visible = false;
    this.scene.add(group);
    const tall = words.length > 1;
    return {
      letters: group,
      halfW,
      halfD,
      alex: tall ? new THREE.Vector3(halfW + 1.2, 0, halfD + 1.6) : new THREE.Vector3(halfW + 4.2, 0, 1.8),
      alexRot: tall ? -0.45 : -0.6,
      fitW: tall ? halfW * 2 + 9 : halfW * 2 + 22,
      fitD: tall ? halfD * 2 + 10 : halfD * 2 + 8,
    };
  }

  private buildAlex(): void {
    const g = this.alexBody;
    const skin = flat("#E2A97E", { flatShading: false, roughness: 0.7 });
    const jacket = flat(WARM.yellow, { roughness: 0.65 });
    const jacketDark = flat("#D99A23", { roughness: 0.7 });
    const navy = flat(WARM.navy, { roughness: 0.7 });
    const hair = flat("#3A2A22", { flatShading: false, roughness: 0.8 });
    const shirt = flat("#FBFAF6");
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
      return mesh;
    };
    // legs and shoes
    for (const sx of [-1, 1]) {
      add(new RoundedBoxGeometry(0.62, 1.5, 0.7, 2, 0.18), navy, sx * 0.4, 0.95, 0);
      add(new RoundedBoxGeometry(0.72, 0.38, 1.0, 2, 0.15), flat("#26324A"), sx * 0.4, 0.2, 0.12);
    }
    // jacket body with an open front
    add(new RoundedBoxGeometry(1.75, 1.85, 1.15, 3, 0.4), jacket, 0, 2.55, 0);
    add(new RoundedBoxGeometry(0.42, 1.5, 0.1, 2, 0.05), shirt, 0, 2.6, 0.56);
    add(new RoundedBoxGeometry(1.8, 0.22, 1.2, 2, 0.1), jacketDark, 0, 1.68, 0);
    // arms: the left hangs, the right holds the clipboard in front
    add(new RoundedBoxGeometry(0.5, 1.5, 0.55, 2, 0.22), jacket, -1.1, 2.45, 0, 0, 0, 0.12);
    add(new THREE.SphereGeometry(0.26, 10, 8), skin, -1.22, 1.62, 0);
    add(new RoundedBoxGeometry(0.5, 1.25, 0.55, 2, 0.22), jacket, 1.0, 2.55, 0.42, -0.95, 0, -0.2);
    add(new THREE.SphereGeometry(0.26, 10, 8), skin, 0.65, 2.2, 1.05);
    // clipboard
    const board = new THREE.Group();
    board.position.set(0.45, 2.45, 1.0);
    board.rotation.set(-0.55, 0, 0);
    const b1 = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.45, 0.1, 2, 0.04), flat(WARM.woodDark));
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.04), flat("#FFFFFF"));
    b2.position.set(0, -0.06, 0.06);
    const b3 = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.18, 0.12, 2, 0.04), flat("#8D97A8"));
    b3.position.set(0, 0.68, 0.06);
    const lines = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.05), flat(WARM.teal));
    lines.position.set(0, 0.2, 0.08);
    const lines2 = lines.clone();
    lines2.position.y = -0.1;
    const check = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.05), flat(WARM.coral));
    check.position.set(-0.12, -0.38, 0.08);
    board.add(b1, b2, b3, lines, lines2, check);
    board.traverse((o) => {
      o.castShadow = true;
    });
    g.add(board);
    // big toy head
    add(new THREE.CylinderGeometry(0.34, 0.4, 0.4, 10), skin, 0, 3.6, 0);
    const head = add(new THREE.SphereGeometry(1.08, 20, 16), skin, 0, 4.55, 0);
    head.scale.set(1, 0.96, 0.95);
    const cap = add(new THREE.SphereGeometry(1.14, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hair, 0, 4.62, -0.06, -0.28);
    cap.scale.set(1, 1, 0.98);
    add(new THREE.SphereGeometry(0.36, 10, 8), hair, 0.55, 5.25, 0.45);
    for (const sx of [-1, 1]) {
      add(new THREE.SphereGeometry(0.11, 8, 6), navy, sx * 0.36, 4.55, 0.98);
      add(new THREE.SphereGeometry(0.17, 8, 6), flat("#F09A86", { flatShading: false }), sx * 0.62, 4.28, 0.82);
    }
    add(new THREE.TorusGeometry(0.17, 0.045, 6, 12, Math.PI), navy, 0, 4.24, 1.0, 0, 0, Math.PI);
    // NOVA badge
    add(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12), flat(WARM.teal), -0.5, 3.0, 0.6, Math.PI / 2);

    // soft contact shadow
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), new THREE.MeshBasicMaterial({ color: "#A55A1E", transparent: true, opacity: 0.28, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.36;
    this.alex.add(blob, g);
    this.alex.scale.setScalar(1.55);
    this.scene.add(this.alex);
  }

  private buildDrone(): { beam: THREE.Mesh; spot: THREE.Mesh; ring: THREE.Mesh } {
    const d = this.drone;
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.8, 18, 14), flat("#FBFAF6", { flatShading: false, roughness: 0.4 }));
    shell.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.22, 20), flat(WARM.navy));
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.12, 8, 32),
      new THREE.MeshStandardMaterial({ color: WARM.teal, emissive: "#3FE0CC", emissiveIntensity: 1.2, roughness: 0.4 }),
    );
    ring.rotation.x = Math.PI / 2;
    // magnifying-lens eye, angled down toward the letters
    const lens = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 8, 20), flat(WARM.navy));
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshStandardMaterial({ color: "#BFF3EC", emissive: "#3FE0CC", emissiveIntensity: 0.9 }));
    glass.position.z = 0.01;
    lens.add(rim, glass);
    lens.position.set(0, -0.25, 0.74);
    lens.rotation.x = 0.5;
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.12), flat(WARM.navy));
      arm.position.set(sx * 1.6, 0.25, 0);
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14), flat("#8D97A8"));
      rotor.position.set(sx * 2.0, 0.38, 0);
      d.add(arm, rotor);
    }
    d.add(shell, band, ring, lens);
    d.scale.setScalar(1.35);

    // scanning beam: a soft additive cone from the drone down to the plaza
    const beamGeo = new THREE.ConeGeometry(1.6, 1, 24, 1, true);
    beamGeo.translate(0, -0.5, 0);
    const beam = new THREE.Mesh(
      beamGeo,
      new THREE.MeshBasicMaterial({ color: "#5FF0DC", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    );
    const spotTex = canvasTexture(128, 128, (g2, w, h) => {
      const gr = g2.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, "rgba(160,255,240,0.9)");
      gr.addColorStop(0.55, "rgba(90,240,220,0.45)");
      gr.addColorStop(0.8, "rgba(60,220,200,0.85)");
      gr.addColorStop(1, "rgba(60,220,200,0)");
      g2.fillStyle = gr;
      g2.fillRect(0, 0, w, h);
    });
    const spot = new THREE.Mesh(
      new THREE.CircleGeometry(1.9, 28),
      new THREE.MeshBasicMaterial({ map: spotTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    spot.rotation.x = -Math.PI / 2;
    this.scene.add(d, beam, spot);
    return { beam, spot, ring };
  }

  private buildProps(): void {
    const s = this.scene;
    const rng = makeRng(31);
    const B = new Batcher();

    // campus entrance gate with a NOVA sign
    const gateMat = flat(WARM.navy);
    const coral = flat(WARM.coral);
    for (const sx of [-1, 1]) {
      B.block(gateMat, 1.6, 6.5, 1.6, sx * 7.5, 0, -14);
      B.block(coral, 2.2, 0.6, 2.2, sx * 7.5, 0, -14);
      B.block(coral, 2.0, 0.5, 2.0, sx * 7.5, 6.5, -14);
    }
    B.block(gateMat, 17, 1.2, 1.4, 0, 7, -14);
    const signTex = canvasTexture(512, 128, (g, w, h) => {
      g.fillStyle = WARM.coral;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#FFF7EA";
      g.font = "800 66px system-ui, 'Segoe UI', sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("NOVA CAMPUS", w / 2, h / 2 + 4);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.75), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }));
    sign.position.set(0, 9.7, -13.9);
    const signBack = new THREE.Mesh(new RoundedBoxGeometry(11.6, 3.3, 0.5, 2, 0.15), gateMat);
    signBack.position.set(0, 9.7, -14.2);
    signBack.castShadow = true;
    s.add(sign, signBack);

    // distant warm campus blocks in the fog
    const blockMats = ["#F7D9AE", "#F2C996", "#EFBF8C", "#F9E2C0"].map((col) => flat(col));
    for (let i = 0; i < 26; i++) {
      const x = (rng() - 0.5) * 170;
      const z = -40 - rng() * 90;
      if (Math.abs(x) < 9) continue;
      const w = 8 + rng() * 10;
      const h = 6 + rng() * 22;
      B.block(blockMats[i % blockMats.length], w, h, 8 + rng() * 8, x, 0, z);
    }

    // crates by Alex
    const crate = flat(WARM.wood);
    const crateDark = flat(WARM.woodDark);
    const crateSpots: [number, number, number, number][] = [
      [31.5, 0, 6, 0.2],
      [33.6, 0, 5.4, -0.15],
      [32.5, 1.9, 5.8, 0.05],
      [-31.5, 0, -4, 0.3],
    ];
    for (const [x, y, z, ry] of crateSpots) {
      B.block(crate, 1.9, 1.9, 1.9, x, y, z, ry);
      B.block(crateDark, 2.0, 0.28, 2.0, x, y + 0.2, z, ry);
      B.block(crateDark, 2.0, 0.28, 2.0, x, y + 1.45, z, ry);
    }
    // benches
    const bench = flat(WARM.coral);
    B.block(bench, 4, 0.35, 1.2, -18, 0.75, 13.6);
    B.block(gateMat, 0.3, 0.75, 1, -19.6, 0, 13.6);
    B.block(gateMat, 0.3, 0.75, 1, -16.4, 0, 13.6);
    B.build(s, { cast: true, receive: true });

    // pond with teal water
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.6, 28), flat("#F7E2BE"));
    rim.position.set(-40, 0.3, 9);
    rim.receiveShadow = true;
    const water = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 0.66, 28), new THREE.MeshStandardMaterial({ color: WARM.water, roughness: 0.15, metalness: 0.1 }));
    water.position.set(-40, 0.32, 9);
    s.add(rim, water);

    // glowing lanterns around the plaza
    const lanternSpots: [number, number][] = [
      [-24, 13.5], [-8, 14.5], [8, 14.5], [24, 13.5], [-26, -9.5], [26, -9.5], [-10.5, -13], [10.5, -13],
    ];
    const postGeo = new THREE.CylinderGeometry(0.16, 0.2, 3.6, 8);
    postGeo.translate(0, 1.8, 0);
    const lampGeo = new RoundedBoxGeometry(0.9, 1.1, 0.9, 2, 0.18);
    lampGeo.translate(0, 4.1, 0);
    const capGeo = new THREE.ConeGeometry(0.75, 0.5, 4);
    capGeo.rotateY(Math.PI / 4);
    capGeo.translate(0, 4.9, 0);
    const posts = new THREE.InstancedMesh(postGeo, gateMat, lanternSpots.length);
    const lamps = new THREE.InstancedMesh(lampGeo, new THREE.MeshStandardMaterial({ color: "#FFE3A3", emissive: "#FFB347", emissiveIntensity: 1.6 }), lanternSpots.length);
    const caps = new THREE.InstancedMesh(capGeo, coral, lanternSpots.length);
    const glowTex = canvasTexture(128, 128, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, "rgba(255,214,140,0.85)");
      gr.addColorStop(0.4, "rgba(255,190,110,0.3)");
      gr.addColorStop(1, "rgba(255,180,100,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    });
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const d = new THREE.Object3D();
    lanternSpots.forEach(([x, z], i) => {
      d.position.set(x, 0, z);
      d.updateMatrix();
      posts.setMatrixAt(i, d.matrix);
      lamps.setMatrixAt(i, d.matrix);
      caps.setMatrixAt(i, d.matrix);
      const glow = new THREE.Sprite(glowMat);
      glow.position.set(x, 4.1, z);
      glow.scale.set(4.5, 4.5, 1);
      s.add(glow);
    });
    posts.castShadow = true;
    caps.castShadow = true;
    s.add(posts, lamps, caps);

    // fluffy low-poly trees
    const trees: [number, number, number][] = [];
    const tryTree = (x: number, z: number, sc: number) => {
      if (Math.abs(x) < 31 && z > -16 && z < 17) return;
      if (Math.abs(x) < 7 && z < -10) return;
      if (Math.hypot(x + 40, z - 9) < 9) return;
      if (trees.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 4.2)) return;
      trees.push([x, z, sc]);
    };
    for (let i = 0; i < 260; i++) tryTree((rng() - 0.5) * 150, -70 + rng() * 105, 0.8 + rng() * 0.7);
    const trunkGeo = new THREE.CylinderGeometry(0.35, 0.5, 2.4, 7);
    trunkGeo.translate(0, 1.2, 0);
    const puffs = [
      [0, 3.6, 0, 1.9],
      [1.1, 3.1, 0.4, 1.3],
      [-1.0, 3.2, -0.3, 1.4],
      [0.2, 4.6, -0.2, 1.3],
    ].map(([x, y, z, r]) => {
      const g = new THREE.IcosahedronGeometry(r, 1);
      g.translate(x, y, z);
      return g;
    });
    const crownGeo = mergeGeometries(puffs, false) ?? new THREE.BufferGeometry();
    puffs.forEach((g) => g.dispose());
    const trunks = new THREE.InstancedMesh(trunkGeo, flat("#8A5A35"), trees.length);
    const crowns = new THREE.InstancedMesh(crownGeo, flat("#ffffff"), trees.length);
    const c = new THREE.Color();
    trees.forEach(([x, z, sc], i) => {
      d.position.set(x, 0, z);
      d.rotation.set(0, rng() * Math.PI * 2, 0);
      d.scale.setScalar(sc);
      d.updateMatrix();
      trunks.setMatrixAt(i, d.matrix);
      crowns.setMatrixAt(i, d.matrix);
      crowns.setColorAt(i, c.set(WARM.leaf[Math.floor(rng() * WARM.leaf.length)]));
    });
    trunks.castShadow = true;
    crowns.castShadow = true;
    crowns.receiveShadow = true;
    s.add(trunks, crowns);

    // tall grass tufts (three cones each), around the plaza edges and under trees
    const blades = [
      [0, 0, 0, 0.32, 2.0, 0],
      [0.35, 0, 0.1, 0.26, 1.5, 0.35],
      [-0.3, 0, 0.15, 0.26, 1.6, -0.3],
    ].map(([x, , z, r, h, tilt]) => {
      const g = new THREE.ConeGeometry(r, h, 4);
      g.translate(0, h / 2, 0);
      g.rotateZ(tilt * 0.6);
      g.translate(x, 0, z);
      return g;
    });
    const tuftGeo = mergeGeometries(blades, false) ?? new THREE.BufferGeometry();
    blades.forEach((g) => g.dispose());
    const tuftSpots: [number, number][] = [];
    for (let i = 0; i < 900 && tuftSpots.length < 340; i++) {
      const x = (rng() - 0.5) * 130;
      const z = -40 + rng() * 75;
      if (Math.abs(x) < 30.5 && z > -12.5 && z < 16.5) continue;
      if (Math.abs(x) < 6 && z < -10) continue;
      if (Math.hypot(x + 40, z - 9) < 8) continue;
      tuftSpots.push([x, z]);
    }
    const tufts = new THREE.InstancedMesh(tuftGeo, flat("#ffffff"), tuftSpots.length);
    tuftSpots.forEach(([x, z], i) => {
      d.position.set(x, 0, z);
      d.rotation.set(0, rng() * Math.PI, 0);
      d.scale.setScalar(0.7 + rng() * 0.7);
      d.updateMatrix();
      tufts.setMatrixAt(i, d.matrix);
      tufts.setColorAt(i, c.set(WARM.grass[Math.floor(rng() * WARM.grass.length)]));
    });
    tufts.receiveShadow = true;
    s.add(tufts);
  }

  /* ------------------------------------------------------------ frame */

  private resize(): void {
    const el = this.renderer.domElement.parentElement ?? this.renderer.domElement;
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    this.w = w;
    this.h = h;
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    const next = aspect < 1.05 ? this.layouts.tall : this.layouts.wide;
    this.layouts.wide.letters.visible = next === this.layouts.wide;
    this.layouts.tall.letters.visible = next === this.layouts.tall;
    this.layout = next;
    this.alex.position.copy(next.alex);
    this.alex.rotation.y = next.alexRot;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
    this.placeDrone(this.reduced ? 0.35 : this.t);
  }

  private placeCamera(): void {
    const L = this.layout;
    const el = (aspect0(this.w, this.h) < 1.05 ? 40 : 33) * (Math.PI / 180);
    const half = Math.tan(((this.camera.fov / 2) * Math.PI) / 180);
    const aspect = this.w / this.h;
    // distance that fits the letters plus Alex horizontally and vertically
    const distW = L.fitW / 2 / (half * aspect);
    const distH = (L.fitD * Math.sin(el)) / 2 / half;
    const dist = Math.max(distW, distH) * (aspect < 1.05 ? 1.0 : 1.05);
    // The HUD covers the lower part of the screen; aim below the letters so they sit high.
    const lift = aspect < 1.05 ? 0.42 : 0.22;
    const tx = this.sway.x * 1.6;
    const tz = L.halfD * 0 + dist * half * lift * 1.25;
    this.camera.position.set(tx, Math.sin(el) * dist + this.sway.y * 1.2, Math.cos(el) * dist + tz);
    this.camera.lookAt(tx * 0.3, 0, tz);
  }

  private placeDrone(t: number): void {
    const L = this.layout;
    const a = t * 0.28;
    const x = Math.sin(a) * L.halfW * 0.85;
    const z = Math.cos(a * 2) * (L.halfD * 0.55);
    const y = 5.2 + Math.sin(t * 2.1) * 0.25;
    this.drone.position.set(x, y, z);
    // face along the path, slightly tipped
    const dx = Math.cos(a) * L.halfW * 0.85 * 0.28;
    const dz = -Math.sin(a * 2) * L.halfD * 0.55 * 0.56;
    this.drone.rotation.set(0.15, Math.atan2(dx, dz), Math.sin(t * 1.3) * 0.08);
    this.droneRing.rotation.z = t * 1.5;
    const groundY = 1.55;
    const len = y - groundY;
    this.beam.position.set(x, y - 0.4, z);
    this.beam.scale.set(1, len - 0.4, 1);
    this.scanSpot.position.set(x, groundY, z);
    const pulse = 1 + Math.sin(t * 5) * 0.06;
    this.scanSpot.scale.setScalar(pulse);
  }

  private onPointer = (e: PointerEvent) => {
    this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  };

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
    if (!this.reduced) {
      this.t += dt;
      this.sway.lerp(this.pointer, Math.min(1, dt * 2));
      this.alexBody.position.y = Math.abs(Math.sin(this.t * 1.8)) * 0.12;
      this.alexBody.rotation.z = Math.sin(this.t * 0.9) * 0.025;
      this.placeDrone(this.t);
      this.dirty = true;
    } else if (this.sway.lengthSq() > 0) {
      this.sway.set(0, 0);
      this.alexBody.position.y = 0;
      this.alexBody.rotation.z = 0;
      this.placeDrone(0.35);
      this.dirty = true;
    }
    if (this.dirty) {
      this.placeCamera();
      this.renderer.render(this.scene, this.camera);
      this.dirty = false;
    }
  };
}
