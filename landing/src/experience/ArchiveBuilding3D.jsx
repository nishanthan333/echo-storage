import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { disposeScene } from './disposeScene.js';
import { buildBuildingModel } from './models/BuildingMeshGenerators.js';

// 5 Universal Preservation Floors along the Skyscraper
export const FLOORS = [
  {
    floorNumber: 1,
    id: 'ingestion-dock',
    name: 'Ground Floor: Ingestion Bay & Gate',
    shortName: '01. Ingestion Bay',
    subtitle: 'Automated Intake & Fixity Scanning',
    altitude: '12m (Ground Level)',
    color: 0x0284c7,
    glowColor: '#38bdf8',
    y: 0.8,
    cameraPos: [4.4, 2.0, 5.2],
    lookAt: [0, 1.2, 0],
    role: 'Physical & digital deposits arrive here. Laser pre-flight sweeps calculate bit-level SHA-256 fixity, identify file signatures against PRONOM (DROID), and neutralize zero-day threats in sandbox isolation.',
    telemetry: {
      protocol: 'PRONOM / DROID fmt/156',
      throughput: '1.2 GB/s Intake',
      fixity: 'SHA-256 Immediate',
      quarantine: 'Zero-Day Sandbox Clean',
    },
    actionLabel: 'Trigger Laser Intake Scan',
  },
  {
    floorNumber: 2,
    id: 'governance-vault',
    name: 'Floor 02: Cryptographic Governance Vault',
    shortName: '02. Governance Vault',
    subtitle: 'Two-Person Rule & Bit-Rot Immunity',
    altitude: '180m',
    color: 0x059669,
    glowColor: '#34d399',
    y: 5.0,
    cameraPos: [-4.2, 6.2, 5.0],
    lookAt: [0, 5.0, 0],
    role: 'Fortified dual-key custody chamber. No record can be purged without two cryptographically verified keys. Continuous background scrubbers cycle through files 24/7 to detect and repair silent bit rot.',
    telemetry: {
      protocol: 'Dual-Custody RFC 3161',
      scrubber: 'Continuous Fixity Loop',
      retention: '30-Day Soft Grace Window',
      bitRot: '0 Flips Detected',
    },
    actionLabel: 'Test Dual-Custody Lock',
  },
  {
    floorNumber: 3,
    id: 'viewer-study',
    name: 'Floor 03: Archival Study & Deep Viewer',
    shortName: '03. Archival Study',
    subtitle: 'CCO Metadata & Multi-Modal Inspection',
    altitude: '390m',
    color: 0x2563eb,
    glowColor: '#60a5fa',
    y: 9.2,
    cameraPos: [4.2, 10.4, 4.8],
    lookAt: [0, 9.2, 0],
    role: 'Holographic research lab for high-resolution asset analysis. Deep zooming into 100-megapixel architectural blueprints, CCO-compliant provenance tagging, and lossless audio/video playback.',
    telemetry: {
      standard: 'Cataloguing Cultural Objects (CCO)',
      resolution: 'Deep Zoom Gigapixel TIFF',
      provenance: 'Verifiable Chain of Custody',
      access: 'Role-Based Access Control (RBAC)',
    },
    actionLabel: 'Inspect Holographic Blueprint',
  },
  {
    floorNumber: 4,
    id: 'ai-neural',
    name: 'Floor 04: AI Neural Intelligence Center',
    shortName: '04. Neural Brain',
    subtitle: 'Vector Knowledge Core & Grounded QA',
    altitude: '610m',
    color: 0x8b5cf6,
    glowColor: '#a78bfa',
    y: 13.4,
    cameraPos: [-4.0, 14.6, 4.6],
    lookAt: [0, 13.4, 0],
    role: 'The cognitive heart of Echo Spaces. Vector embeddings index multi-decade institutional memory. When teams ask natural language questions, the neural brain synthesizes answers citing exact source passages.',
    telemetry: {
      model: 'Private In-VPC Vector Mesh',
      grounding: '100% Citations Verified',
      hallucinationRate: '0.0% Strict Guardrails',
      indexing: 'Cross-Collection Synapses',
    },
    actionLabel: 'Query Neural Vector Core',
  },
  {
    floorNumber: 5,
    id: 'cloud-pinnacle',
    name: 'Pinnacle: Sovereign Cloud & Exit Dock',
    shortName: '05. Cloud Pinnacle',
    subtitle: 'Zero Lock-In & Cloud Sovereignty',
    altitude: '840m (Stratosphere)',
    color: 0x38bdf8,
    glowColor: '#7dd3fc',
    y: 17.6,
    cameraPos: [4.0, 19.4, 6.2],
    lookAt: [0, 18.0, 0],
    role: 'Breaching the cloud line. Institutional sovereignty summit equipped with open standards broadcast array. Guarantees 1-click lossless BagIt (RFC 8493) export, private Docker/Terraform deployment, and zero vendor lock-in.',
    telemetry: {
      exportStandard: 'BagIt RFC 8493 Lossless',
      deployment: 'Self-Hosted Private VPC',
      lockIn: '0% Proprietary Barriers',
      cloudLayer: 'Stratospheric Preservation',
    },
    actionLabel: 'Download BagIt Manifest',
  },
];

