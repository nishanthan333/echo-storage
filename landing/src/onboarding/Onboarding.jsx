import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, MagnifyingGlass } from '@phosphor-icons/react';
import { JOURNEYS, OTHER } from './journeys.js';
import { SCENES, loadState, persist, fromSaved, pick, next, back, skip, sceneFromHash } from './state.js';
import { PixelSwarm, motionOK } from './PixelSwarm.js';
import { playScene } from './motions.js';
import './onboarding.css';

const MOTION = motionOK(window);
const here = () => location.pathname + location.search;

// First-visit phone onboarding: pick a domain, then a 5-scene journey made for it, then the (tailored) landing page.
// See docs/superpowers/specs/2026-10-07-mobile-onboarding-journey-design.md
export default function Onboarding({ storage, onDone }) {
  const [initial] = useState(() => fromSaved(loadState(storage)));
  const [view, setView] = useState(initial);
  const from = useRef(null);

  // Save progress on every change. Finishing hands over to the site.
  useEffect(() => {
    try { persist(storage, view); } catch {}
    if (view.screen === 'site') {
      history.replaceState(null, '', here());
      onDone();
    }
  }, [view]);

  // Match the address bar to the starting screen (a shared #s3 link without saved progress shows the picker)
  useEffect(() => {
    history.replaceState(null, '', initial.screen === 'scene' ? `#s${initial.scene + 1}` : here());
  }, []);

  // The browser back button and the back gesture step through scenes
  useEffect(() => {
    const onPop = () => setView(v => {
      const n = sceneFromHash(location.hash);
      if (n < 0) return { screen: 'picker' };
      return v.domain ? { screen: 'scene', domain: v.domain, scene: n } : v;
    });
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  function go(v, forward) {
    if (v.screen === 'scene') history[forward ? 'pushState' : 'replaceState'](null, '', `#s${v.scene + 1}`);
    if (v.screen === 'picker') history.replaceState(null, '', here());
    setView(v);
  }

  if (view.screen === 'picker') {
    return <Picker onPick={(id, rect) => { from.current = rect; go(pick(id), true); }} />;
  }
  if (view.screen === 'site') return null;
  const journey = JOURNEYS.find(j => j.id === view.domain);
  return (
    <Journey
      key={journey.id} journey={journey} scene={view.scene} resumed={view === initial} from={from}
      onNext={() => go(next(view), true)} onBack={() => go(back(view), false)} onSkip={() => go(skip(view), true)}
    />
  );
}

function Picker({ onPick }) {
  return (
    <main className="ob ob-picker">
      <p className="eyebrow">Welcome to Echo Spaces</p>
      <h1>Which world are you from?</h1>
      <fieldset className="ob-tiles">
        <legend className="sr">Choose your industry</legend>
        {[...JOURNEYS, OTHER].map((d, i) => (
          <button
            key={d.id} type="button" className={`ob-tile${d.thumb ? '' : ' wide'}`}
            style={{ '--i': i, backgroundImage: d.thumb ? `url(${d.thumb})` : undefined }}
            onClick={e => {
              const r = e.currentTarget.getBoundingClientRect();
              onPick(d.id, { x: r.left, y: r.top, width: r.width, height: r.height });
            }}
          >
            <span>{d.label}</span>
          </button>
        ))}
      </fieldset>
    </main>
  );
}

function Journey({ journey: j, scene, resumed, from, onNext, onBack, onSkip }) {
  const stage = useRef(null);
  const canvas = useRef(null);
  const heading = useRef(null);
  const swarm = useRef(null);
  const swipe = useRef(null);
  const [settled, setSettled] = useState(!MOTION);
  const [note, setNote] = useState(resumed);
  const [photoOk, setPhotoOk] = useState(true);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(false), 1500);
    return () => clearTimeout(t);
  }, []);

  // One swarm for the whole journey, so particles carry over from scene to scene
  useEffect(() => {
    if (!MOTION) return;
    swarm.current = new PixelSwarm(canvas.current);
    let width = innerWidth;
    const onResize = () => {
      if (innerWidth === width) return; // ignore the address bar showing and hiding
      width = innerWidth;
      const sw = swarm.current;
      const b = stage.current.getBoundingClientRect();
      sw.snap();
      sw.photo = null;
      sw.set([]);
      sw.resize(b.width, b.height);
      setSettled(true);
    };
    addEventListener('resize', onResize);
    return () => { removeEventListener('resize', onResize); swarm.current.snap(); };
  }, []);

  // Each scene: focus its heading, then play its swarm. Moving on snaps the swarm to its end state.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    if (scene > 0) from.current = null;
    if (!MOTION) return;
    let live = true;
    setSettled(false);
    playScene(scene, { swarm: swarm.current, journey: j, stage: stage.current, from: scene === 0 ? from.current : null, live: () => live })
      .catch(() => {})
      .finally(() => { if (live) setSettled(true); });
    return () => { live = false; swarm.current?.snap(); };
  }, [scene]);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onBack();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onNext, onBack]);

  // Swipe left or right; tap the left third to go back and the rest to go on
  const onPointerDown = e => { swipe.current = { x: e.clientX, y: e.clientY, moved: false }; };
  const onPointerUp = e => {
    const s = swipe.current;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      s.moved = true;
      if (dx < 0) onNext(); else onBack();
    }
  };
  const onClick = e => {
    if (swipe.current?.moved || e.target.closest('button, a')) return;
    if (e.clientX < innerWidth / 3) onBack(); else onNext();
  };

  return (
    <main
      className="ob ob-stage" ref={stage} style={{ '--accent': j.accent, '--glow': j.glow }}
      data-scene={scene} data-settled={settled} data-motion={MOTION}
      onPointerDown={onPointerDown} onPointerUp={onPointerUp} onClick={onClick}
    >
      {photoOk && <img className="ob-photo" src={j.photo} alt={j.photoAlt} onError={() => setPhotoOk(false)} />}
      {MOTION && <canvas className="ob-canvas" ref={canvas} aria-hidden="true" />}
      <div className="ob-top">
        <div className="ob-progress" role="progressbar" aria-valuemin={1} aria-valuemax={SCENES} aria-valuenow={scene + 1} aria-valuetext={`Step ${scene + 1} of ${SCENES}`}>
          {Array.from({ length: SCENES }, (_, i) => <i key={i} className={i <= scene ? 'on' : ''} />)}
        </div>
        <button type="button" className="ob-skip" onClick={onSkip}>Skip</button>
      </div>
      {note && <p className="ob-note glass" role="status">Welcome back, picking up where you left off</p>}
      <Scene key={scene} n={scene} journey={j} heading={heading} onFinish={onNext} />
      <nav className="ob-nav" aria-label="Journey">
        <button type="button" className="ob-back" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Back</button>
        {scene < SCENES - 1 && <button type="button" className="btn" onClick={onNext}>Next<ArrowRight size={18} aria-hidden="true" /></button>}
      </nav>
    </main>
  );
}

