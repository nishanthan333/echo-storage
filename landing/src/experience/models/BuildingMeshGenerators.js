import * as THREE from 'three';

// Metadata and architectural specs for each building option
export const BUILDING_OPTIONS = [
  {
    id: 'ziggurat',
    name: 'Stepped Terraced Sky Ziggurat',
    tagline: 'Monumental Institutional Permanence & Hanging Cloud Terraces',
    philosophy:
      'Inspired by ancient libraries and monumental stone architecture fused with modern glass atriums. 5 wide stepped terraces taper gracefully as they climb into the stratosphere, offering expansive balconies, colonnaded rooms, and hanging cloud courtyards.',
    strengths: [
      'Very clear, natural floor-by-floor distinction with expansive room depth',
      'Timeless cultural archive aesthetic representing eternal preservation',
      'Wide walkable terraces with visible room interiors from multiple angles',
    ],
    materials: 'Basalt slate slabs, fluted titanium columns, illuminated glass pavilions, warm amber & cyan neon accents',
    cloudStyle: 'Mist drifting across upper terraces, with Floor 5 piercing dense clouds into sunlit sky',
  },
  {
    id: 'hex-hive',
    name: 'Modular Hexagonal Hive Spire',
    tagline: 'High-Tech Geometric Pods & Interlocking Data Chambers',
    philosophy:
      'A cyber-preservation fortress built of interlocking hexagonal prism modules stacked at alternating 60-degree rotations around an exposed titanium exoskeleton spine. Each floor is a self-contained hexagonal chamber with panoramic cutaway bay windows.',
    strengths: [
      'High-tech, precision engineering feel reflecting bit-level checksum fixity',
      'Unique hexagonal room geometry with angled panoramic glass viewports',
      'Exposed mechanical support trusses and magnetic docking collars',
    ],
    materials: 'Matte titanium frame, dark graphite hex-plates, frosted cyan glass, amber hazard telemetry',
    cloudStyle: 'Clouds parting around angular hex facets, with upper docking pods enveloped in sky mist',
  },
  {
    id: 'crystal-monolith',
    name: 'Crystalline Diamond Monolith (The Shard)',
    tagline: 'Ultra-Sleek Contemporary Skyscraper with Open Cutaway Facade',
    philosophy:
      'A soaring, faceted glass and steel obelisk that tapers dramatically toward an angled crown in the clouds. The front facade features an architectural cutaway cross-section, revealing all 5 stacked floors illuminated inside like a full-scale museum section model.',
    strengths: [
      'Sleek modern institutional skyscraper aesthetic (like The Shard / One World Trade)',
      'Immediate, intuitive dollhouse cutaway showing room relationships simultaneously',
      'Dramatic needle crown puncturing the cloud ceiling with high-altitude broadcast beacon',
    ],
    materials: 'Mirror-finish structural glass, brushed chrome mullions, illuminated white oak & neon floors',
    cloudStyle: 'Tower spire rises directly through thick stratospheric cloud layers into clear blue sky',
  },
  {
    id: 'floating-citadel',
    name: 'Levitating Stratospheric Ring Citadel',
    tagline: 'Zero-Gravity Levitating Pavilions & Vertical Light Beams',
    philosophy:
      'Five vertically stacked levitating circular pavilion platforms hovering in anti-gravity alignment, bound by a central vertical quantum light elevator beam. Each platform slowly drifts with subtle harmonic floating waves.',
    strengths: [
      'Striking futuristic visual that emphasizes cloud ascent and zero lock-in freedom',
      '360-degree panoramic glass dome rooms with unobstructed interior visibility',
      'Orbital telemetry beacons and rings circling each floating platform',
    ],
    materials: 'Pearl-white aerodynamic composite rings, cyan magnetic levitation glow, crystalline glass domes',
    cloudStyle: 'Lower platforms emerge from ground fog; upper 2 platforms float above sea of clouds',
  },
  {
    id: 'dna-helix',
    name: 'Spiral DNA Helix Citadel',
    tagline: 'Double-Helix Ribbon Architecture & Cantilevered Capsules',
    philosophy:
      'Two intertwining structural helical ribbons winding upwards around a central glowing data beam, with five curved glass room capsules cantilevered outward at progressive spiral angles.',
    strengths: [
      'Symbolizes the immutable "DNA of institutional memory"',
      'Dynamic corkscrew ascent as camera orbits up the building',
      'Organic parametric curves meeting futuristic datastreams',
    ],
    materials: 'Dark titanium ribbon struts, glowing neon lattice rungs, aerodynamic panoramic glass capsules',
    cloudStyle: 'Upper helix wraps into fluffy stratospheric cloud clusters',
  },
];

