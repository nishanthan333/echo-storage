import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, MagnifyingGlass, CheckCircle } from '@phosphor-icons/react';
import { JOURNEYS, OTHER } from './journeys.js';
import { SCENES, loadState, persist, fromSaved, pick, next, back, skip, sceneFromHash } from './state.js';
import { PixelSwarm, motionOK } from './PixelSwarm.js';
import { playScene, scenePhoto } from './motions.js';
import './onboarding.css';

const MOTION = motionOK(window);
// Example version counts for the three records on the "Kept safe" scene
const RECORD_VERSIONS = [4, 2, 7];
// The current URL without the ?onboarding= switch (and without the hash), so a reload doesn't restart onboarding
const here = () => {
  const q = new URLSearchParams(location.search);
  q.delete('onboarding');
  const rest = q.toString();
  return location.pathname + (rest ? `?${rest}` : '');
};

// First-visit phone onboarding: pick a domain, then a 5-scene journey made for it, then the (tailored) landing page.
// See docs/superpowers/specs/2026-10-07-mobile-onboarding-journey-design.md
export default function Onboarding({ storage, onDone }) {
  const [initial] = useState(() => fromSaved(loadState(storage)));
  const [view, setView] = useState(initial);
  const from = useRef(null);
  // Scene index of the history entry the journey started on (-1: the picker's entry; a resumed visitor starts on their scene's entry)
  const base = useRef(initial.screen === 'scene' ? initial.scene : -1);
  // Scene index of the current history entry, and whether we are walking history back to the base entry to finish
  const pos = useRef(base.current);
  const finishing = useRef(false);
  // True from an in-app history.back() until its popstate arrives, so a quick double tap on Back can't pop twice
  const popping = useRef(false);
  const popTimer = useRef(0);
  // Set once a journey has been shown, so a picker that follows it takes focus
  const mounted = useRef(initial.screen === 'scene');

  // Save progress on every change. Finishing hands over to the site.
  useEffect(() => {
    try { persist(storage, view); } catch {}
    if (view.screen !== 'site') {
      pos.current = view.screen === 'scene' ? view.scene : -1;
      if (view.screen === 'scene') mounted.current = true;
      return;
    }
    // Drop the scene entries we pushed, so the site's back gesture leaves onboarding instead of stepping through scenes
    const steps = pos.current - base.current;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      removeEventListener('popstate', finish);
      history.replaceState(null, '', here());
      onDone();
    };
    if (steps > 0) {
      finishing.current = true;
      addEventListener('popstate', finish);
      setTimeout(finish, 600); // in case the browser never reports the pop
      history.go(-steps);
    } else finish();
  }, [view]);

  // Match the address bar to the starting screen (a shared #s3 link without saved progress shows the picker)
  useEffect(() => {
    history.replaceState(null, '', initial.screen === 'scene' ? `#s${initial.scene + 1}` : here());
  }, []);

  // The browser back button and the back gesture step through scenes
  useEffect(() => {
    const onPop = () => finishing.current || (popping.current = false, clearTimeout(popTimer.current), setView(v => {
      const n = sceneFromHash(location.hash);
      if (n < 0) return { screen: 'picker' };
      return v.domain ? { screen: 'scene', domain: v.domain, scene: n } : v;
    }));
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  function go(v) {
    if (v.screen === 'scene') history.pushState(null, '', `#s${v.scene + 1}`);
    setView(v);
  }

  // In-app Back undoes the push (so the system back gesture stays in step); at the base entry there is nothing to undo
  function goBack() {
    if (popping.current) return;
    if (view.screen === 'scene' && view.scene > base.current) {
      popping.current = true;
      popTimer.current = setTimeout(() => { popping.current = false; }, 500);
      history.back();
      return;
    }
    const v = back(view);
    history.replaceState(null, '', v.screen === 'scene' ? `#s${v.scene + 1}` : here());
    base.current = v.screen === 'scene' ? v.scene : -1;
    setView(v);
  }

  if (view.screen === 'picker') {
    return <Picker focusOnMount={mounted.current} onPick={(id, rect) => { from.current = rect; go(pick(id)); }} />;
  }
  if (view.screen === 'site') return null;
  const journey = JOURNEYS.find(j => j.id === view.domain);
  return (
    <Journey
      key={journey.id} journey={journey} scene={view.scene} resumed={view === initial} from={from}
      onNext={() => go(next(view))} onBack={goBack} onSkip={() => go(skip(view))}
    />
  );
}

function Picker({ onPick, focusOnMount }) {
  const heading = useRef(null);
  // Back from a journey unmounts the focused button, so put focus on the heading (not on the page's very first load)
  useEffect(() => { if (focusOnMount) heading.current?.focus({ preventScroll: true }); }, []);
  return (
    <main className="ob ob-picker">
      <p className="eyebrow">Welcome to Echo Spaces</p>
      <h1 ref={heading} tabIndex={-1}>Which world are you from?</h1>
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
  const [replay, setReplay] = useState(0);
  const lastScene = useRef(null);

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
      setReplay(r => r + 1); // play the current scene again at the new size
    };
    addEventListener('resize', onResize);
    return () => { removeEventListener('resize', onResize); swarm.current.snap(); };
  }, []);

  // Load the next scene's photos ahead of time, so its morph has its target ready
  useEffect(() => {
    const next = scene + 1 < SCENES ? [scenePhoto(j, scene + 1)] : [];
    if (scene + 1 === 2) next.push(...j.recordPhotos);
    for (const url of next) new Image().src = url;
  }, [scene]);

  // Each scene: focus its heading, then play its swarm. Moving on snaps the swarm to its end state.
  useEffect(() => {
    if (lastScene.current !== scene) heading.current?.focus({ preventScroll: true });
    lastScene.current = scene;
    if (scene > 0) from.current = null;
    if (!MOTION) return;
    let live = true;
    setSettled(false);
    playScene(scene, { swarm: swarm.current, journey: j, stage: stage.current, from: scene === 0 ? from.current : null, live: () => live })
      .catch(() => {})
      .finally(() => { if (live) setSettled(true); });
    return () => { live = false; swarm.current?.snap(); };
  }, [scene, replay]);

  useEffect(() => {
    const onKey = e => {
      if (e.repeat) return;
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
    if (swipe.current?.moved || e.target.closest('button, a, .ob-nav, .ob-top, .ob-note')) return;
    if (e.clientX < innerWidth / 3) onBack(); else onNext();
  };

  return (
    <main
      className="ob ob-stage" ref={stage} style={{ '--accent': j.accent, '--glow': j.glow }}
      data-scene={scene} data-settled={settled} data-motion={MOTION}
      onPointerDown={onPointerDown} onPointerUp={onPointerUp} onClick={onClick}
    >
      {/* Scenes 1–2 show the main photo, scenes 3–5 their own backdrop; a photo that fails to load just hides */}
      <img
        key={scenePhoto(j, scene)} className="ob-photo" src={scenePhoto(j, scene)} alt={scene < 2 ? j.photoAlt : ''}
        onError={e => { e.currentTarget.hidden = true; }}
      />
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
        <ul className="ob-records">
          {j.records.map((name, i) => (
            <li key={name} className="ob-record">
              {/* The "file" the pixels pour into */}
              <div className="ob-record-file" data-swarm-card>
                <img src={j.recordPhotos[i]} alt="" onError={e => { e.currentTarget.hidden = true; }} />
              </div>
              <div className="ob-record-body">
                <p className="ob-record-name">{name}</p>
                <p><CheckCircle size={16} weight="fill" aria-hidden="true" />Checked today · {RECORD_VERSIONS[i]} versions</p>
              </div>
            </li>
          ))}
        </ul>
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
