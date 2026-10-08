// The six landmarks along the river, built from three.js primitives: records office, upload dock, sorting mill,
// the data centre in the cloud, the question kiosk and the reading pavilion. Positions come from story.js.
// Each builder returns { name, group, tick?(seconds), pose?(p) }; pose is a pure function of scroll, tick is time only.
// Labels and the ledger page draw on a canvas, so they are skipped where there is no document (tests, server render).
import * as THREE from 'three';
import { OFFICE, DOCK_X, GATE_X, VAULT, MILL_X, RIVER_Z, CLOUD, KIOSK, PAVILION, LECTERN, effectsAt, lerp } from './story.js';

export const KINDS = [0xffffff, 0xf59e0b, 0x22c55e]; // paper, photo, drawing

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
const glow = (color, intensity = 0.8) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity });

function box(parent, [w, h, d], material, [x, y, z]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function cyl(parent, [top, bottom, height, segments = 16], material, [x, y, z]) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function group(name, at = [0, 0, 0]) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(...at);
  return g;
}
// The rotation that turns an object at local (x, z) to face its group's centre
const faceCentre = (x, z) => Math.atan2(-x, -z);

// A floating name, or null when there is no canvas to draw it on
export function makeLabel(text, size = 0.9, { color = '#e2e8f0', bg = 'rgba(15, 23, 42, 0.85)' } = {}) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  if (!g) return null;
  const font = '600 44px system-ui, sans-serif';
  g.font = font;
  const width = Math.ceil(g.measureText(text).width) + 48;
  canvas.width = width; // resizing clears the canvas, including its font
  canvas.height = 84;
  g.fillStyle = bg;
  g.beginPath();
  if (g.roundRect) g.roundRect(0, 0, width, 84, 42); else g.rect(0, 0, width, 84);
  g.fill();
  g.font = font;
  g.fillStyle = color;
  g.textBaseline = 'middle';
  g.fillText(text, 24, 44);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set((size * width) / 84, size, 1);
  return sprite;
}
function addLabel(parent, text, [x, y, z], size) {
  const sprite = makeLabel(text, size);
  if (sprite) { sprite.position.set(x, y, z); parent.add(sprite); }
}

// 1. A cut-away office so the camera can see the records being made and piling up
function buildOffice() {
  const g = group('office', OFFICE);
  const wall = std(0x1e293b), wood = std(0x7c5a3c), metal = std(0x64748b, { roughness: 0.5 });
  box(g, [13, 0.3, 8], std(0x334155), [0, 0.15, 0]);
  box(g, [13, 7, 0.3], wall, [0, 3.5, -4]);
  box(g, [0.3, 7, 8], wall, [-6.5, 3.5, 0]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(9.6, 3, 4), std(0x334155));
  roof.position.set(0, 8.5, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 0.62;
  g.add(roof);
  const handle = glow(0xcbd5e1, 0.2);
  for (let i = 0; i < 3; i++) {
    const cabinet = box(g, [1.4, 3.2, 1.2], metal, [-5.2 + i * 1.6, 1.9, -3.1]);
    for (let d = 0; d < 3; d++) box(cabinet, [0.5, 0.08, 0.05], handle, [0, -1 + d, 0.62]);
  }
  for (let r = 0; r < 3; r++) box(g, [5, 0.15, 1.2], wood, [2.8, 1.2 + r * 1.6, -3.3]);
  box(g, [3.2, 0.2, 1.6], wood, [-1, 1.6, 0.6]);
  for (const [x, z] of [[-2.4, -0.1], [0.4, -0.1], [-2.4, 1.3], [0.4, 1.3]]) box(g, [0.15, 1.5, 0.15], wood, [x, 0.8, z]);
  cyl(g, [0.06, 0.06, 1, 8], metal, [-0.1, 2.2, 0.3]);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.4, 12, 1, true), glow(0xfbbf24, 1.2));
  shade.position.set(-0.1, 2.75, 0.3);
  g.add(shade);
  const lamp = new THREE.PointLight(0xfbbf24, 18, 12);
  lamp.position.set(-0.1, 2.6, 0.5);
  g.add(lamp);
  box(g, [1, 0.5, 0.8], std(0xe2e8f0), [-2.1, 1.95, 0.6]);
  const cardboard = std(0xa16207);
  for (let i = 0; i < 6; i++) box(g, [1.1, 0.8, 0.8], cardboard, [4.6 - (i % 3) * 1.2, 0.7 + Math.floor(i / 3) * 0.82, 2.4]);
  [0x7f1d1d, 0x1e3a8a, 0x14532d, 0x713f12, 0x581c87].forEach((c, i) => box(g, [0.3, 1, 0.8], std(c), [1.2 + i * 0.34, 1.8, -3.3]));
  const paper = std(0xe7d8b5);
  for (let i = 0; i < 3; i++) cyl(g, [0.18, 0.18, 1.8, 10], paper, [3.9, 3.5, -3.1 + i * 0.3]).rotation.z = Math.PI / 2;
  addLabel(g, 'Records office', [0, 10.8, 0]);
  return { name: 'office', group: g };
}

