// The river of data in three.js: builds the dusk world once, then poses it for scroll progress p (0–6).
// Every story movement comes from story.js; this file only turns those numbers into meshes.
import * as THREE from 'three';
import { QUALITY } from './fallback.js';
import { makeRecords, recordAt, effectsAt, riverAt, cameraAt, zoomFor, seeded, PERSON, PERSON_HEAD, CLOUD_EXIT } from './story.js';
import { disposeScene } from '../disposeScene.js';

const DUSK = { bg: 0x0b1220, ground: 0x111a2e, river: 0x1d4ed8, building: 0x1e293b, roof: 0x334155, cloud: 0x334155, glow: 0x2563eb, light: 0x60a5fa };
const KINDS = [0xffffff, 0xf59e0b, 0x22c55e]; // paper, photo, drawing

function points(scene, positions, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pts = new THREE.Points(geo, material);
  scene.add(pts);
  return pts;
}

// Sky, hills, a distant town, trees and fireflies: atmosphere only, nothing here moves with scroll
function addBackground(scene, q, rnd) {
  const sky = new Float32Array(q.stars * 3);
  for (let i = 0; i < q.stars; i++) {
    const th = rnd() * Math.PI * 2, ph = rnd() * Math.PI * 0.42, r = 140;
    sky.set([Math.cos(th) * Math.sin(ph) * r, Math.cos(ph) * r * 0.8 + 6, Math.sin(th) * Math.sin(ph) * r - 30], i * 3);
  }
  points(scene, sky, new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.55, fog: false, transparent: true, opacity: 0.85 }));

  const moon = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 16), new THREE.MeshBasicMaterial({ color: 0xe0e7ff, fog: false }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 16), new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.12, fog: false }));
  moon.position.set(70, 26, -110);
  halo.position.copy(moon.position);
  scene.add(moon, halo);

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x15213b, flatShading: true, roughness: 1 });
  for (let i = 0; i < 16; i++) {
    const h = 8 + rnd() * 14, hill = new THREE.Mesh(new THREE.ConeGeometry(10 + rnd() * 10, h, 5), hillMat);
    hill.position.set(-70 + i * 10 + rnd() * 6, h / 2 - 0.5, -42 - rnd() * 18);
    hill.rotation.y = rnd() * 3;
    scene.add(hill);
  }

  // A distant town of other organisations, windows lit
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion();
  const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x1e293b }), 40);
  const lights = [];
  for (let i = 0; i < 40; i++) {
    const w = 1.5 + rnd() * 2, h = 2 + rnd() * 9, x = -50 + i * 2.6 + rnd(), z = -26 - rnd() * 6;
    towers.setMatrixAt(i, m4.compose(new THREE.Vector3(x, h / 2, z), q0, new THREE.Vector3(w, h, w)));
    for (let k = 0; k < h * 1.2; k++) if (rnd() < 0.55) lights.push(x + (rnd() - 0.5) * w * 0.8, 0.6 + rnd() * (h - 1), z + w / 2 + 0.05);
  }
  scene.add(towers);
  points(scene, new Float32Array(lights), new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.28, transparent: true, opacity: 0.9 }));

  // Trees on both banks: the near bank stays thin so it never blocks the camera, and the building plot stays clear
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.9, 2.6, 6), new THREE.MeshStandardMaterial({ color: 0x1f3b4d, flatShading: true }), q.trees);
  let placed = 0;
  for (let i = 0; i < q.trees; i++) {
    const near = i % 2 === 1, x = -44 + rnd() * 80, z = near ? 6 + rnd() * 3 : -(5.5 + rnd() * 12), s = 0.7 + rnd() * 0.9;
    if (near && x < -24 && x > -38) continue;
    trees.setMatrixAt(placed++, m4.compose(new THREE.Vector3(x, 1.3 * s, z), q0, new THREE.Vector3(s, s, s)));
  }
  trees.count = placed;
  scene.add(trees);

  if (!q.fireflies) return null;
  const seeds = Array.from({ length: q.fireflies }, () => [-40 + rnd() * 70, 0.5 + rnd() * 4, (rnd() - 0.5) * 26, rnd() * 6]);
  const flies = points(scene, new Float32Array(q.fireflies * 3), new THREE.PointsMaterial({ color: 0xa5f3fc, size: 0.22, transparent: true, opacity: 0.8 }));
  flies.userData.seeds = seeds;
  return flies;
}

// Fog and far-plane distances at the base (wide-screen) camera distance; resize() scales them on narrow screens
const FOG_NEAR = 30, FOG_FAR = 90, CAMERA_FAR = 200;