// Helper to create common cloud puffs
export function createClouds(group, baseY = 15.0, count = 50) {
  const cloudPuffGeo = new THREE.DodecahedronGeometry(1.5, 1);
  const cloudPuffMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0.05,
    transparent: true,
    opacity: 0.42,
  });

  for (let c = 0; c < count; c++) {
    const puff = new THREE.Mesh(cloudPuffGeo, cloudPuffMat);
    const angle = Math.random() * Math.PI * 2;
    const dist = 3.5 + Math.random() * 7.5;
    const height = baseY + Math.random() * 8.5;
    puff.position.set(Math.cos(angle) * dist, height, Math.sin(angle) * dist);
    const s = 0.8 + Math.random() * 1.5;
    puff.scale.set(s, s * 0.65, s);
    group.add(puff);
  }
}

// 1. ZIGGURAT GENERATOR
export function buildZiggurat(group) {
  const floorWidths = [6.2, 5.0, 4.0, 3.0, 2.0];
  const floorHeights = [0.8, 5.0, 9.2, 13.4, 17.6];
  const floorColors = [0x0284c7, 0x059669, 0x2563eb, 0x8b5cf6, 0x38bdf8];

  // Foundation Plinth
  const baseGeo = new THREE.BoxGeometry(7.2, 1.2, 7.2);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.3 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = -0.6;
  group.add(base);

  floorWidths.forEach((w, idx) => {
    const y = floorHeights[idx];
    const color = floorColors[idx];

    // Stepped Terrace Platform
    const terraceGeo = new THREE.BoxGeometry(w, 0.4, w);
    const terraceMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 });
    const terrace = new THREE.Mesh(terraceGeo, terraceMat);
    terrace.position.y = y;
    group.add(terrace);

    // Glowing Terrace Edge Trim
    const trimGeo = new THREE.BoxGeometry(w + 0.1, 0.08, w + 0.1);
    const trimMat = new THREE.MeshBasicMaterial({ color });
    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.position.y = y + 0.15;
    group.add(trim);

    // Colonnaded Glass Pavilion Room on terrace
    const roomW = w * 0.68;
    const roomH = 2.8;
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.28,
      roughness: 0.1,
      transmission: 0.85,
      thickness: 0.5,
    });

    const roomGeo = new THREE.BoxGeometry(roomW, roomH, roomW);
    const room = new THREE.Mesh(roomGeo, glassMat);
    room.position.set(0, y + roomH / 2 + 0.2, 0);
    group.add(room);

    // Columns around pavilion
    const colGeo = new THREE.CylinderGeometry(0.08, 0.08, roomH, 12);
    const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85 });
    const half = roomW / 2;
    [
      [-half, -half],
      [half, -half],
      [-half, half],
      [half, half],
    ].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(cx, y + roomH / 2 + 0.2, cz);
      group.add(col);
    });

    // Interior Glowing Core Pod
    const podGeo = new THREE.DodecahedronGeometry(0.5, 0);
    const podMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.6,
      roughness: 0.2,
    });
    const pod = new THREE.Mesh(podGeo, podMat);
    pod.position.set(0, y + 1.2, 0);
    group.add(pod);
  });

  // Crown Temple Spire on top level
  const spireGeo = new THREE.ConeGeometry(0.2, 3.2, 16);
  const spireMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.95 });
  const spire = new THREE.Mesh(spireGeo, spireMat);
  spire.position.y = 22.0;
  group.add(spire);

  createClouds(group, 15.0, 60);
}