// 2. The jetty and conveyor where boxes are loaded, the scanner gate across the river, and the vault for safe copies
function buildDock() {
  const g = group('dock');
  const wood = std(0x6b4f35);
  box(g, [16, 0.3, 4], wood, [DOCK_X + 2, 0.5, 1.2]);
  for (let i = 0; i < 6; i++) cyl(g, [0.18, 0.18, 1.4, 8], wood, [DOCK_X - 5 + i * 3, 0, 3]);
  box(g, [12, 0.25, 2.2], std(0x334155), [DOCK_X, 1.05, 1.2]);
  const roller = std(0x94a3b8);
  for (let i = 0; i < 12; i++) cyl(g, [0.14, 0.14, 2.3, 8], roller, [DOCK_X - 5.5 + i, 0.85, 1.2]).rotation.x = Math.PI / 2;
  const crate = std(0xa16207);
  for (let i = 0; i < 5; i++) box(g, [1.2, 1.1, 1.2], crate, [DOCK_X - 7 + (i % 3) * 1.3, 1.2 + Math.floor(i / 3) * 1.1, -1.4]);
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.7, 5, 8, 1, false, 0, Math.PI), std(0x7c2d12));
  hull.rotation.set(0, 0, Math.PI / 2);
  hull.position.set(DOCK_X - 2, 0.4, RIVER_Z + 1.6);
  g.add(hull);

  const gateMat = glow(0x2563eb, 0.6);
  box(g, [0.5, 5, 0.5], gateMat, [GATE_X, 2.5, -0.4]);
  box(g, [0.5, 5, 0.5], gateMat, [GATE_X, 2.5, 6.6]);
  box(g, [0.5, 0.5, 7.5], gateMat, [GATE_X, 5, 3.1]);
  const laser = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.6), new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
  laser.name = 'scanner-laser';
  laser.rotation.y = Math.PI / 2;
  laser.position.set(GATE_X, 2.4, 3.1);
  g.add(laser);

  box(g, [3, 3, 3], std(0x1e293b, { metalness: 0.6, roughness: 0.3 }), [VAULT[0], 1.5, VAULT[2]]);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.14, 10, 32), glow(0x60a5fa, 0.2));
  ring.name = 'vault-ring';
  ring.position.set(VAULT[0], 1.7, VAULT[2] + 1.55);
  g.add(ring);
  addLabel(g, 'Upload dock', [DOCK_X, 7.5, 0]);
  return {
    name: 'dock',
    group: g,
    tick(t) { laser.material.opacity = 0.12 + 0.12 * Math.sin(t * 3.3); },
    pose(p) { ring.material.emissiveIntensity = 0.2 + effectsAt(p).vault * 1.6; },
  };
}

