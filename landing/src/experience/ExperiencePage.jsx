import { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Cpu,
  DownloadSimple,
  Sparkle,
  Check,
  Eye,
  CaretUp,
  CaretDown,
  ArrowDown,
  ArrowUp,
} from '@phosphor-icons/react';
import { SiteHeader } from '../SiteChrome.jsx';
import ArchiveBuilding3D, { FLOORS } from './ArchiveBuilding3D.jsx';
import './experience.css';

export default function ExperiencePage() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeFloorIndex, setActiveFloorIndex] = useState(0);
  const [testActionStatus, setTestActionStatus] = useState({});

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const screenRef = useRef(null);

  // Lock document body scroll on mount
  useEffect(() => {
    const origOverflow = document.body.style.overflow;
    const origHeight = document.body.style.height;
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100%';

    return () => {
      document.body.style.overflow = origOverflow;
      document.body.style.height = origHeight;
    };
  }, []);

  // Smooth virtual scroll animation loop
  useEffect(() => {
    let animId;

    const tick = () => {
      animId = requestAnimationFrame(tick);

      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) > 0.0005) {
        const next = current + diff * 0.1;
        currentProgressRef.current = next;
        setScrollProgress(next);

        // Update active floor (0 to 4)
        const totalSteps = FLOORS.length - 1;
        const floorIdx = Math.min(
          totalSteps,
          Math.max(0, Math.round(next * totalSteps))
        );
        setActiveFloorIndex(floorIdx);
      }
    };

    tick();
    return () => cancelAnimationFrame(animId);
  }, []);

  // Wheel listener: scrolling moves up/down the building, not the page
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      e.preventDefault();
      // Scrolling down (deltaY > 0) ascends up the building
      const sensitivity = 0.00085;
      const nextTarget = Math.max(
        0,
        Math.min(1, targetProgressRef.current + e.deltaY * sensitivity)
      );
      targetProgressRef.current = nextTarget;
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  // Touch swipe handling
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;

    let touchStartY = 0;

    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length === 1) {
        e.preventDefault();
        const currentY = e.touches[0].clientY;
        const deltaY = touchStartY - currentY;
        touchStartY = currentY;

        const sensitivity = 0.0025;
        const nextTarget = Math.max(
          0,
          Math.min(1, targetProgressRef.current + deltaY * sensitivity)
        );
        targetProgressRef.current = nextTarget;
      }
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  // Keyboard navigation (Arrow keys, PageUp, PageDown)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const step = 1 / (FLOORS.length - 1);
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        targetProgressRef.current = Math.min(1, targetProgressRef.current + step);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        targetProgressRef.current = Math.max(0, targetProgressRef.current - step);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Jump to specific floor via buttons
  const jumpToFloor = (floorIdx) => {
    const step = 1 / (FLOORS.length - 1);
    targetProgressRef.current = Math.max(0, Math.min(1, floorIdx * step));
  };

  const currentFloor = FLOORS[activeFloorIndex] || FLOORS[0];

  // Room interactive test actions
  const handleRoomAction = (floorId) => {
    setTestActionStatus((prev) => ({
      ...prev,
      [floorId]: 'processing',
    }));

    setTimeout(() => {
      setTestActionStatus((prev) => ({
        ...prev,
        [floorId]: 'success',
      }));
    }, 600);

    if (floorId === 'cloud-pinnacle') {
      const content = `BagIt-Version: 1.0
Tag-File-Character-Encoding: UTF-8

# ECHO SPACES SOVEREIGN CLOUD EXIT (RFC 8493)
# Generated at Cloud Pinnacle Summit (840m altitude)
# Standards: Lossless CCO Metadata, SHA-256 Bit-Level Fixity

manifest-sha256.txt:
a7f9c2e08819db3f5647719be09c73e1c6b5413f19e4873ab3d0f04c62e15bc9  data/floor01/intake_scan_1954_blueprint.tiff
e89d120fb36164aecc284091a13e55c706c5478419cf525b42d76a3ff8129e01  data/floor02/governance_audit_ledger_1892.pdf
62e185c7b941dc458bfa745129c55b6348ef52da7010ca4e24ef482701f544ea  data/floor03/high_res_folk_heritage_1971.wav
9d3fa62771b058c4f518e95c102a7b8e19c351f0447385a5e91bb847e2469a13  data/floor04/neural_embeddings_matrix.bin
f450bc367d19b48f8a17726354bc7834a9ef1c46399081e7d838965042be6a90  data/floor05/sovereign_charter_deed_1983.pdf

# Open Standards Provenance:
metadata/cco-provenance.json [Cataloguing Cultural Objects Core Schema]
`;
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'echo-spaces-cloud-manifest.txt';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="tower-page-locked" ref={screenRef}>
      {/* Locked Header */}
      <SiteHeader current="/experience" />

      {/* Main Locked 3D Viewport & Interactive Overlay */}
      <main className="tower-screen-viewport">
        {/* Three.js Cyber-Vault Skyscraper to the Clouds */}
        <ArchiveBuilding3D
          scrollProgress={scrollProgress}
          activeFloor={activeFloorIndex}
          onFloorClick={jumpToFloor}
        />

        {/* Sci-Fi Atmospheric Vignette */}
        <div className="tower-vignette" />

        {/* Top Telemetry & Segmented Floor Track */}
        <div className="elevator-hud-top">
          <div className="hud-telemetry-badge">
            <span className="beacon-dot" />
            <span>
              ELEVATOR: {currentFloor.shortName.toUpperCase()} • ALTITUDE:{' '}
              {currentFloor.altitude}
            </span>
          </div>

          <div className="floor-segmented-track">
            {FLOORS.map((fl, idx) => {
              const isPassed = activeFloorIndex > idx;
              const isActive = activeFloorIndex === idx;
              return (
                <div
                  key={fl.id}
                  className={`track-segment ${isPassed ? 'passed' : ''} ${isActive ? 'active' : ''}`}
                  title={fl.name}
                />
              );
            })}
            <div className="scroll-hint-pill">
              <ArrowDown size={14} weight="bold" />
              <span>Scroll to ascend floors ↑↓</span>
            </div>
          </div>

          <a
            href="/models"
            className="hud-telemetry-badge"
            style={{ textDecoration: 'none', cursor: 'pointer' }}
            title="Compare 5 building architectural options side-by-side"
          >
            <span>🏛️ Compare 3D Models</span>
          </a>
        </div>

        {/* Cloud Pinnacle Summit Banner (Visible at Floor 5) */}
        {activeFloorIndex === 4 && (
          <div className="cloud-summit-banner">
            <span>☁️ Stratospheric Cloud Sovereignty Achieved (840m)</span>
            <a className="btn" href="/?request=demo#request">
              Request Demo Access
            </a>
          </div>
        )}

        {/* Elevator Quick Jump Floor Selector (Right HUD) */}
        <div className="elevator-floor-selector" role="toolbar" aria-label="Elevator Floors">
          <div style={{ textAlign: 'center', marginBottom: 4 }}>
            <span style={{ font: '700 0.6875rem var(--mono)', color: 'var(--muted)' }}>
              ELEVATOR
            </span>
          </div>
          {FLOORS.slice()
            .reverse()
            .map((fl) => {
              const idx = fl.floorNumber - 1;
              return (
                <button
                  key={fl.id}
                  type="button"
                  className={`floor-jump-btn ${activeFloorIndex === idx ? 'active' : ''}`}
                  onClick={() => jumpToFloor(idx)}
                  title={fl.name}
                >
                  <span>F{fl.floorNumber}</span>
                  <span style={{ fontSize: '0.75rem' }}>{fl.shortName.split('. ')[1]}</span>
                </button>
              );
            })}
        </div>

        {/* Active Floor Room Narrative Card (Left HUD) */}
        <div className="room-narrative-card">
          <div className="room-card-header">
            <span
              className="floor-number-badge"
              style={{ backgroundColor: currentFloor.glowColor }}
            >
              FLOOR 0{currentFloor.floorNumber}
            </span>
            <span className="altitude-meter">ALTITUDE: {currentFloor.altitude}</span>
          </div>

          <h2>{currentFloor.name.split(': ')[1]}</h2>
          <div className="room-subtitle">{currentFloor.subtitle}</div>

          <p className="room-desc">{currentFloor.role}</p>

          {/* Room Telemetry Readouts */}
          <div className="telemetry-grid">
            {Object.entries(currentFloor.telemetry).map(([key, val]) => (
              <div key={key} className="telemetry-item">
                <span className="telemetry-label">{key}</span>
                <span className="telemetry-val">{val}</span>
              </div>
            ))}
          </div>

          {/* Interactive Room Test Drive & Quick Floor Arrows */}
          <div className="room-action-row">
            <button
              type="button"
              className="btn"
              style={{ minHeight: 38, padding: '0 16px', fontSize: '0.8125rem' }}
              onClick={() => handleRoomAction(currentFloor.id)}
              disabled={testActionStatus[currentFloor.id] === 'processing'}
            >
              {currentFloor.id === 'ingestion-dock' && <Cpu size={16} />}
              {currentFloor.id === 'governance-vault' && <ShieldCheck size={16} />}
              {currentFloor.id === 'viewer-study' && <Eye size={16} />}
              {currentFloor.id === 'ai-neural' && <Sparkle size={16} />}
              {currentFloor.id === 'cloud-pinnacle' && <DownloadSimple size={16} />}
              <span>
                {testActionStatus[currentFloor.id] === 'processing'
                  ? 'Executing...'
                  : currentFloor.actionLabel}
              </span>
            </button>

            <div className="room-nav-arrows">
              <button
                type="button"
                className="nav-arrow-btn"
                onClick={() => jumpToFloor(activeFloorIndex - 1)}
                disabled={activeFloorIndex <= 0}
                title="Go to lower floor"
                aria-label="Lower floor"
              >
                <CaretDown size={18} weight="bold" />
              </button>
              <button
                type="button"
                className="nav-arrow-btn"
                onClick={() => jumpToFloor(activeFloorIndex + 1)}
                disabled={activeFloorIndex >= FLOORS.length - 1}
                title="Go to upper floor"
                aria-label="Upper floor"
              >
                <CaretUp size={18} weight="bold" />
              </button>
            </div>

            {testActionStatus[currentFloor.id] === 'success' && (
              <span className="room-test-result">
                <Check size={14} weight="bold" />
                <span>
                  {currentFloor.id === 'ingestion-dock' && 'Scan verified: SHA-256 clean'}
                  {currentFloor.id === 'governance-vault' && 'Dual custody policy confirmed'}
                  {currentFloor.id === 'viewer-study' && 'Hologram CCO viewer calibrated'}
                  {currentFloor.id === 'ai-neural' && 'Vector synapse answered with citations'}
                  {currentFloor.id === 'cloud-pinnacle' && 'BagIt RFC 8493 manifest exported'}
                </span>
              </span>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