// 2. HEX HIVE GENERATOR
export function buildHexHive(group) {
  const floorHeights = [0.8, 5.0, 9.2, 13.4, 17.6];
  const floorColors = [0x0284c7, 0x059669, 0x2563eb, 0x8b5cf6, 0x38bdf8];

  // Central Vertical Elevator Mast
  const mastGeo = new THREE.CylinderGeometry(0.7, 0.7, 22.0, 16);
  const mastMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.2 });
  const mast = new THREE.Mesh(mastGeo, mastMat);
  mast.position.y = 11.0;
  group.add(mast);

  // 4 Corner Structural Trusses
  const trussGeo = new THREE.CylinderGeometry(0.08, 0.08, 22.0, 8);
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 });
  [
    [1.8, 1.8],
    [-1.8, 1.8],
    [-1.8, -1.8],
    [1.8, -1.8],
  ].forEach(([tx, tz]) => {
    const t = new THREE.Mesh(trussGeo, trussMat);
    t.position.set(tx, 11.0, tz);
    group.add(t);
  });

  // Stacked Hexagonal Prism Pods (alternating 60 deg rotations)
  floorHeights.forEach((y, idx) => {
    const color = floorColors[idx];
    const hexGroup = new THREE.Group();
    hexGroup.position.y = y + 1.4;
    hexGroup.rotation.y = idx * (Math.PI / 3);

    // Hexagonal Pod Body
    const hexGeo = new THREE.CylinderGeometry(1.9, 1.9, 2.4, 6);
    const hexMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.25,
      wireframe: false,
    });
    const hexMesh = new THREE.Mesh(hexGeo, hexMat);
    hexGroup.add(hexMesh);

    // Cutaway Glass Bay Window on front facets
    const glassGeo = new THREE.CylinderGeometry(1.88, 1.88, 2.36, 6, 1, true, 0, Math.PI * 0.8);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.35,
      roughness: 0.1,
      transmission: 0.85,
      side: THREE.DoubleSide,
    });
    const glassWindow = new THREE.Mesh(glassGeo, glassMat);
    hexGroup.add(glassWindow);

    // Glowing Neon Hex Rim Rings
    const rimGeo = new THREE.RingGeometry(1.92, 1.98, 6);
    const rimMat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const rimTop = new THREE.Mesh(rimGeo, rimMat);
    rimTop.rotation.x = Math.PI / 2;
    rimTop.position.y = 1.22;
    hexGroup.add(rimTop);

    const rimBottom = new THREE.Mesh(rimGeo, rimMat);
    rimBottom.rotation.x = Math.PI / 2;
    rimBottom.position.y = -1.22;
    hexGroup.add(rimBottom);

    // Interior Diagnostic Hologram Core
    const coreGeo = new THREE.OctahedronGeometry(0.5, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    hexGroup.add(core);

    group.add(hexGroup);
  });

  // Top Quantum Dish
  const dishGeo = new THREE.SphereGeometry(1.0, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const dishMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, side: THREE.DoubleSide });
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.rotation.x = -Math.PI / 1.5;
  dish.position.set(0, 21.0, -0.4);
  group.add(dish);

  createClouds(group, 15.0, 60);
}

