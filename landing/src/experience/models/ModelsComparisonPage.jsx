import { useState, useEffect } from 'react';
import {
  Check,
  ArrowRight,
  ArrowsLeftRight,
  SquaresFour,
  Cube,
  Buildings,
  Sparkle,
} from '@phosphor-icons/react';
import { SiteHeader, SiteFooter } from '../../SiteChrome.jsx';
import BuildingCard3D from './BuildingCard3D.jsx';
import { BUILDING_OPTIONS } from './BuildingMeshGenerators.js';
import './models.css';

export default function ModelsComparisonPage() {
  const [viewMode, setViewMode] = useState('dual'); // 'dual' | 'grid'
  const [leftModelId, setLeftModelId] = useState('ziggurat');
  const [rightModelId, setRightModelId] = useState('hex-hive');
  const [selectedModelId, setSelectedModelId] = useState(() => {
    return localStorage.getItem('echo_selected_building_model') || 'ziggurat';
  });
  const [toastMessage, setToastMessage] = useState(null);

  const leftModel = BUILDING_OPTIONS.find((m) => m.id === leftModelId) || BUILDING_OPTIONS[0];
  const rightModel = BUILDING_OPTIONS.find((m) => m.id === rightModelId) || BUILDING_OPTIONS[1];

  const handleSelectModel = (model) => {
    setSelectedModelId(model.id);
    localStorage.setItem('echo_selected_building_model', model.id);
    setToastMessage(`Selected "${model.name}" for the /experience elevator!`);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  return (
    <div className="models-page">
      <SiteHeader current="/models" />

      <main className="wrap">
        {/* Hero Section */}
        <section className="models-hero">
          <p className="eyebrow">3D Architectural Concept Lab</p>
          <h1>Compare preservation tower models side-by-side.</h1>
          <p className="lede">
            Explore 5 distinct architectural interpretations for Echo Spaces' building to the
            clouds. Drag each model to rotate in 3D, compare their structural philosophies, and
            pick the design that works best for your experience.
          </p>

          {/* View Mode Toggle */}
          <div className="models-mode-bar" role="toolbar" aria-label="View mode">
            <button
              type="button"
              className={`models-mode-btn ${viewMode === 'dual' ? 'active' : ''}`}
              onClick={() => setViewMode('dual')}
            >
              <ArrowsLeftRight size={18} />
              <span>Side-by-Side Dual View</span>
            </button>
            <button
              type="button"
              className={`models-mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <SquaresFour size={18} />
              <span>All 5 Models Grid</span>
            </button>
          </div>
        </section>

        {/* View Mode 1: Side-by-Side Dual Comparison */}
        {viewMode === 'dual' && (
          <div>
            <div className="dual-selector-row">
              <div className="dual-select-box">
                <label htmlFor="left-select">Building Option A (Left)</label>
                <select
                  id="left-select"
                  value={leftModelId}
                  onChange={(e) => setLeftModelId(e.target.value)}
                >
                  {BUILDING_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="dual-vs-badge">VS</div>

              <div className="dual-select-box">
                <label htmlFor="right-select">Building Option B (Right)</label>
                <select
                  id="right-select"
                  value={rightModelId}
                  onChange={(e) => setRightModelId(e.target.value)}
                >
                  {BUILDING_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="dual-container">
              {/* Left Model Card */}
              <article className={`model-card glass ${selectedModelId === leftModel.id ? 'is-active-choice' : ''}`}>
                <div className="model-canvas-box">
                  <div className="model-canvas-badge">
                    {selectedModelId === leftModel.id ? 'CURRENT SELECTION' : 'OPTION A'}
                  </div>
                  <div className="model-rotate-hint">Drag to rotate 3D</div>
                  <BuildingCard3D modelId={leftModel.id} height={420} />
                </div>
                <div className="model-card-body">
                  <h3>{leftModel.name}</h3>
                  <div className="model-tagline">{leftModel.tagline}</div>
                  <p className="model-philosophy">{leftModel.philosophy}</p>

                  <ul className="model-strengths-list">
                    {leftModel.strengths.map((str, i) => (
                      <li key={i} className="model-strength-item">
                        <Check size={16} color="var(--accent)" weight="bold" style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="model-meta-box">
                    <div>
                      <span className="model-meta-label">Materials: </span>
                      <span>{leftModel.materials}</span>
                    </div>
                    <div>
                      <span className="model-meta-label">Cloud Transition: </span>
                      <span>{leftModel.cloudStyle}</span>
                    </div>
                  </div>

                  <div className="model-action-row">
                    <button
                      type="button"
                      className={`btn ${selectedModelId === leftModel.id ? '' : 'ghost'}`}
                      style={{ flex: 1 }}
                      onClick={() => handleSelectModel(leftModel)}
                    >
                      {selectedModelId === leftModel.id ? <Check size={16} weight="bold" /> : <Cube size={16} />}
                      <span>{selectedModelId === leftModel.id ? 'Selected Active Model' : 'Select This Building'}</span>
                    </button>
                    <a className="btn" href={`/experience?model=${leftModel.id}`}>
                      <span>Test Drive</span>
                      <ArrowRight size={15} />
                    </a>
                  </div>
                </div>
              </article>

              {/* Right Model Card */}
              <article className={`model-card glass ${selectedModelId === rightModel.id ? 'is-active-choice' : ''}`}>
                <div className="model-canvas-box">
                  <div className="model-canvas-badge">
                    {selectedModelId === rightModel.id ? 'CURRENT SELECTION' : 'OPTION B'}
                  </div>
                  <div className="model-rotate-hint">Drag to rotate 3D</div>
                  <BuildingCard3D modelId={rightModel.id} height={420} />
                </div>
                <div className="model-card-body">
                  <h3>{rightModel.name}</h3>
                  <div className="model-tagline">{rightModel.tagline}</div>
                  <p className="model-philosophy">{rightModel.philosophy}</p>

                  <ul className="model-strengths-list">
                    {rightModel.strengths.map((str, i) => (
                      <li key={i} className="model-strength-item">
                        <Check size={16} color="var(--accent)" weight="bold" style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="model-meta-box">
                    <div>
                      <span className="model-meta-label">Materials: </span>
                      <span>{rightModel.materials}</span>
                    </div>
                    <div>
                      <span className="model-meta-label">Cloud Transition: </span>
                      <span>{rightModel.cloudStyle}</span>
                    </div>
                  </div>

                  <div className="model-action-row">
                    <button
                      type="button"
                      className={`btn ${selectedModelId === rightModel.id ? '' : 'ghost'}`}
                      style={{ flex: 1 }}
                      onClick={() => handleSelectModel(rightModel)}
                    >
                      {selectedModelId === rightModel.id ? <Check size={16} weight="bold" /> : <Cube size={16} />}
                      <span>{selectedModelId === rightModel.id ? 'Selected Active Model' : 'Select This Building'}</span>
                    </button>
                    <a className="btn" href={`/experience?model=${rightModel.id}`}>
                      <span>Test Drive</span>
                      <ArrowRight size={15} />
                    </a>
                  </div>
                </div>
              </article>
            </div>
          </div>
        )}

        {/* View Mode 2: All 5 Models Grid */}
        {viewMode === 'grid' && (
          <div className="models-grid">
            {BUILDING_OPTIONS.map((model) => {
              const isSelected = selectedModelId === model.id;
              return (
                <article key={model.id} className={`model-card glass ${isSelected ? 'is-active-choice' : ''}`}>
                  <div className="model-canvas-box">
                    <div className="model-canvas-badge">
                      {isSelected ? 'ACTIVE CHOICE' : model.name.split(' (')[0]}
                    </div>
                    <div className="model-rotate-hint">Drag to rotate 3D</div>
                    <BuildingCard3D modelId={model.id} height={340} />
                  </div>

                  <div className="model-card-body">
                    <h3>{model.name}</h3>
                    <div className="model-tagline">{model.tagline}</div>
                    <p className="model-philosophy">{model.philosophy}</p>

                    <ul className="model-strengths-list">
                      {model.strengths.map((str, i) => (
                        <li key={i} className="model-strength-item">
                          <Check size={16} color="var(--accent)" weight="bold" style={{ flexShrink: 0, marginTop: 2 }} />
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="model-action-row">
                      <button
                        type="button"
                        className={`btn ${isSelected ? '' : 'ghost'}`}
                        style={{ flex: 1 }}
                        onClick={() => handleSelectModel(model)}
                      >
                        {isSelected ? <Check size={16} weight="bold" /> : <Cube size={16} />}
                        <span>{isSelected ? 'Active Model' : 'Select This Building'}</span>
                      </button>
                      <a className="btn" href={`/experience?model=${model.id}`}>
                        <ArrowRight size={16} />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Toast Notification on Selection */}
      {toastMessage && (
        <div className="selection-toast">
          <span>{toastMessage}</span>
          <a className="btn" href={`/experience?model=${selectedModelId}`}>
            Open /experience with this model →
          </a>
        </div>
      )}

      <SiteFooter current="/models" />
    </div>
  );
}
