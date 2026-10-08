// The river of data in three.js: builds the dusk world once, then poses it for scroll progress p (0–13).
// Story movement comes from story.js and the landmarks from landmarks.js; this file wires them into one scene.
import * as THREE from 'three';
import { QUALITY } from './fallback.js';
import {
  makeRecords, recordAt, effectsAt, riverAt, cameraAt, zoomFor, seeded,
  BEAM_FROM, LECTERN, OFFICE, DOCK_X, VAULT, MILL_X, KIOSK, PAVILION,
} from './story.js';
import { buildLandmarks, KINDS } from './landmarks.js';
import { disposeScene } from '../disposeScene.js';

const DUSK = { bg: 0x0b1220, ground: 0x111a2e, river: 0x1d4ed8, glow: 0x2563eb };
const TAGS = [0x60a5fa, 0xf472b6, 0xa3e635]; // date, person, place
// Plots kept clear of trees so every landmark stays visible
const PLOTS_X = [OFFICE[0], DOCK_X, VAULT[0], MILL_X, KIOSK[0], PAVILION[0]];

function points(scene, positions, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pts = new THREE.Points(geo, material);
  scene.add(pts);
  return pts;
}

// Sky, hills, a distant town, trees and fireflies along the whole route: atmosphere only, nothing here moves with scroll
function addBackground(scene, q, rnd) {
  const sky = new Float32Array(q.stars * 3);
  for (let i = 0; i < q.stars; i++) {
    const th = rnd() * Math.PI * 2, ph = rnd() * Math.PI * 0.42, r = 180;
    sky.set([Math.cos(th) * Math.sin(ph) * r, Math.cos(ph) * r * 0.8 + 6, Math.sin(th) * Math.sin(ph) * r - 40], i * 3);
  }
  points(scene, sky, new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.6, fog: false, transparent: true, opacity: 0.85 }));

  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16), new THREE.MeshBasicMaterial({ color: 0xe0e7ff, fog: false }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(8, 32, 16), new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.12, fog: false }));
  moon.position.set(60, 40, -140);
  halo.position.copy(moon.position);
  scene.add(moon, halo);

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x15213b, flatShading: true, roughness: 1 });
  for (let i = 0; i < 24; i++) {
    const h = 8 + rnd() * 16, hill = new THREE.Mesh(new THREE.ConeGeometry(10 + rnd() * 12, h, 5), hillMat);
    hill.position.set(-100 + i * 10 + rnd() * 6, h / 2 - 0.5, -50 - rnd() * 20);
    hill.rotation.y = rnd() * 3;
    scene.add(hill);
  }

  // A distant town of other organisations, windows lit
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion();
  const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x1e293b }), 60);
  const lights = [];
  for (let i = 0; i < 60; i++) {
    const w = 1.5 + rnd() * 2, h = 2 + rnd() * 10, x = -90 + i * 2.8 + rnd(), z = -32 - rnd() * 6;
    towers.setMatrixAt(i, m4.compose(new THREE.Vector3(x, h / 2, z), q0, new THREE.Vector3(w, h, w)));
    for (let k = 0; k < h * 1.2; k++) if (rnd() < 0.5) lights.push(x + (rnd() - 0.5) * w * 0.8, 0.6 + rnd() * (h - 1), z + w / 2 + 0.05);
  }
  scene.add(towers);
  points(scene, new Float32Array(lights), new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.28, transparent: true, opacity: 0.9 }));

  // Trees on the far bank, kept out of the landmark plots
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.9, 2.6, 6), new THREE.MeshStandardMaterial({ color: 0x1f3b4d, flatShading: true }), q.trees);
  let placed = 0;
  for (let tries = 0; tries < q.trees * 3 && placed < q.trees; tries++) {
    const x = -80 + rnd() * 140, z = -8 - rnd() * 20, s = 0.7 + rnd();
    if (z > -14 && PLOTS_X.some(px => Math.abs(x - px) < 7)) continue;
    trees.setMatrixAt(placed++, m4.compose(new THREE.Vector3(x, 1.3 * s, z), q0, new THREE.Vector3(s, s, s)));
  }
  trees.count = placed;
  scene.add(trees);

  if (!q.fireflies) return null;
  const seeds = Array.from({ length: q.fireflies }, () => [-75 + rnd() * 130, 0.5 + rnd() * 4, -12 + rnd() * 22, rnd() * 6]);
  const flies = points(scene, new Float32Array(q.fireflies * 3), new THREE.PointsMaterial({ color: 0xa5f3fc, size: 0.22, transparent: true, opacity: 0.8 }));
  flies.userData.seeds = seeds;
  return flies;
}

// Fog and far-plane distances at the base (wide-screen) camera distance; resize() scales them on narrow screens
const FOG_NEAR = 30, FOG_FAR = 90, CAMERA_FAR = 260;