// 3. CRYSTALLINE DIAMOND MONOLITH (THE SHARD)
export function buildCrystalMonolith(group) {
  const floorHeights = [0.8, 5.0, 9.2, 13.4, 17.6];
  const floorColors = [0x0284c7, 0x059669, 0x2563eb, 0x8b5cf6, 0x38bdf8];

  // Foundation
  const baseGeo = new THREE.BoxGeometry(5.2, 1.0, 5.2);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = -0.5;
  group.add(base);

  // Faceted Tapering Monolith Shell (Rear & Sides)
  const towerHeight = 22.5;
  const shellGeo = new THREE.CylinderGeometry(0.6, 2.5, towerHeight, 4, 1, false, Math.PI / 4);
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.85,
    roughness: 0.2,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.set(0, towerHeight / 2, -0.6);
  group.add(shell);

  // Front Open Cutaway Glass Facade
  const glassFacadeGeo = new THREE.BoxGeometry(4.0, towerHeight, 0.08);
  const glassFacadeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.22,
    transmission: 0.9,
    roughness: 0.05,
  });
  const glassFacade = new THREE.Mesh(glassFacadeGeo, glassFacadeMat);
  glassFacade.position.set(0, towerHeight / 2, 1.4);
  group.add(glassFacade);

  // Structural Mullions along glass face
  const mullionMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const vMullionGeo = new THREE.BoxGeometry(0.04, towerHeight, 0.1);
  const leftMullion = new THREE.Mesh(vMullionGeo, mullionMat);
  leftMullion.position.set(-1.8, towerHeight / 2, 1.42);
  group.add(leftMullion);

  const rightMullion = new THREE.Mesh(vMullionGeo, mullionMat);
  rightMullion.position.set(1.8, towerHeight / 2, 1.42);
  group.add(rightMullion);

  // 5 Stacked Glass Floor Slabs Inside Cutaway
  floorHeights.forEach((y, idx) => {
    const color = floorColors[idx];
    const width = 3.6 - idx * 0.45;

    // Floor Slab
    const slabGeo = new THREE.BoxGeometry(width, 0.2, 2.8);
    const slabMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85 });
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.set(0, y, 0);
    group.add(slab);

    // Glowing Ceiling Light Panel
    const ceilingGeo = new THREE.BoxGeometry(width - 0.2, 0.05, 2.4);
    const ceilingMat = new THREE.MeshBasicMaterial({ color });
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.position.set(0, y + 3.2, 0);
    group.add(ceiling);

    // Interior Room Exhibition Display
    const displayGeo = new THREE.IcosahedronGeometry(0.48, 1);
    const displayMat = new THREE.MeshStandardMaterial({
      color,
      wireframe: true,
      emissive: color,
      emissiveIntensity: 0.7,
    });
    const display = new THREE.Mesh(displayGeo, displayMat);
    display.position.set(0, y + 1.2, 0.2);
    group.add(display);
  });

  // Crown Diamond Spire Peak
  const crownGeo = new THREE.ConeGeometry(0.4, 3.8, 4);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.95 });
  const crown = new THREE.Mesh(crownGeo, crownMat);
  crown.rotation.y = Math.PI / 4;
  crown.position.set(0, 23.0, 0);
  group.add(crown);

  createClouds(group, 15.0, 60);
}

// 4. LEVITATING STRATOSPHERIC RINGS
export function buildFloatingCitadel(group) {
  const floorHeights = [0.8, 5.0, 9.2, 13.4, 17.6];
  const floorColors = [0x0284c7, 0x059669, 0x2563eb, 0x8b5cf6, 0x38bdf8];

  // Foundation Ground Station
  const baseGeo = new THREE.CylinderGeometry(3.8, 4.4, 1.2, 32);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = -0.6;
  group.add(base);

  // Central Vertical Quantum Light Column
  const columnGeo = new THREE.CylinderGeometry(0.3, 0.3, 23.0, 24, 1, true);
  const columnMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const column = new THREE.Mesh(columnGeo, columnMat);
  column.position.y = 11.5;
  group.add(column);

  // 5 Levitating Floating Rings / Discs
  floorHeights.forEach((y, idx) => {
    const color = floorColors[idx];
    const ringGroup = new THREE.Group();
    ringGroup.position.y = y;

    // Aerodynamic Floating Disc
    const discGeo = new THREE.CylinderGeometry(2.3, 2.0, 0.3, 32);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.3,
      roughness: 0.2,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    ringGroup.add(disc);

    // Glowing Underside Levitation Ring
    const underGeo = new THREE.TorusGeometry(1.8, 0.06, 12, 36);
    const underMat = new THREE.MeshBasicMaterial({ color });
    const under = new THREE.Mesh(underGeo, underMat);
    under.rotation.x = Math.PI / 2;
    under.position.y = -0.16;
    ringGroup.add(under);

    // Panoramic Transparent Glass Dome Chamber
    const domeGeo = new THREE.SphereGeometry(1.9, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      transmission: 0.9,
      side: THREE.DoubleSide,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.y = 0.15;
    ringGroup.add(dome);

    // Interior Levitating Memory Crystal
    const crystalGeo = new THREE.OctahedronGeometry(0.5, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.75,
      roughness: 0.15,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.set(0, 1.0, 0);
    ringGroup.add(crystal);

    // Orbital Satellite Beacon Ring around disc
    const orbitGeo = new THREE.TorusGeometry(2.7, 0.02, 8, 36);
    const orbitMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4 });
    const orbit = new THREE.Mesh(orbitGeo, orbitMat);
    orbit.rotation.x = Math.PI / 2;
    ringGroup.add(orbit);

    group.add(ringGroup);
  });

  // Top Sky Spire Transmitter
  const spireGeo = new THREE.CylinderGeometry(0.04, 0.12, 3.6, 16);
  const spireMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.95 });
  const spire = new THREE.Mesh(spireGeo, spireMat);
  spire.position.y = 22.0;
  group.add(spire);

  createClouds(group, 14.0, 70);
}