// 3. A mill with a turning water wheel and three chutes into labelled bins, one per kind of record
function buildMill() {
  const g = group('mill');
  box(g, [6, 5, 5], std(0x292524), [MILL_X, 2.5, -3]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.4, 4), std(0x57534e));
  roof.position.set(MILL_X, 6.2, -3);
  roof.rotation.y = Math.PI / 4;
  g.add(roof);
  const wheel = group('mill-wheel', [MILL_X - 4, 2.6, 1.6]);
  const timber = std(0x78350f);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.18, 8, 32), timber));
  for (let i = 0; i < 8; i++) box(wheel, [4.8, 0.14, 0.5], timber, [0, 0, 0]).rotation.z = (i * Math.PI) / 8;
  g.add(wheel);
  const chuteMat = std(0x475569);
  ['Papers', 'Photos', 'Drawings'].forEach((label, k) => {
    const x = MILL_X + 4.5 + k * 2.4;
    box(g, [2.6, 0.18, 0.9], chuteMat, [x - 1.2, 2.2, -1.2]).rotation.z = -0.5;
    box(g, [1.6, 1.4, 1.6], std(KINDS[k], { emissive: KINDS[k], emissiveIntensity: 0.15 }), [x, 0.7, -0.6]);
    addLabel(g, label, [x, 3.3, -0.6], 0.55);
  });
  addLabel(g, 'Sorting mill', [MILL_X, 9, -3]);
  return { name: 'mill', group: g, tick(t) { wheel.rotation.z = -t * 0.8; } };
}

// 4. The private cloud: soft spheres around a glowing deck with a ring of server racks
function buildCloud() {
  const g = group('cloud', CLOUD);
  const puff = new THREE.MeshStandardMaterial({ color: 0x334155, transparent: true, opacity: 0.2, roughness: 1, depthWrite: false });
  for (const [x, y, z, r] of [[0, 0, 0, 5], [5, -0.6, 1, 3.6], [-5, -0.4, -1, 3.8], [2, 2.2, -1.4, 3.4], [-2.4, 1.8, 1.6, 3.2], [8, 0.4, -1, 2.6]]) {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), puff);
    sphere.position.set(x, y, z);
    g.add(sphere);
  }
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(6, 6, 0.2, 40),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, transparent: true, opacity: 0.45, emissive: 0x1d4ed8, emissiveIntensity: 0.3 }),
  );
  deck.position.y = -3;
  g.add(deck);
  const rackMat = std(0x0f172a, { metalness: 0.5, roughness: 0.4 });
  const strips = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, x = Math.cos(a) * 4.2, z = Math.sin(a) * 4.2;
    const rack = box(g, [1, 3, 0.9], rackMat, [x, -1.4, z]);
    rack.rotation.y = faceCentre(x, z);
    for (let l = 0; l < 6; l++) strips.push(box(rack, [0.6, 0.06, 0.05], glow(l % 2 ? 0x22c55e : 0x60a5fa, 1), [0, -1.1 + l * 0.42, 0.47]));
  }
  addLabel(g, 'Your private cloud', [0, 6.5, 0]);
  return {
    name: 'cloud',
    group: g,
    tick(t) { strips.forEach((s, i) => { s.material.emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); }); },
  };
}

// 5. A lit pavilion where a person asks their question at a terminal; the question rises as a floating label
function buildKiosk() {
  const g = group('kiosk', KIOSK);
  cyl(g, [3, 3.2, 0.4, 32], std(0x334155), [0, 0.2, 0]);
  const post = std(0x94a3b8);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    cyl(g, [0.15, 0.15, 4, 8], post, [Math.cos(a) * 2.4, 2.2, Math.sin(a) * 2.4]);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.8, 6), std(0x1e3a8a, { emissive: 0x1d4ed8, emissiveIntensity: 0.25 }));
  roof.position.y = 5.1;
  g.add(roof);
  box(g, [0.2, 1.2, 1.6], std(0x0f172a), [0.9, 1.5, 0]);
  box(g, [0.05, 0.8, 1.3], glow(0x60a5fa, 1.4), [0.8, 1.7, 0]);
  const light = new THREE.PointLight(0x60a5fa, 14, 10);
  light.position.set(0, 3.5, 0);
  g.add(light);
  const personMat = std(0xe2e8f0, { emissive: 0x60a5fa, emissiveIntensity: 0.25 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.3, 4, 12), personMat);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), personMat);
  torso.position.set(-0.4, 1.6, 0);
  head.position.set(-0.4, 3, 0);
  g.add(torso, head);
  const question = makeLabel('When did we first export to Russia?', 0.8, { color: '#0f172a', bg: 'rgba(255, 255, 255, 0.95)' });
  if (question) {
    question.name = 'question';
    question.material.opacity = 0;
    g.add(question);
  }
  addLabel(g, 'Question kiosk', [0, 9, 0]);
  return {
    name: 'kiosk',
    group: g,
    pose(p) {
      if (!question) return;
      const fx = effectsAt(p);
      question.material.opacity = fx.question;
      question.position.set(-0.4, lerp(4.2, 7.4, fx.questionRise), 1.5);
    },
  };
}