// The building model saved by /models, or null when storage is blocked
function storedModel() {
  try {
    return localStorage.getItem('echo_selected_building_model');
  } catch {
    return null;
  }
}

export default function ArchiveBuilding3D({
  scrollProgress = 0,
  activeFloor = 0,
  onFloorClick,
  modelId,
}) {
  const mountRef = useRef(null);
  const [noWebGL, setNoWebGL] = useState(false);
  const scrollProgressRef = useRef(scrollProgress);

  // Determine active model from prop, URL search param ?model=, or localStorage
  const activeModelId =
    modelId ||
    (typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('model') ||
        storedModel() ||
        'ziggurat'
      : 'ziggurat');

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xeef3fb, 0.022);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      140
    );
    camera.position.set(...FLOORS[0].cameraPos);

    // No WebGL (switched off, blocked GPU, some remote desktops): show the fallback instead of a blank page
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setNoWebGL(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xe0f2fe, 2.2);
    sunLight.position.set(16, 32, 22);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.6);
    rimLight.position.set(-18, 12, -18);
    scene.add(rimLight);

    // --- Dynamic Building Construction ---
    const towerGroup = new THREE.Group();
    scene.add(towerGroup);

    // Build the selected model!
    buildBuildingModel(activeModelId, towerGroup);

    // Dynamic Floor point lights
    const floorLights = FLOORS.map((floor) => {
      const pLight = new THREE.PointLight(floor.color, 2.5, 8);
      pLight.position.set(0, floor.y + 1.2, 0);
      scene.add(pLight);
      return pLight;
    });

    // --- Mouse Parallax / Gentle Drag Interaction ---
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let rotOffsetX = 0;
    let rotOffsetY = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onPointerMove = (e) => {
      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        rotOffsetY += deltaX * 0.005;
        rotOffsetX += deltaY * 0.005;
        rotOffsetX = Math.max(-0.35, Math.min(0.35, rotOffsetX));
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // --- Resize Observer ---
    const handleResize = () => {
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // --- Camera Trajectory Function ---
    const getCameraTrajectory = (progress) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const totalSteps = FLOORS.length - 1;
      const segment = clamped * totalSteps;
      const fromIdx = Math.floor(segment);
      const toIdx = Math.min(fromIdx + 1, totalSteps);
      const frac = segment - fromIdx;

      // Smooth step
      const smoothFrac = frac * frac * (3 - 2 * frac);

      const fromFloor = FLOORS[fromIdx];
      const toFloor = FLOORS[toIdx];

      const camX = THREE.MathUtils.lerp(fromFloor.cameraPos[0], toFloor.cameraPos[0], smoothFrac);
      const camY = THREE.MathUtils.lerp(fromFloor.cameraPos[1], toFloor.cameraPos[1], smoothFrac);
      const camZ = THREE.MathUtils.lerp(fromFloor.cameraPos[2], toFloor.cameraPos[2], smoothFrac);

      const lookX = THREE.MathUtils.lerp(fromFloor.lookAt[0], toFloor.lookAt[0], smoothFrac);
      const lookY = THREE.MathUtils.lerp(fromFloor.lookAt[1], toFloor.lookAt[1], smoothFrac);
      const lookZ = THREE.MathUtils.lerp(fromFloor.lookAt[2], toFloor.lookAt[2], smoothFrac);

      return {
        pos: [camX, camY, camZ],
        lookAt: [lookX, lookY, lookZ],
      };
    };

    // --- Animation Loop ---
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // Subtle ambient tower rotation
      if (!isDragging) {
        towerGroup.rotation.y = Math.sin(time * 0.2) * 0.08;
      }

      // Compute camera along trajectory
      const traj = getCameraTrajectory(scrollProgressRef.current);

      const targetCamX = traj.pos[0] + rotOffsetY * 2.2;
      const targetCamY = traj.pos[1] + rotOffsetX * 1.5;
      const targetCamZ = traj.pos[2];

      camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 0.08);

      const lookTarget = new THREE.Vector3(traj.lookAt[0], traj.lookAt[1], traj.lookAt[2]);
      camera.lookAt(lookTarget);

      // Light emphasis for active floor
      const currentSegment = scrollProgressRef.current * (FLOORS.length - 1);
      floorLights.forEach((light, i) => {
        const dist = Math.abs(currentSegment - i);
        light.intensity = Math.max(0.6, 3.2 - dist * 1.8);
      });

      renderer.render(scene, camera);
    };

    animate();

    // --- Cleanup ---
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      disposeScene(scene);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [activeModelId]);

  if (noWebGL) {
    return (
      <div className="tower-3d-canvas tower-3d-fallback" role="note">
        The 3D view isn't available in this browser. The floor details still work.
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="tower-3d-canvas"
      role="region"
      aria-label={`${activeModelId} 3D Skyscraper Canvas`}
    />
  );
}