function Card({ eyebrow, title, heading, children }) {
  return (
    <div className="ob-card glass">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id="ob-h" ref={heading} tabIndex={-1}>{title}</h2>
      {children}
    </div>
  );
}

function Scene({ n, journey: j, heading, onFinish }) {
  if (n === 0) {
    return (
      <section className="ob-scene" aria-labelledby="ob-h">
        <Card eyebrow={j.label} title={j.hero} heading={heading}><p>{j.sub}</p></Card>
      </section>
    );
  }
  if (n === 1) {
    return (
      <section className="ob-scene" aria-labelledby="ob-h">
        <Card eyebrow="What goes wrong" title={j.risk.title} heading={heading}><p>{j.risk.body}</p></Card>
      </section>
    );
  }
  if (n === 2) {
    return (
      <section className="ob-scene" aria-labelledby="ob-h">
        <div className="ob-records" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="ob-record" data-swarm-card>{i % 4 === 0 && <span>{j.records[i / 4]}</span>}</div>
          ))}
        </div>
        <Card eyebrow="Kept safe" title="Every record checked, and linked to its story." heading={heading}>
          <p>Echo Spaces checks every file for silent damage, keeps every version, and needs two people to approve a deletion.</p>
        </Card>
      </section>
    );
  }
  if (n === 3) return <AskScene journey={j} heading={heading} />;
  const Icon = j.icon;
  return (
    <section className="ob-scene ob-final" aria-labelledby="ob-h">
      <div className="ob-icon" data-swarm-icon><Icon size={150} weight="fill" aria-hidden="true" /></div>
      <Card eyebrow="Made for you" title={`Made for ${j.label.toLowerCase()}.`} heading={heading}>
        <p>Your archive, kept safe and put to work.</p>
        <button type="button" className="btn" onClick={onFinish}>See Echo Spaces for {j.short}<ArrowRight size={18} aria-hidden="true" /></button>
      </Card>
    </section>
  );
}

// Types the question out letter by letter (all at once without motion)
function useTyping(text, on) {
  const [n, setN] = useState(on ? 0 : text.length);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setN(k => {
      if (k >= text.length) clearInterval(t);
      return Math.min(k + 1, text.length);
    }), 28);
    return () => clearInterval(t);
  }, [text, on]);
  return text.slice(0, n);
}

function AskScene({ journey: j, heading }) {
  const { company, question, answer, source } = j.ask;
  const typed = useTyping(question, MOTION);
  return (
    <section className="ob-scene ob-ask" aria-labelledby="ob-h">
      <Card eyebrow="Ask it" title="Ask it anything." heading={heading}>
        <p className="ob-search">
          <MagnifyingGlass size={18} aria-hidden="true" />
          <span className="sr">{question}</span>
          <span aria-hidden="true">{typed}</span>
        </p>
      </Card>
      <div className="ob-answer glass" data-swarm-answer>
        <p className="eyebrow">Example · {company}</p>
        <p>{answer}</p>
        <figure className="ob-source">
          <figcaption>{source.title} · {source.meta}</figcaption>
          <blockquote>“<mark>{source.cited}</mark>”</blockquote>
        </figure>
      </div>
    </section>
  );
}