export function buildWorld(level = 'full') {
  const q = QUALITY[level], rnd = seeded(11);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(DUSK.bg);
  scene.fog = new THREE.Fog(DUSK.bg, FOG_NEAR, FOG_FAR);
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(-10, 20, 12);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.55), sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 90), new THREE.MeshStandardMaterial({ color: DUSK.ground, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // The river ribbon, sampled from the same riverAt() the records follow
  const ribbon = [], idx = [];
  for (let i = 0; i <= 200; i++) {
    const [x, y, z] = riverAt(i / 200);
    ribbon.push(x, y, z - 2.4, x, y, z + 2.4);
    if (i) { const a = i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); }
  }
  const riverGeo = new THREE.BufferGeometry();
  riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribbon, 3));
  riverGeo.setIndex(idx);
  riverGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(riverGeo, new THREE.MeshStandardMaterial({ color: DUSK.river, transparent: true, opacity: 0.55, side: THREE.DoubleSide })));

  const landmarks = buildLandmarks();
  for (const m of landmarks) scene.add(m.group);

  // The records, each with its own material so it can glow on its own, and three tag chips shown at the mill
  const recordGeo = new THREE.BoxGeometry(1.1, 0.08, 1.4), tagGeo = new THREE.BoxGeometry(0.32, 0.12, 0.2);
  const tagMats = TAGS.map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1 }));
  const records = makeRecords(q.records).map(data => {
    const mesh = new THREE.Mesh(recordGeo, new THREE.MeshStandardMaterial({ color: KINDS[data.kind], roughness: 0.6, emissive: DUSK.glow, emissiveIntensity: 0 }));
    const tags = tagMats.map((mat, j) => {
      const tag = new THREE.Mesh(tagGeo, mat);
      tag.position.set(-0.38 + j * 0.38, 0.35, 0);
      tag.visible = false;
      mesh.add(tag);
      return tag;
    });
    scene.add(mesh);
    return { mesh, tags, data };
  });

  // Lines between the matching records (Ask)
  const matches = records.filter(r => r.data.match).map(r => new THREE.Vector3(...r.data.star));
  const links = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(matches.flatMap((v, i) => (i ? [matches[i - 1], v] : []))),
    new THREE.LineBasicMaterial({ color: DUSK.glow, transparent: true, opacity: 0 }),
  );
  scene.add(links);

  // The answer beam from the cloud down to the lectern (Insight): a unit cylinder from its base, stretched along the way
  const from = new THREE.Vector3(...BEAM_FROM), to = new THREE.Vector3(...LECTERN);
  const beamLength = from.distanceTo(to);
  const beamGeo = new THREE.CylinderGeometry(0.07, 0.07, 1, 8);
  beamGeo.translate(0, 0.5, 0);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0 }));
  beam.position.copy(from);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  scene.add(beam);

  // Pale specks flowing along the river into the cloud
  const speckCount = level === 'lite' ? 180 : 360;
  const specks = Array.from({ length: speckCount }, () => [rnd(), (rnd() - 0.5) * 4]);
  const shimmer = points(scene, new Float32Array(speckCount * 3), new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.2, transparent: true, opacity: 0.9 }));

  const fireflies = addBackground(scene, q, rnd);

  function pose(p) {
    for (const { mesh, tags, data } of records) {
      const r = recordAt(data, p);
      mesh.position.fromArray(r.pos);
      mesh.scale.setScalar(r.scale);
      mesh.rotation.set(...r.spin);
      mesh.material.emissiveIntensity = r.glow;
      tags.forEach((tag, j) => { tag.visible = j < r.tags; });
    }
    const fx = effectsAt(p);
    links.material.opacity = fx.links;
    beam.material.opacity = fx.beam * 0.6;
    beam.scale.set(1, beamLength * fx.beam + 0.001, 1);
    for (const m of landmarks) m.pose?.(p);
  }

  // Ambient motion that runs while the visitor isn't scrolling
  function tick(t) {
    const sp = shimmer.geometry.attributes.position;
    specks.forEach(([u, z], i) => {
      const [x, y, rz] = riverAt((u + t * 0.02) % 1);
      sp.array.set([x, y + 0.12, rz + z], i * 3);
    });
    sp.needsUpdate = true;
    if (fireflies) {
      const fp = fireflies.geometry.attributes.position;
      fireflies.userData.seeds.forEach(([x, y, z, o], i) => fp.array.set([x + Math.sin(t * 0.4 + o) * 1.2, y + Math.sin(t * 0.9 + o * 2) * 0.5, z + Math.cos(t * 0.3 + o) * 1.2], i * 3));
      fp.needsUpdate = true;
    }
    for (const m of landmarks) m.tick?.(t);
  }

  pose(0);
  tick(0);
  return { scene, records, landmarks, fireflies, pose, tick };
}

// The world plus a renderer and camera. Throws when WebGL can't start; RiverCanvas catches that and shows the static story.
export function createRiverScene(canvas, level) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(QUALITY[level].pixelRatio, globalThis.devicePixelRatio || 1));
  const world = buildWorld(level);
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, CAMERA_FAR);
  let p = 0;

  const draw = () => {
    const c = cameraAt(p, camera.aspect);
    camera.position.fromArray(c.pos);
    camera.lookAt(...c.look);
    renderer.render(world.scene, camera);
  };

  return {
    render(next) { p = next; world.pose(p); draw(); },
    tick(seconds) { world.tick(seconds); draw(); },
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return; // hidden or not laid out yet: keep the last good size
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const z = zoomFor(camera.aspect);
      world.scene.fog.near = FOG_NEAR * z;
      world.scene.fog.far = FOG_FAR * z;
      camera.far = CAMERA_FAR * z;
      camera.updateProjectionMatrix();
      draw();
    },
    dispose() { disposeScene(world.scene); renderer.dispose(); },
  };
}