export function buildWorld(level = 'full') {
  const q = QUALITY[level], rnd = seeded(11);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(DUSK.bg);
  scene.fog = new THREE.Fog(DUSK.bg, FOG_NEAR, FOG_FAR);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-10, 20, 12);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.55), sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 60), new THREE.MeshStandardMaterial({ color: DUSK.ground, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // The river ribbon, sampled from the same riverAt() the records follow
  const ribbon = [], idx = [];
  for (let i = 0; i <= 120; i++) {
    const [x, y, z] = riverAt(i / 120);
    ribbon.push(x, y, z - 2.2, x, y, z + 2.2);
    if (i) { const a = i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); }
  }
  const riverGeo = new THREE.BufferGeometry();
  riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribbon, 3));
  riverGeo.setIndex(idx);
  riverGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(riverGeo, new THREE.MeshStandardMaterial({ color: DUSK.river, transparent: true, opacity: 0.55, side: THREE.DoubleSide })));

  // The organisation's building on the left bank
  const building = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(7, 6, 5), new THREE.MeshStandardMaterial({ color: DUSK.building, roughness: 0.8 }));
  body.position.y = 3;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.4, 4), new THREE.MeshStandardMaterial({ color: DUSK.roof }));
  roof.position.y = 7.2;
  roof.rotation.y = Math.PI / 4;
  building.add(body, roof);
  const winMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x93c5fd, emissiveIntensity: 0.4 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1, 0.1), winMat);
    w.position.set(-2.2 + c * 2.2, 2 + r * 2.2, 2.56);
    building.add(w);
  }
  building.position.set(-31, 0, 2);
  scene.add(building);

  // The scanner gate
  const gateMat = new THREE.MeshStandardMaterial({ color: DUSK.glow, emissive: DUSK.glow, emissiveIntensity: 0.5 });
  const gate = new THREE.Group();
  const postA = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5, 0.5), gateMat), postB = postA.clone();
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 5.4), gateMat);
  postA.position.set(0, 2.5, -2.6);
  postB.position.set(0, 2.5, 2.6);
  lintel.position.set(0, 5, 0);
  const laser = new THREE.Mesh(new THREE.PlaneGeometry(5, 4.6), new THREE.MeshBasicMaterial({ color: DUSK.light, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
  laser.rotation.y = Math.PI / 2;
  laser.position.y = 2.4;
  gate.add(postA, postB, lintel, laser);
  gate.position.set(-14, 0, 1);
  scene.add(gate);

  // The cloud: soft, see-through spheres around the clusters
  const cloudMat = new THREE.MeshStandardMaterial({ color: DUSK.cloud, transparent: true, opacity: 0.22, roughness: 1, depthWrite: false });
  const cloud = new THREE.Group();
  for (const [x, y, z, r] of [[0, 0, 0, 4.2], [4, -0.6, 1, 3.2], [-4, -0.4, -1, 3.4], [1.8, 1.8, -1.4, 3], [-2, 1.5, 1.6, 2.8], [6.5, 0.4, -1, 2.4]]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), cloudMat);
    puff.position.set(x, y, z);
    cloud.add(puff);
  }
  cloud.position.set(14, 11, -2);
  scene.add(cloud);

  // The person asking, on the right bank
  const personMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: DUSK.light, emissiveIntensity: 0.25 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 1.6, 4, 12), personMat);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), personMat);
  torso.position.y = 1.6;
  head.position.y = 3.4;
  const person = new THREE.Group();
  person.add(torso, head);
  person.position.fromArray(PERSON);
  scene.add(person);

  // The records, each with its own material so it can glow on its own
  const recordGeo = new THREE.BoxGeometry(1.5, 0.1, 2);
  const records = makeRecords(q.records).map(data => {
    const mesh = new THREE.Mesh(recordGeo, new THREE.MeshStandardMaterial({ color: KINDS[data.kind], roughness: 0.6, emissive: DUSK.glow, emissiveIntensity: 0 }));
    scene.add(mesh);
    return { mesh, data };
  });

  // Lines between the matching records (Ask)
  const matches = records.filter(r => r.data.match).map(r => new THREE.Vector3(...r.data.star));
  const links = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(matches.flatMap((v, i) => (i ? [matches[i - 1], v] : []))),
    new THREE.LineBasicMaterial({ color: DUSK.glow, transparent: true, opacity: 0 }),
  );
  scene.add(links);

  // The answer beam from the cloud to the person (Insight): a unit cylinder from its base, stretched along the way
  const from = new THREE.Vector3(...CLOUD_EXIT), to = new THREE.Vector3(...PERSON_HEAD);
  const beamLength = from.distanceTo(to);
  const beamGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 8);
  beamGeo.translate(0, 0.5, 0);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: DUSK.glow, transparent: true, opacity: 0 }));
  beam.position.copy(from);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  scene.add(beam);

  // Pale specks flowing along the river into the cloud
  const speckCount = level === 'lite' ? 130 : 260;
  const specks = Array.from({ length: speckCount }, () => [rnd(), (rnd() - 0.5) * 3.6]);
  const shimmer = points(scene, new Float32Array(speckCount * 3), new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.2, transparent: true, opacity: 0.9 }));

  const fireflies = addBackground(scene, q, rnd);

  function pose(p) {
    for (const { mesh, data } of records) {
      const r = recordAt(data, p);
      mesh.position.fromArray(r.pos);
      mesh.scale.setScalar(r.scale);
      mesh.rotation.set(...r.spin);
      mesh.material.emissiveIntensity = r.glow;
    }
    const fx = effectsAt(p);
    links.material.opacity = fx.links;
    beam.material.opacity = fx.beam * 0.6;
    beam.scale.set(1, beamLength * fx.beam + 0.001, 1);
  }

  // Ambient motion that runs while the visitor isn't scrolling: the scanner's shimmer, the river specks, the fireflies
  function tick(t) {
    laser.material.opacity = 0.12 + 0.12 * Math.sin(t * 3.3);
    const sp = shimmer.geometry.attributes.position;
    specks.forEach(([u, z], i) => {
      const [x, y, rz] = riverAt((u + t * 0.025) % 1);
      sp.array.set([x, y + 0.12, rz + z], i * 3);
    });
    sp.needsUpdate = true;
    if (fireflies) {
      const fp = fireflies.geometry.attributes.position;
      fireflies.userData.seeds.forEach(([x, y, z, o], i) => fp.array.set([x + Math.sin(t * 0.4 + o) * 1.2, y + Math.sin(t * 0.9 + o * 2) * 0.5, z + Math.cos(t * 0.3 + o) * 1.2], i * 3));
      fp.needsUpdate = true;
    }
  }

  pose(0);
  tick(0);
  return { scene, records, fireflies, pose, tick };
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