// The 1958 estate ledger, page 42, with the quoted line highlighted
function drawLedger(g) {
  g.fillStyle = '#f5ecd7';
  g.fillRect(0, 0, 1024, 640);
  g.strokeStyle = '#c9b88f';
  g.lineWidth = 2;
  for (let y = 70; y < 640; y += 42) { g.beginPath(); g.moveTo(30, y); g.lineTo(994, y); g.stroke(); }
  g.fillStyle = '#d6c7a1';
  g.fillRect(508, 0, 8, 640);
  g.fillStyle = '#64748b';
  for (let y = 60; y < 620; y += 42) {
    g.fillRect(50, y - 18, 150 + ((y * 7) % 280), 10);
    g.fillRect(540, y - 18, 140 + ((y * 11) % 300), 10);
  }
  g.fillStyle = 'rgba(250, 204, 21, 0.75)';
  g.fillRect(536, 270, 450, 40);
  g.fillStyle = '#0f172a';
  g.font = 'italic 30px Georgia, serif';
  g.fillText('120 chests BOP, shipped for Moscow', 548, 300);
  g.font = 'bold 26px Georgia, serif';
  g.fillText('Estate ledger · 1958', 60, 40);
  g.fillText('page 42', 860, 40);
}

// 6. A reading pavilion: bookshelves in an arc and a lectern holding the source ledger, which brightens at the last stop
function buildPavilion() {
  const g = group('pavilion', PAVILION);
  cyl(g, [4, 4.2, 0.4, 40], std(0x334155), [0, 0.2, 0]);
  const shelfMat = std(0x5b3a1e), spines = [0x7f1d1d, 0x1e3a8a, 0x14532d, 0x713f12].map(c => std(c));
  for (let i = 0; i < 3; i++) {
    const a = Math.PI + 0.5 + i * 0.6, x = Math.cos(a) * 3.2, z = Math.sin(a) * 3.2 - 1;
    const shelf = box(g, [2.4, 4, 0.7], shelfMat, [x, 2.2, z]);
    shelf.rotation.y = faceCentre(x, z);
    for (let r = 0; r < 4; r++) for (let b = 0; b < 6; b++) box(shelf, [0.3, 0.7, 0.4], spines[(r + b) % 4], [-0.9 + b * 0.36, -1.4 + r * 0.95, 0.2]);
  }
  const lx = LECTERN[0] - PAVILION[0], lz = LECTERN[2] - PAVILION[2];
  cyl(g, [0.2, 0.35, 2.2, 8], shelfMat, [lx, 1.3, lz]);
  const board = box(g, [1.6, 0.1, 1.1], shelfMat, [lx, LECTERN[1] - PAVILION[1] - 0.15, lz]);
  board.rotation.x = 0.35; // sloping down towards the reader
  let pageMat;
  if (typeof document !== 'undefined' && document.createElement('canvas').getContext('2d')) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 640;
    drawLedger(canvas.getContext('2d'));
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    pageMat = new THREE.MeshStandardMaterial({ map: texture, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.08 });
  } else {
    pageMat = new THREE.MeshStandardMaterial({ color: 0xf5ecd7, emissive: 0xffffff, emissiveIntensity: 0.08 });
  }
  const page = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), pageMat);
  page.name = 'ledger-page';
  page.rotation.x = -Math.PI / 2; // lies flat on the board, text upright for the reader
  page.position.y = 0.056;
  board.add(page);
  const light = new THREE.PointLight(0xfbbf24, 6, 10);
  light.position.set(0, 4.5, 3);
  g.add(light);
  addLabel(g, 'Reading pavilion', [0, 7.6, 0]);
  return { name: 'pavilion', group: g, pose(p) { pageMat.emissiveIntensity = 0.08 + effectsAt(p).page * 0.22; } };
}

export function buildLandmarks() {
  return [buildOffice(), buildDock(), buildMill(), buildCloud(), buildKiosk(), buildPavilion()];
}
