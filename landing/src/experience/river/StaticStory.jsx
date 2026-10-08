// The river story without 3D: six step cards listing their stops, for visitors who asked for less motion, are saving data or have no WebGL.
import { STEPS, STOPS, ANSWER } from './story.js';

const KIND = ['#ffffff', '#f59e0b', '#22c55e']; // paper, photo, drawing
const GLOW = '#2563eb';

// Dots grouped by kind in the cloud, the same three clusters as the 3D scene
const DOTS = Array.from({ length: 18 }, (_, i) => [160 + (i % 3) * 40 + ((i * 37) % 20) - 10, 56 + ((i * 53) % 24) - 12, i % 3]);

const Cloud = ({ lit = false }) => (
  <g>
    <ellipse cx="200" cy="56" rx="92" ry="38" fill="#334155" opacity=".5" />
    {DOTS.map(([x, y, k], i) => <circle key={i} cx={x} cy={y} r="3" fill={lit && k === 0 ? GLOW : KIND[k]} />)}
    {lit && <polyline points={DOTS.filter(d => d[2] === 0).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={GLOW} strokeWidth="1.2" />}
  </g>
);
const Person = () => (
  <g fill="#e2e8f0">
    <circle cx="276" cy="94" r="7" />
    <rect x="269" y="103" width="14" height="24" rx="7" />
  </g>
);

const ART = [
  <g key="create">
    <rect x="40" y="62" width="70" height="56" fill="#1e293b" />
    <path d="M34 64 L75 36 L116 64Z" fill="#334155" />
    {[0, 1, 2].map(i => <rect key={i} x={50 + i * 20} y="76" width="12" height="10" fill="#93c5fd" />)}
    {[0, 1, 2].map(i => <rect key={`r${i}`} x={122 + i * 18} y="124" width="12" height="4" fill={KIND[i]} />)}
  </g>,
  <g key="add" fill={GLOW}>
    <rect x="150" y="70" width="6" height="62" />
    <rect x="190" y="70" width="6" height="62" />
    <rect x="150" y="66" width="46" height="6" />
    {[0, 1, 2, 3, 4].map(i => <rect key={i} x={60 + i * 34} y="126" width="14" height="4" fill={KIND[i % 3]} />)}
  </g>,
  <g key="catalogue">
    {[0, 1, 2].map(lane => [0, 1, 2, 3].map(i => <rect key={`${lane}-${i}`} x={110 + i * 40} y={118 + lane * 8} width="16" height="4" fill={KIND[lane]} />))}
  </g>,
  <g key="index"><Cloud /></g>,
  <g key="ask"><Cloud lit /><Person /></g>,
  <g key="insight">
    <Cloud lit />
    <line x1="200" y1="76" x2="276" y2="88" stroke={GLOW} strokeWidth="2.5" />
    <Person />
  </g>,
];

function Art({ k }) {
  return (
    <svg viewBox="0 0 320 160" aria-hidden="true" focusable="false">
      <rect width="320" height="160" fill="#0b1220" />
      <rect y="112" width="320" height="48" fill="#111a2e" />
      <path d="M0 132 C 120 126, 180 140, 320 128" stroke="#1d4ed8" strokeWidth="14" fill="none" opacity=".7" />
      {ART[k]}
    </svg>
  );
}

export function AnswerCard({ ref, className = '' }) {
  return (
    <aside ref={ref} className={`river-answer ${className}`.trim()}>
      <p className="river-answer-kicker">Example answer</p>
      <p>{ANSWER.text}</p>
      <blockquote>{ANSWER.source}</blockquote>
    </aside>
  );
}

export default function StaticStory() {
  return (
    <section className="river-static" aria-label="The journey, step by step">
      <ol>
        {STEPS.map((name, s) => (
          <li key={name}>
            <Art k={s} />
            <h2>{`${s + 1} · ${name}`}</h2>
            {STOPS.filter(stop => stop.step === s).map(stop => (
              <div key={stop.heading} className="river-static-stop">
                <h3>{stop.heading}</h3>
                <p>{stop.body}</p>
              </div>
            ))}
          </li>
        ))}
      </ol>
      <AnswerCard className="river-answer-static" />
    </section>
  );
}