// 5. DNA HELIX GENERATOR (Standard)
export function buildDnaHelix(group) {
  const floorHeights = [0.8, 5.0, 9.2, 13.4, 17.6];
  const floorColors = [0x0284c7, 0x059669, 0x2563eb, 0x8b5cf6, 0x38bdf8];

  const towerHeight = 22.0;
  const helixRadius = 1.65;
  const totalRevolutions = 2.4;
  const segments = 120;

  const pts1 = [];
  const pts2 = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const a = t * Math.PI * 2 * totalRevolutions;
    const y = t * towerHeight;
    pts1.push(new THREE.Vector3(Math.cos(a) * helixRadius, y, Math.sin(a) * helixRadius));
    pts2.push(new THREE.Vector3(Math.cos(a + Math.PI) * helixRadius, y, Math.sin(a + Math.PI) * helixRadius));
  }

  const c1 = new THREE.CatmullRomCurve3(pts1);
  const c2 = new THREE.CatmullRomCurve3(pts2);

  const tube1 = new THREE.Mesh(
    new THREE.TubeGeometry(c1, 100, 0.12, 10, false),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85 })
  );
  const tube2 = new THREE.Mesh(
    new THREE.TubeGeometry(c2, 100, 0.12, 10, false),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85 })
  );
  group.add(tube1);
  group.add(tube2);

  // Central Core Beam
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, towerHeight, 20),
    new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.35 })
  );
  beam.position.y = towerHeight / 2;
  group.add(beam);

  // 5 Capsules
  floorHeights.forEach((y, idx) => {
    const color = floorColors[idx];
    const angle = idx * 1.35;
    const cap = new THREE.Group();
    cap.position.set(Math.cos(angle) * 2.3, y, Math.sin(angle) * 2.3);

    const deck = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.4, 0.2, 20),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85 })
    );
    cap.add(deck);

    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(1.38, 1.38, 2.2, 20, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.3, transmission: 0.85 })
    );
    glass.position.y = 1.1;
    cap.add(glass);

    const core = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6 })
    );
    core.position.y = 1.0;
    cap.add(core);

    group.add(cap);
  });

  createClouds(group, 15.0, 50);
}

// Master model builder selector
export function buildBuildingModel(modelId, group) {
  switch (modelId) {
    case 'ziggurat':
      buildZiggurat(group);
      break;
    case 'hex-hive':
      buildHexHive(group);
      break;
    case 'crystal-monolith':
      buildCrystalMonolith(group);
      break;
    case 'floating-citadel':
      buildFloatingCitadel(group);
      break;
    case 'dna-helix':
    default:
      buildDnaHelix(group);
      break;
  }
}
