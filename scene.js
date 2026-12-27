/* ==========================================================================
   UPTIME.EXE — scene.js
   The Reliability Rig: a procedural Three.js toy diorama.
   Build with: bun build scene.js --minify --outfile=assets/rig.bundle.js
   ========================================================================== */

import {
  AmbientLight,
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DataTexture,
  DirectionalLight,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  RGBAFormat,
  Scene,
  Shape,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "./vendor/three.module.js";

const INK = 0x131313;
const PAPER = 0xf6f1e3;
const WHITE = 0xfffdf6;
const BLUE = 0x2447ff;
const BLUE_DEEP = 0x1026a8;
const CYAN = 0x4adde8;
const PINK = 0xff6d9b;
const YELLOW = 0xffd43b;
const LIME = 0xc8f23f;
const VIOLET = 0x9b82ff;
const BP_COLOR = 0xdffcff;
const TARGET = new Vector3(0, 2.72, -0.08);

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* ---------- Small canvas helpers ---------- */
function makeTexture(canvas, { nearest = false } = {}) {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  if (nearest) {
    texture.magFilter = NearestFilter;
    texture.minFilter = NearestFilter;
    texture.generateMipmaps = false;
  }
  return texture;
}

function makeToonRamp() {
  // Three bands: shadow, mid, light. Nearest filtering keeps the cel-shaded steps crisp.
  const data = new Uint8Array([
    108, 108, 108, 255,
    188, 188, 188, 255,
    255, 255, 255, 255,
  ]);
  const ramp = new DataTexture(data, 3, 1, RGBAFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  return ramp;
}

function roundedShape(width, height, radius) {
  const shape = new Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function makeStarTexture(accentHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext("2d");
  const inside = (x, y) => {
    const dx = Math.abs(x - 7.5);
    const dy = Math.abs(y - 7.5);
    return (dx < 0.6 && dy < 6.3) || (dy < 0.6 && dx < 6.3) || dx + dy < 4.3;
  };
  const cells = [];
  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      if (inside(x, y)) cells.push([x, y, 2]);
    }
  }
  // outline: paint a 1-pixel expanded ink silhouette first
  ctx.fillStyle = "#131313";
  cells.forEach(([x, y]) => {
    ctx.fillRect(x - 1, y - 1, 3, 3);
  });
  ctx.fillStyle = accentHex;
  cells.forEach(([x, y]) => {
    ctx.fillRect(x, y, 1, 1);
  });
  return makeTexture(canvas, { nearest: true });
}

export function createRig({ canvas, container, motion = true, accent = "#c8f23f", onProject, onHotspot }) {
  /* ---------- Renderer / scene / camera ---------- */
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 120);

  scene.add(new AmbientLight(0xffffff, 1.05));
  const keyLight = new DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(5, 10, 8);
  scene.add(keyLight);
  const fillLight = new DirectionalLight(0xcfe2ff, 0.5);
  fillLight.position.set(-7, 4, -4);
  scene.add(fillLight);

  /* ---------- Materials ---------- */
  const toonRamp = makeToonRamp();
  const toon = (color, extra = {}) => new MeshToonMaterial({ color, gradientMap: toonRamp, ...extra });
  const basic = (color, extra = {}) => new MeshBasicMaterial({ color, ...extra });

  let accentHex = accent;
  const accentColor = new Color(accent);

  const matInk = toon(INK);
  const matBlue = toon(BLUE);
  const matBlueDeep = toon(BLUE_DEEP);
  const matCyan = toon(CYAN);
  const matPink = toon(PINK);
  const matYellow = toon(YELLOW);
  const matCream = toon(PAPER);
  const matWhite = toon(WHITE);
  const matViolet = toon(VIOLET);
  const matAccent = toon(accentColor);
  const accentMats = [matAccent];
  const outlineMat = new MeshBasicMaterial({ color: INK, side: BackSide });

  const outlineMeshes = [];
  const decorMeshes = [];
  const hitTargets = [];
  const partAnchors = {};
  const movers = [];
  const packets = [];
  const starSprites = [];

  /* ---------- Shared builders ---------- */
  function addOutline(mesh, thickness = 0.045) {
    mesh.geometry.computeBoundingBox();
    const size = mesh.geometry.boundingBox.getSize(new Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const outline = new Mesh(mesh.geometry, outlineMat);
    outline.scale.setScalar(1 + (thickness * 2) / maxDim);
    outline.raycast = () => {};
    outline.userData.isOutline = true;
    mesh.add(outline);
    outlineMeshes.push(outline);
    return mesh;
  }

  function makeBox(w, h, d, mat, opts = {}) {
    const {
      x = 0, y = 0, z = 0,
      rx = 0, ry = 0, rz = 0,
      outline = true,
      thickness = 0.045,
      decor = false,
      parent = null,
    } = opts;
    const geometry = new BoxGeometry(w, h, d);
    if (mat.isMaterial) {
      const mesh = new Mesh(geometry, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      if (outline) addOutline(mesh, thickness);
      if (decor) {
        mesh.userData.decor = true;
        decorMeshes.push(mesh);
      }
      if (parent) parent.add(mesh);
      return mesh;
    }
    return null;
  }

  function makeCylinder(radiusTop, radiusBottom, height, mat, opts = {}) {
    const {
      x = 0, y = 0, z = 0,
      rx = 0, ry = 0, rz = 0,
      segments = 28,
      outline = true,
      thickness = 0.045,
      parent = null,
    } = opts;
    const mesh = new Mesh(new CylinderGeometry(radiusTop, radiusBottom, height, segments), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    if (outline) addOutline(mesh, thickness);
    if (parent) parent.add(mesh);
    return mesh;
  }

  function makePlane(w, h, mat, opts = {}) {
    const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, parent = null, decor = true } = opts;
    const mesh = new Mesh(new PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    if (decor) {
      mesh.userData.decor = true;
      decorMeshes.push(mesh);
    }
    if (parent) parent.add(mesh);
    return mesh;
  }

  function addAnchor(id, parent, x, y, z) {
    const anchor = new Object3D();
    anchor.position.set(x, y, z);
    parent.add(anchor);
    partAnchors[id] = anchor;
    return anchor;
  }

  function addMover(group, base, explode = new Vector3(), bob = 0, speed = 1, phase = 0) {
    group.position.copy(base);
    movers.push({ group, base: base.clone(), explode: explode.clone(), bob, speed, phase });
  }

  /* ======================================================================
     World
     ====================================================================== */
  const world = new Group();
  world.position.set(0, -0.12, 0);
  scene.add(world);

  const TOP_Y = 0.91;
  const baseGroup = new Group();
  world.add(baseGroup);

  /* ---------- Base: three chunky painted slabs ---------- */
  function makeSlab(w, d, r, thickness, y, capMat, sideMat) {
    const geometry = new ExtrudeGeometry(roundedShape(w, d, r), {
      depth: thickness,
      bevelEnabled: true,
      bevelSize: 0.06,
      bevelThickness: 0.06,
      bevelSegments: 2,
      curveSegments: 10,
    });
    geometry.rotateX(-Math.PI / 2);
    const mesh = new Mesh(geometry, [capMat, sideMat]);
    mesh.position.y = y;
    baseGroup.add(mesh);
    return mesh;
  }

  makeSlab(8.95, 6.95, 0.78, 0.25, -0.02, matInk, matInk);
  makeSlab(8.62, 6.62, 0.82, 0.23, 0.3, matBlue, matInk);
  makeSlab(8.28, 6.28, 0.86, 0.26, 0.59, matAccent, matInk);

  // Paint-style grid on the top surface
  const gridPositions = [];
  for (let x = -3.6; x <= 3.61; x += 0.9) gridPositions.push(x, 0, -2.7, x, 0, 2.7);
  for (let z = -2.7; z <= 2.71; z += 0.9) gridPositions.push(-3.6, 0, z, 3.6, 0, z);
  const gridGeo = new BufferGeometry();
  gridGeo.setAttribute("position", new Float32BufferAttribute(gridPositions, 3));
  const grid = new LineSegments(gridGeo, new LineBasicMaterial({ color: INK, transparent: true, opacity: 0.16 }));
  grid.position.y = TOP_Y + 0.008;
  baseGroup.add(grid);

  // Soft contact shadow under the floating base
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shadowCtx = shadowCanvas.getContext("2d");
  shadowCtx.save();
  shadowCtx.translate(128, 128);
  shadowCtx.scale(1, 0.64);
  const shadowGradient = shadowCtx.createRadialGradient(0, 0, 10, 0, 0, 122);
  shadowGradient.addColorStop(0, "rgba(19,19,19,0.42)");
  shadowGradient.addColorStop(0.55, "rgba(19,19,19,0.22)");
  shadowGradient.addColorStop(1, "rgba(19,19,19,0)");
  shadowCtx.fillStyle = shadowGradient;
  shadowCtx.fillRect(-128, -128, 256, 256);
  shadowCtx.restore();
  const shadowTex = makeTexture(shadowCanvas);
  const softShadow = makePlane(
    11.8, 9.6, basic(0xffffff, { map: shadowTex, transparent: true, opacity: 0.9, depthWrite: false }),
    { x: 0, y: -0.9, z: 0, rx: -Math.PI / 2, parent: world, decor: true }
  );
  softShadow.renderOrder = -1;

  /* ---------- Screen canvases ---------- */
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 512;
  screenCanvas.height = 360;
  const screenCtx = screenCanvas.getContext("2d");
  const screenTex = makeTexture(screenCanvas);

  const barsCanvas = document.createElement("canvas");
  barsCanvas.width = 256;
  barsCanvas.height = 224;
  const barsCtx = barsCanvas.getContext("2d");
  const barsTex = makeTexture(barsCanvas);

  const noteCanvas = document.createElement("canvas");
  noteCanvas.width = 256;
  noteCanvas.height = 256;
  const noteCtx = noteCanvas.getContext("2d");
  const noteTex = makeTexture(noteCanvas);

  function drawScreen(time) {
    const c = screenCtx;
    const W = 512;
    const H = 360;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#0e0f0d";
    c.fillRect(0, 0, W, H);

    // faint grid
    c.strokeStyle = "rgba(255,253,246,0.075)";
    c.lineWidth = 2;
    for (let x = 36; x < W; x += 48) {
      c.beginPath(); c.moveTo(x, 42); c.lineTo(x, H); c.stroke();
    }
    for (let y = 76; y < H; y += 44) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    }

    // header
    c.fillStyle = accentHex;
    c.fillRect(0, 0, W, 40);
    c.fillStyle = "#131313";
    c.font = "700 21px monospace";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText("UPTIME.EXE", 20, 21);
    c.textAlign = "right";
    c.fillText("NODE 01", W - 20, 21);

    // status copy
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    c.fillStyle = "#f6f1e3";
    c.font = "700 42px monospace";
    c.fillText("ALL SYSTEMS", 26, 102);
    c.fillStyle = accentHex;
    c.fillText("NOMINAL", 26, 150);

    // waveform
    c.strokeStyle = "rgba(246,241,227,0.13)";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(26, 244); c.lineTo(486, 244); c.stroke();

    const baseY = 244;
    const wave = (x) => {
      const u = (x - 26) / 460;
      const carrier = Math.sin(u * Math.PI * 7 + time * 1.9);
      const envelope = 0.6 + 0.4 * Math.sin(u * 5.2 - time * 1.1);
      return baseY + carrier * (30 + 8 * Math.sin(time * 1.2)) * envelope;
    };
    c.strokeStyle = accentHex;
    c.lineWidth = 8;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(26, wave(26));
    for (let x = 26; x <= 486; x += 4) c.lineTo(x, wave(x));
    c.stroke();

    // travelling dot
    const dotX = 26 + ((time * 132) % 460);
    c.fillStyle = "#fffdf6";
    c.beginPath();
    c.arc(dotX, wave(dotX), 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = accentHex;
    c.beginPath();
    c.arc(dotX, wave(dotX), 4, 0, Math.PI * 2);
    c.fill();

    // footer ticker
    c.fillStyle = "#f6f1e3";
    c.font = "700 17px monospace";
    c.fillText("FIREWALL OK   K8S READY   CEPH SYNC", 26, 322);
    if (Math.floor(time * 2.2) % 2 === 0) {
      c.fillStyle = accentHex;
      c.fillRect(472, 302, 16, 24);
    }
  }

  function drawBars(time) {
    const c = barsCtx;
    const W = 256;
    const H = 224;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#0e0f0d";
    c.fillRect(0, 0, W, H);

    c.strokeStyle = "rgba(255,253,246,0.11)";
    c.lineWidth = 2;
    for (let y = 64; y <= 188; y += 31) {
      c.beginPath(); c.moveTo(18, y); c.lineTo(W - 18, y); c.stroke();
    }

    c.fillStyle = "#f6f1e3";
    c.font = "700 15px monospace";
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    c.fillText("SIGNALS", 18, 30);

    c.fillStyle = accentHex;
    c.fillRect(W - 56, 15, 12, 12);
    c.fillStyle = "rgba(255,253,246,0.55)";
    c.fillRect(W - 38, 15, 12, 12);

    const bars = [
      { h: 46, color: CYAN }, { h: 76, color: accentHex }, { h: 60, color: PINK },
      { h: 100, color: YELLOW }, { h: 84, color: accentHex }, { h: 112, color: CYAN },
    ];
    bars.forEach((bar, i) => {
      const wobble = Math.sin(time * 1.8 + i * 0.9) * 10;
      const height = clamp(bar.h + wobble, 16, 132);
      c.fillStyle = bar.color;
      c.fillRect(24 + i * 36, 186 - height, 22, height);
    });

    c.fillStyle = "rgba(246,241,227,0.6)";
    c.fillRect(18, 188, W - 36, 3);
    c.font = "700 12px monospace";
    c.fillText("ALERTS  0", 18, 212);
    c.textAlign = "right";
    c.fillText("IN 2.4s", W - 18, 212);
  }

  function drawNote() {
    const c = noteCtx;
    const W = 256;
    const H = 256;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    c.fillStyle = accentHex;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#131313";
    c.lineWidth = 16;
    c.strokeRect(8, 8, W - 16, H - 16);

    // tape
    c.fillStyle = "rgba(19,19,19,0.82)";
    c.fillRect(88, -8, 80, 28);

    c.fillStyle = "#131313";
    c.font = "700 28px monospace";
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    c.fillText("TODO:", 28, 76);
    c.fillRect(28, 98, 148, 10);
    c.fillRect(28, 124, 188, 10);
    c.fillRect(28, 150, 120, 10);

    // little smiley
    c.lineWidth = 10;
    c.strokeStyle = "#131313";
    c.beginPath(); c.arc(182, 196, 34, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(182, 196, 14, 0.2, Math.PI - 0.2); c.stroke();
    c.fillStyle = "#131313";
    c.fillRect(168, 180, 8, 12);
    c.fillRect(190, 180, 8, 12);
  }

  drawScreen(0);
  drawBars(0);
  drawNote();
  screenTex.needsUpdate = true;
  barsTex.needsUpdate = true;
  noteTex.needsUpdate = true;

  /* ======================================================================
     Core: server stack + CRT monitor
     ====================================================================== */
  const coreGroup = new Group();
  coreGroup.position.set(0, TOP_Y, 0);
  world.add(coreGroup);

  // stacked servers
  const serverSpecs = [
    { y: 0.23, mat: matBlue, leds: [matAccent, matPink, matYellow] },
    { y: 0.69, mat: matCyan, leds: [matYellow, matAccent, matPink] },
    { y: 1.15, mat: matCream, leds: [matPink, matBlue, matAccent] },
  ];
  serverSpecs.forEach((spec, row) => {
    makeBox(2.02, 0.46, 1.55, spec.mat, { x: 0, y: spec.y, z: 0, parent: coreGroup, thickness: 0.045 });
    // LEDs
    spec.leds.forEach((ledMat, i) => {
      makeBox(0.11, 0.09, 0.06, ledMat, {
        x: -0.78 + i * 0.17, y: spec.y, z: 0.8, parent: coreGroup, outline: false,
      });
    });
    // drive bay + vent
    makeBox(0.46, 0.12, 0.06, matInk, { x: 0.4, y: spec.y, z: 0.8, parent: coreGroup, outline: false });
    makeBox(0.08, 0.1, 0.06, matWhite, { x: 0.78, y: spec.y, z: 0.8, parent: coreGroup, outline: false });
    if (row === 0) {
      makeBox(0.14, 0.5, 0.08, matInk, { x: -0.98, y: 0.6, z: 0.55, parent: coreGroup, outline: false });
    }
  });

  // Monitor
  const monitorGroup = new Group();
  monitorGroup.position.set(0, 1.36, 0);
  coreGroup.add(monitorGroup);

  const shellGeo = new ExtrudeGeometry(roundedShape(2.58, 1.8, 0.22), {
    depth: 0.84,
    bevelEnabled: true,
    bevelSize: 0.11,
    bevelThickness: 0.11,
    bevelSegments: 3,
    curveSegments: 10,
  });
  shellGeo.translate(0, 0, -0.42);
  const shell = new Mesh(shellGeo, matCream);
  shell.position.set(0, 0.98, 0);
  addOutline(shell, 0.055);
  monitorGroup.add(shell);

  // dark bezel, screen, note
  makeBox(2.08, 1.5, 0.1, matInk, { x: 0, y: 0.98, z: 0.54, parent: monitorGroup, outline: false });
  const screenMesh = makePlane(
    1.86, 1.31, basic(0xffffff, { map: screenTex, toneMapped: false }),
    { x: 0, y: 0.98, z: 0.6, parent: monitorGroup, decor: true }
  );
  makePlane(
    0.62, 0.62, basic(0xffffff, { map: noteTex, transparent: true, toneMapped: false }),
    { x: 1.04, y: 1.55, z: 0.615, rz: -0.12, parent: monitorGroup, decor: true }
  );
  // small chin light
  makeBox(0.13, 0.08, 0.06, matAccent, { x: 0.86, y: 0.31, z: 0.57, parent: monitorGroup, outline: false });

  // antenna
  makeBox(0.07, 0.56, 0.07, matInk, { x: -1.0, y: 2.1, z: 0.02, parent: monitorGroup, outline: false });
  const antennaBall = new Mesh(new SphereGeometry(0.12, 18, 14), matAccent);
  antennaBall.position.set(-1.0, 2.4, 0.02);
  addOutline(antennaBall, 0.03);
  monitorGroup.add(antennaBall);

  // top vent lines on the monitor
  [-0.55, -0.36, -0.17].forEach((x) => {
    makeBox(0.12, 0.045, 0.34, matInk, { x, y: 1.9, z: 0, parent: monitorGroup, outline: false });
  });

  // keyboard (moves forward in exploded view)
  const keyboardGroup = new Group();
  world.add(keyboardGroup);
  const keyRows = [
    [matCream, matCream, matCream, matAccent],
    [matCream, matCream, matAccent, matCream],
  ];
  makeBox(2.05, 0.14, 0.66, matBlueDeep, { x: 0, y: 0.07, z: 0, parent: keyboardGroup, thickness: 0.035 });
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      makeBox(0.36, 0.075, 0.19, keyRows[row][col], {
        x: -0.77 + col * 0.513, y: 0.17, z: -0.154 + row * 0.31, parent: keyboardGroup, outline: false,
      });
    }
  }

  /* ======================================================================
     Satellites
     ====================================================================== */

  /* ---- 01 Edge: shield ---- */
  const shieldGroup = new Group();
  shieldGroup.rotation.y = 0.32;
  world.add(shieldGroup);

  const shieldShape = new Shape();
  shieldShape.moveTo(0, 0.98);
  shieldShape.lineTo(0.84, 0.64);
  shieldShape.lineTo(0.84, -0.08);
  shieldShape.quadraticCurveTo(0.8, -0.64, 0, -1.04);
  shieldShape.quadraticCurveTo(-0.8, -0.64, -0.84, -0.08);
  shieldShape.lineTo(-0.84, 0.64);
  shieldShape.closePath();
  const shieldGeo = new ExtrudeGeometry(shieldShape, {
    depth: 0.3,
    bevelEnabled: true,
    bevelSize: 0.07,
    bevelThickness: 0.07,
    bevelSegments: 3,
    curveSegments: 12,
  });
  shieldGeo.translate(0, 0, -0.15);
  const shieldMesh = new Mesh(shieldGeo, matBlue);
  addOutline(shieldMesh, 0.055);
  shieldGroup.add(shieldMesh);

  // inner panel
  const innerShape = new Shape();
  innerShape.moveTo(0, 0.76);
  innerShape.lineTo(0.62, 0.52);
  innerShape.lineTo(0.62, -0.05);
  innerShape.quadraticCurveTo(0.58, -0.46, 0, -0.77);
  innerShape.quadraticCurveTo(-0.58, -0.46, -0.62, -0.05);
  innerShape.lineTo(-0.62, 0.52);
  innerShape.closePath();
  const innerGeo = new ExtrudeGeometry(innerShape, {
    depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 10,
  });
  innerGeo.translate(0, 0, 0.17);
  const innerShield = new Mesh(innerGeo, matBlueDeep);
  shieldGroup.add(innerShield);

  // check mark made of two chunky arms
  const armShort = makeBox(0.17, 0.46, 0.11, matAccent, {
    x: -0.22, y: -0.11, z: 0.29, rz: -2.42, parent: shieldGroup, outline: false,
  });
  const armLong = makeBox(0.17, 0.78, 0.11, matAccent, {
    x: 0.14, y: 0.0, z: 0.29, rz: -0.73, parent: shieldGroup, outline: false,
  });
  armShort.renderOrder = 2;
  armLong.renderOrder = 2;

  // little paint sparkle on the shield corner
  makeBox(0.14, 0.14, 0.08, matYellow, { x: 0.66, y: 0.54, z: 0.27, rz: 0.78, parent: shieldGroup, outline: false });

  addMover(shieldGroup, new Vector3(-3.05, 3.25, 0.55), new Vector3(-0.82, 0.58, 0.1), 0.075, 1.1, 0.2);
  addAnchor("edge", shieldGroup, 0, 1.2, 0.2);

  /* ---- 02 Cloud: chunky voxel cloud ---- */
  const cloudGroup = new Group();
  cloudGroup.rotation.y = 0.25;
  world.add(cloudGroup);
  const cloudBlocks = [
    { w: 1.95, h: 0.56, d: 0.58, x: 0, y: 0, z: 0, mat: matWhite },
    { w: 0.82, h: 0.58, d: 0.58, x: -0.46, y: 0.4, z: 0, mat: matCream },
    { w: 0.95, h: 0.74, d: 0.58, x: 0.06, y: 0.52, z: 0.01, mat: matWhite },
    { w: 0.72, h: 0.48, d: 0.58, x: 0.62, y: 0.31, z: 0, mat: matCream },
  ];
  cloudBlocks.forEach((b) => {
    makeBox(b.w, b.h, b.d, b.mat, { x: b.x, y: b.y, z: b.z, parent: cloudGroup, thickness: 0.045 });
  });
  // tiny blue paint drops on the cloud
  makeBox(0.13, 0.13, 0.08, matCyan, { x: -0.55, y: 0.18, z: 0.33, parent: cloudGroup, outline: false });
  makeBox(0.1, 0.1, 0.08, matAccent, { x: 0.5, y: 0.1, z: 0.33, parent: cloudGroup, outline: false });
  addMover(cloudGroup, new Vector3(-1.8, 5.18, -1.9), new Vector3(-0.42, 0.78, 0), 0.09, 0.9, 1.4);
  addAnchor("cloud", cloudGroup, 0.12, 1.15, 0.1);

  /* ---- 03 Kubernetes: crate stack ---- */
  const containersGroup = new Group();
  containersGroup.rotation.y = -0.38;
  world.add(containersGroup);

  function makeCrateMaterial(baseHex, label) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = baseHex;
    x.fillRect(0, 0, 256, 256);
    // corrugated ribs
    x.fillStyle = "rgba(19,19,19,0.25)";
    for (let i = 28; i < 256; i += 38) x.fillRect(i, 18, 11, 220);
    x.fillStyle = "rgba(255,255,255,0.22)";
    for (let i = 28; i < 256; i += 38) x.fillRect(i + 11, 18, 4, 220);
    // rails
    x.fillStyle = "#131313";
    x.fillRect(0, 0, 256, 18);
    x.fillRect(0, 238, 256, 18);
    // label plate
    x.fillStyle = "#fffdf6";
    x.fillRect(76, 86, 104, 56);
    x.strokeStyle = "#131313";
    x.lineWidth = 7;
    x.strokeRect(76, 86, 104, 56);
    x.fillStyle = "#131313";
    x.font = "700 38px monospace";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(label, 128, 116);
    const tex = makeTexture(c);
    return new MeshToonMaterial({ map: tex, gradientMap: toonRamp });
  }

  const crateMatCyan = makeCrateMaterial("#4adde8", "K8S");
  const crateMatYellow = makeCrateMaterial("#ffd43b", "K8S");
  const crateMatPink = makeCrateMaterial("#ff6d9b", "K8S");
  makeBox(1.12, 0.92, 1.02, crateMatCyan, { x: -0.59, y: 0.46, z: 0, parent: containersGroup, thickness: 0.05 });
  makeBox(1.12, 0.92, 1.02, crateMatYellow, { x: 0.59, y: 0.46, z: 0, parent: containersGroup, thickness: 0.05 });
  makeBox(1.12, 0.92, 1.02, crateMatPink, { x: 0, y: 1.39, z: 0.02, parent: containersGroup, thickness: 0.05 });
  // roof marker
  makeBox(0.26, 0.12, 0.26, matAccent, { x: 0.0, y: 1.91, z: 0.02, parent: containersGroup, outline: false });

  addMover(containersGroup, new Vector3(3.04, TOP_Y, 0.35), new Vector3(0.92, 0.46, 0.16));
  addAnchor("containers", containersGroup, 0.0, 2.4, 0.05);

  /* ---- 04 Observability: little monitoring console ---- */
  const observeGroup = new Group();
  observeGroup.rotation.y = -0.28;
  world.add(observeGroup);

  makeBox(1.5, 0.16, 0.66, matBlue, { x: 0, y: 0.08, z: 0, parent: observeGroup, thickness: 0.04 });
  makeBox(0.52, 0.3, 0.42, matInk, { x: 0, y: 0.3, z: -0.02, parent: observeGroup, outline: false });
  makeBox(1.92, 1.56, 0.36, matWhite, { x: 0, y: 1.2, z: 0, parent: observeGroup, thickness: 0.05 });
  makeBox(1.7, 1.34, 0.06, matInk, { x: 0, y: 1.2, z: 0.195, parent: observeGroup, outline: false });
  makePlane(
    1.56, 1.2, basic(0xffffff, { map: barsTex, toneMapped: false }),
    { x: 0, y: 1.2, z: 0.23, parent: observeGroup, decor: true }
  );
  // side accents
  makeBox(0.1, 0.3, 0.08, matPink, { x: 0.88, y: 0.62, z: 0.2, parent: observeGroup, outline: false });
  makeBox(0.1, 0.18, 0.08, matYellow, { x: 0.88, y: 0.86, z: 0.2, parent: observeGroup, outline: false });
  // antenna
  makeBox(0.075, 0.44, 0.075, matInk, { x: -0.62, y: 2.14, z: 0, parent: observeGroup, outline: false });
  const observeBall = new Mesh(new SphereGeometry(0.105, 16, 12), matPink);
  observeBall.position.set(-0.62, 2.38, 0);
  addOutline(observeBall, 0.03);
  observeGroup.add(observeBall);

  addMover(observeGroup, new Vector3(2.55, TOP_Y, 2.05), new Vector3(0.68, -0.03, 0.58));
  addAnchor("observe", observeGroup, 0.1, 2.18, 0.15);

  /* ---- 05 Comms: floating envelope on a pole ---- */
  const commsGroup = new Group();
  commsGroup.rotation.y = -0.36;
  world.add(commsGroup);

  // pole + base (local to envelope centre, which sits at world y ≈ 3.2)
  makeBox(0.17, 1.95, 0.17, matInk, { x: 0, y: -1.45, z: 0, parent: commsGroup, outline: false });
  makeBox(0.86, 0.18, 0.86, matAccent, { x: 0, y: -2.32, z: 0, parent: commsGroup, thickness: 0.04 });
  // envelope body
  makeBox(1.62, 1.08, 0.2, matWhite, { x: 0, y: 0, z: 0, parent: commsGroup, thickness: 0.055 });
  // flap lines
  makeBox(0.075, 1.02, 0.05, matInk, { x: -0.385, y: 0.19, z: 0.12, rz: 0.64, parent: commsGroup, outline: false });
  makeBox(0.075, 1.02, 0.05, matInk, { x: 0.385, y: 0.19, z: 0.12, rz: -0.64, parent: commsGroup, outline: false });
  // stamp
  makeBox(0.3, 0.24, 0.06, matPink, { x: 0.53, y: 0.27, z: 0.13, parent: commsGroup, outline: false });
  makeBox(0.11, 0.11, 0.07, matInk, { x: 0.53, y: 0.27, z: 0.165, parent: commsGroup, outline: false });
  // wing sparkle
  makeBox(0.15, 0.15, 0.08, matYellow, { x: -0.94, y: 0.56, z: 0.02, rz: 0.78, parent: commsGroup, outline: false });

  addMover(commsGroup, new Vector3(3.14, 3.24, -1.96), new Vector3(0.72, 0.56, -0.44), 0.065, 1, 2.0);
  addAnchor("comms", commsGroup, 0, 0.92, 0.15);

  /* ---- 06 Storage: Ceph disc stack ---- */
  const storageGroup = new Group();
  storageGroup.rotation.y = 0.24;
  world.add(storageGroup);

  const discLayers = [
    { y: 0.2, mat: matPink, led: matAccent },
    { y: 0.56, mat: matCyan, led: matYellow },
    { y: 0.92, mat: matCream, led: matPink },
  ];
  discLayers.forEach((layer) => {
    makeCylinder(0.86, 0.86, 0.35, layer.mat, { x: 0, y: layer.y, z: 0, parent: storageGroup, thickness: 0.05 });
    // front LED on the curve
    makeBox(0.15, 0.11, 0.1, layer.led, {
      x: 0.45, y: layer.y, z: 0.72, ry: -0.55, parent: storageGroup, outline: false,
    });
    makeBox(0.11, 0.08, 0.1, matInk, {
      x: 0.62, y: layer.y, z: 0.58, ry: -0.8, parent: storageGroup, outline: false,
    });
  });
  // top cap accent
  makeCylinder(0.56, 0.56, 0.06, matAccent, { x: 0, y: 1.13, z: 0, parent: storageGroup, outline: false, segments: 28 });
  addMover(storageGroup, new Vector3(-2.55, TOP_Y, 2.05), new Vector3(-0.66, -0.03, 0.58));
  addAnchor("dr", storageGroup, -0.12, 1.46, 0.3);

  /* ======================================================================
     Cables + data packets (children of base, so they drop in exploded view)
     ====================================================================== */
  const cableY = TOP_Y + 0.055;
  const cableDefs = [
    { points: [[-1.16, cableY, 0.2], [-1.75, cableY, 0.38], [-2.35, cableY, 0.5]], phase: 0.1 },
    { points: [[1.16, cableY, 0.2], [1.72, cableY, 0.32], [2.28, cableY, 0.44]], phase: 0.45 },
    { points: [[-0.05, cableY, 0.92], [-0.86, cableY, 1.38], [-1.7, cableY, 1.95]], phase: 0.7 },
    { points: [[0.05, cableY, 0.92], [0.86, cableY, 1.38], [1.7, cableY, 1.95]], phase: 0.25 },
    { points: [[0.5, cableY, -0.92], [1.55, cableY, -1.32], [2.5, cableY, -1.72]], phase: 0.55 },
  ];
  const packetMat = basic(accentColor, { toneMapped: false });
  accentMats.push(packetMat);
  cableDefs.forEach((def, index) => {
    const curve = new CatmullRomCurve3(def.points.map(([x, y, z]) => new Vector3(x, y, z)));
    const tube = new Mesh(
      new TubeGeometry(curve, 30, 0.052, 8, false),
      new MeshBasicMaterial({ color: INK })
    );
    tube.castShadow = false;
    baseGroup.add(tube);
    // two packets per cable
    for (let p = 0; p < 2; p += 1) {
      const packet = new Mesh(new SphereGeometry(0.115, 14, 10), packetMat);
      baseGroup.add(packet);
      packets.push({
        mesh: packet, curve, offset: def.phase + p * 0.5, speed: 0.16 + (index % 2) * 0.03, baseT: def.phase + p * 0.5,
      });
    }
  });

  // little black bolt dots on the four corners of the top slab
  [[-3.6, -2.55], [3.6, -2.55], [-3.6, 2.55], [3.6, 2.55]].forEach(([x, z]) => {
    makeCylinder(0.07, 0.07, 0.04, matInk, { x, y: TOP_Y + 0.03, z, parent: baseGroup, outline: false, segments: 16 });
  });

  // Hit targets are only the six satellite parts — never the base, core, or labels.
  const clickableGroups = [
    [shieldGroup, "edge"],
    [cloudGroup, "cloud"],
    [containersGroup, "containers"],
    [observeGroup, "observe"],
    [commsGroup, "comms"],
    [storageGroup, "dr"],
  ];
  clickableGroups.forEach(([group, id]) => {
    group.traverse((obj) => {
      if (obj.isMesh && !obj.userData.isOutline && !obj.userData.decor) {
        obj.userData.part = id;
        hitTargets.push(obj);
      } else if (obj.isMesh) {
        delete obj.userData.part;
      }
    });
  });

  /* ---------- Floating pixel stars ---------- */
  const starDefs = [
    { x: -5.3, y: 6.25, z: -1.2, size: 0.95, phase: 0.3 },
    { x: 4.75, y: 6.05, z: -2.1, size: 0.75, phase: 1.7 },
    { x: -5.0, y: 1.5, z: 2.5, size: 0.62, phase: 2.6 },
    { x: 5.15, y: 2.35, z: 2.35, size: 0.66, phase: 3.2 },
    { x: 3.85, y: 6.7, z: 0.6, size: 0.48, phase: 4.2 },
  ];
  starDefs.forEach((def) => {
    const sprite = new Sprite(new SpriteMaterial({
      map: makeStarTexture(accentHex),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }));
    sprite.position.set(def.x, def.y, def.z);
    sprite.scale.set(def.size, def.size, 1);
    sprite.userData.decor = true;
    sprite.raycast = () => {};
    world.add(sprite);
    decorMeshes.push(sprite);
    starSprites.push({ sprite, base: new Vector3(def.x, def.y, def.z), phase: def.phase });
  });

  function refreshStars() {
    starSprites.forEach(({ sprite }) => {
      const old = sprite.material.map;
      sprite.material.map = makeStarTexture(accentHex);
      sprite.material.needsUpdate = true;
      if (old) old.dispose();
    });
  }

  /* ---------- Record movers ---------- */
  addMover(baseGroup, new Vector3(0, 0, 0), new Vector3(0, -0.3, 0));
  addMover(monitorGroup, new Vector3(0, 1.36, 0), new Vector3(0, 0.92, 0.06));
  addMover(keyboardGroup, new Vector3(0.05, TOP_Y, 2.02), new Vector3(0, -0.12, 0.56));

  /* ======================================================================
     Blueprint state
     ====================================================================== */
  const solidStates = new Map();
  world.traverse((obj) => {
    if (!obj.isMesh || obj.userData.isOutline || obj.userData.decor) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((mat) => {
      if (!mat || !mat.isMaterial || solidStates.has(mat)) return;
      solidStates.set(mat, {
        color: mat.color ? mat.color.clone() : null,
        wireframe: Boolean(mat.wireframe),
        map: mat.map || null,
        transparent: mat.transparent,
        opacity: mat.opacity,
      });
    });
  });

  let blueprint = false;
  function setBlueprint(on) {
    blueprint = Boolean(on);
    if (blueprint) {
      solidStates.forEach((rec, mat) => {
        mat.wireframe = true;
        if (rec.map) mat.map = null;
        if (mat.color) mat.color.set(BP_COLOR);
        mat.needsUpdate = true;
      });
      outlineMeshes.forEach((mesh) => { mesh.visible = false; });
      decorMeshes.forEach((obj) => { obj.visible = false; });
      grid.visible = false;
    } else {
      solidStates.forEach((rec, mat) => {
        mat.wireframe = rec.wireframe;
        mat.map = rec.map;
        if (mat.color && rec.color) mat.color.copy(rec.color);
        mat.transparent = rec.transparent;
        mat.opacity = rec.opacity;
        mat.needsUpdate = true;
      });
      outlineMeshes.forEach((mesh) => { mesh.visible = true; });
      decorMeshes.forEach((obj) => { obj.visible = true; });
      grid.visible = true;
    }
    needsRender = true;
  }

  function setAccent(hex) {
    accentHex = hex;
    const color = new Color(hex);
    accentMats.forEach((mat) => {
      const rec = solidStates.get(mat);
      if (rec && rec.color) rec.color.copy(color);
      if (!blueprint) mat.color.copy(color);
    });
    refreshStars();
    drawNote();
    noteTex.needsUpdate = true;
    drawScreen(time);
    drawBars(time);
    screenTex.needsUpdate = true;
    barsTex.needsUpdate = true;
    forceTex = true;
    needsRender = true;
  }

  /* ======================================================================
     Controls, camera, animation
     ====================================================================== */
  let isMotion = Boolean(motion);
  let isOnScreen = true;
  let time = 0;
  let last = performance.now();
  let lastTexTime = 0;
  let needsRender = true;
  let forceTex = true;

  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let explodeAmt = 0;
  let explodeTarget = 0;

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  let dragging = false;
  let moved = false;
  let activePointer = null;
  let lastX = 0;
  let lastY = 0;

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Redraw straight away. Resizing clears the drawing buffer, and the rig may be
    // off-screen (for example during a full-page capture or a mobile rotation).
    updateScene(isMotion);
    renderer.render(scene, camera);
    updateHotspots();
    needsRender = false;
  }

  function setPointerFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pick(event) {
    setPointerFromEvent(event);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitTargets, false);
    return hits.length ? hits[0].object.userData.part || null : null;
  }

  function updateScene(animating) {
    // movers
    for (const mover of movers) {
      const bob = mover.bob && animating ? Math.sin(time * mover.speed + mover.phase) * mover.bob : 0;
      mover.group.position.set(
        mover.base.x + mover.explode.x * explodeAmt,
        mover.base.y + mover.explode.y * explodeAmt + bob,
        mover.base.z + mover.explode.z * explodeAmt
      );
    }
    // packets
    for (const packet of packets) {
      const t = (packet.offset + time * packet.speed) % 1;
      packet.curve.getPointAt(t, packet.mesh.position);
      packet.mesh.position.y += 0.02;
    }
    // stars
    for (const star of starSprites) {
      star.sprite.position.y = star.base.y + (animating ? Math.sin(time * 0.9 + star.phase) * 0.12 : 0);
      star.sprite.position.x = star.base.x + (animating ? Math.sin(time * 0.55 + star.phase) * 0.05 : 0);
    }

    // camera
    const fit = Math.max(1, Math.min(2.6, 1.16 / Math.max(0.4, camera.aspect)));
    const radius = 18.7 * fit * (1 + 0.13 * explodeAmt);
    const azimuth = 0.62 + yaw + (animating ? Math.sin(time * 0.28) * 0.06 : 0);
    const elevation = 0.37 + pitch + (animating ? Math.sin(time * 0.4) * 0.012 : 0);
    camera.position.set(
      TARGET.x + radius * Math.cos(elevation) * Math.sin(azimuth),
      TARGET.y + radius * Math.sin(elevation),
      TARGET.z + radius * Math.cos(elevation) * Math.cos(azimuth)
    );
    camera.lookAt(TARGET);
    camera.updateMatrixWorld();
  }

  const projected = new Vector3();
  function updateHotspots() {
    if (typeof onProject !== "function") return;
    const items = [];
    for (const id of Object.keys(partAnchors)) {
      partAnchors[id].getWorldPosition(projected);
      projected.project(camera);
      const visible = projected.z > -1 && projected.z < 1 &&
        projected.x > -1.12 && projected.x < 1.12 &&
        projected.y > -1.12 && projected.y < 1.12;
      items.push({
        id,
        x: (projected.x + 1) / 2,
        y: (1 - projected.y) / 2,
        visible,
      });
    }
    onProject(items);
  }

  function drawDynamicTextures() {
    drawScreen(time);
    screenTex.needsUpdate = true;
    drawBars(time);
    barsTex.needsUpdate = true;
  }

  function frame(now) {
    window.requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    if (!isOnScreen || document.hidden) return;

    if (isMotion) time += dt;

    const prevYaw = yaw;
    const prevPitch = pitch;
    const prevExplode = explodeAmt;
    const follow = 1 - Math.exp(-dt * 9);
    const followExplode = 1 - Math.exp(-dt * 6);
    yaw += (targetYaw - yaw) * follow;
    pitch += (targetPitch - pitch) * follow;
    explodeAmt += (explodeTarget - explodeAmt) * followExplode;

    const settling =
      Math.abs(yaw - prevYaw) > 0.00002 ||
      Math.abs(pitch - prevPitch) > 0.00002 ||
      Math.abs(explodeAmt - prevExplode) > 0.00005;

    updateScene(isMotion);

    if (isMotion || settling || needsRender) {
      if (isMotion) {
        if (now - lastTexTime > 90) {
          drawDynamicTextures();
          lastTexTime = now;
          forceTex = false;
        }
      } else if (forceTex) {
        drawDynamicTextures();
        forceTex = false;
      }
      renderer.render(scene, camera);
      updateHotspots();
      needsRender = false;
    }
  }

  /* ---------- Pointer interaction ---------- */
  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragging = true;
    moved = false;
    activePointer = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    try { canvas.setPointerCapture(event.pointerId); } catch { /* not fatal */ }
    container.classList.add("is-dragging");
    canvas.style.cursor = "grabbing";
  }

  function onPointerMove(event) {
    if (dragging && event.pointerId === activePointer) {
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      lastX = event.clientX;
      lastY = event.clientY;
      targetYaw = clamp(targetYaw - dx * 0.0062, -0.95, 0.95);
      targetPitch = clamp(targetPitch + dy * 0.004, -0.24, 0.38);
      needsRender = true;
      return;
    }
    if (event.pointerType === "mouse") {
      const id = pick(event);
      canvas.style.cursor = id ? "pointer" : "grab";
    }
  }

  function endDrag(event, cancelled) {
    if (event.pointerId !== activePointer) return;
    dragging = false;
    activePointer = null;
    container.classList.remove("is-dragging");
    try { canvas.releasePointerCapture(event.pointerId); } catch { /* not fatal */ }
    if (!cancelled && !moved) {
      const id = pick(event);
      if (id && typeof onHotspot === "function") onHotspot(id);
    }
    if (event.pointerType === "mouse") {
      const id = pick(event);
      canvas.style.cursor = id ? "pointer" : "grab";
    } else {
      canvas.style.cursor = "";
    }
    needsRender = true;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", (event) => endDrag(event, false));
  canvas.addEventListener("pointercancel", (event) => endDrag(event, true));
  canvas.addEventListener("pointerleave", () => {
    if (!dragging && canvas.style.cursor === "pointer") canvas.style.cursor = "grab";
  });
  canvas.addEventListener("dblclick", () => {
    targetYaw = 0;
    targetPitch = 0;
    needsRender = true;
  });

  /* ---------- Observers ---------- */
  const resizeObserver = new ResizeObserver(() => {
    resize();
  });
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver((entries) => {
    const entry = entries[0];
    isOnScreen = Boolean(entry && entry.isIntersecting);
    if (isOnScreen) needsRender = true;
  }, { threshold: 0.01 });
  intersectionObserver.observe(container);

  document.addEventListener("visibilitychange", () => {
    last = performance.now();
    if (!document.hidden) needsRender = true;
  });

  /* ---------- Initial draw + loop ---------- */
  resize();
  updateScene(false);
  drawDynamicTextures();
  forceTex = false;
  renderer.render(scene, camera);
  updateHotspots();
  needsRender = false;
  last = performance.now();
  window.requestAnimationFrame(frame);

  /* ---------- Public API ---------- */
  return {
    setMotion(value) {
      isMotion = Boolean(value);
      last = performance.now();
      forceTex = true;
      needsRender = true;
    },
    setAccent,
    setBlueprint,
    toggleExplode() {
      explodeTarget = explodeTarget > 0.5 ? 0 : 1;
      needsRender = true;
      return explodeTarget > 0.5;
    },
    resetCamera() {
      targetYaw = 0;
      targetPitch = 0;
      needsRender = true;
    },
    resize,
    getState() {
      return { motion: isMotion, blueprint, exploded: explodeTarget > 0.5, explodeAmt, yaw, pitch };
    },
  };
}
