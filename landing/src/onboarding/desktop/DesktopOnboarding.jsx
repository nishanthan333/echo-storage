import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import Logo from '../../Logo.jsx';
import { JOURNEYS, OTHER } from '../journeys.js';
import { persist, pendingDomain } from '../state.js';
import { motionOK } from '../PixelSwarm.js';
import { StaticStory, skipToSite } from './Scenes.jsx';
import './desktop.css';

const MOTION = motionOK(window);
// GSAP lives only in this chunk, so visitors who prefer less motion never download it
const ScrollStory = lazy(() => import('./ScrollStory.jsx'));
const scrollToEl = el => el?.scrollIntoView({ behavior: MOTION ? 'smooth' : 'auto' });

// First-visit desktop onboarding at the top of the landing page: pick an industry, then a story about it.
// See docs/superpowers/specs/2026-10-07-desktop-scroll-onboarding-design.md
export default function DesktopOnboarding({ storage, onPick }) {
  const [journey, setJourney] = useState(null);
  const [pending] = useState(() => pendingDomain(storage));
  const story = useRef(null);
  const pickY = useRef(0);
  // A reload mid-story would restore a scroll position deep in the page; start at the picker instead
  useEffect(() => {
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    return () => { history.scrollRestoration = 'auto'; };
  }, []);
  const save = view => { try { persist(storage, view); } catch {} };

  function choose(d) {
    if (d.id === OTHER.id) {
      save({ screen: 'site', domain: null });
      onPick(null);
      setJourney(null);
      // After React has unmounted the story, or the scroll would overshoot
      requestAnimationFrame(() => scrollToEl(document.getElementById('top')));
      return;
    }
    save({ screen: 'scene', domain: d.id, scene: 0 });
    onPick(d.id);
    setJourney(d);
    // A new scroll story scrolls itself in once its pin is measured (a pin refresh would cancel a smooth scroll);
    // otherwise (static story, or the same industry again) scroll now
    pickY.current = window.scrollY;
    if (!MOTION) requestAnimationFrame(() => { story.current.focus({ preventScroll: true }); scrollToEl(story.current); });
    else if (d.id === journey?.id) { story.current.focus({ preventScroll: true }); window.scrollTo({ top: story.current.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' }); }
  }
  // Finishing the story, or skipping, marks the onboarding done (keeping the industry if one was picked)
  const finish = () => save({ screen: 'site', domain: journey?.id ?? pending });

  return (
    <div className="dob">
      <section className="dob-picker" aria-labelledby="dob-title">
        <div className="dob-bar">
          <Logo href="#top" />
          <a className="dob-skip" href="#main" onClick={skipToSite(finish)}>Skip to site</a>
        </div>
        <p className="eyebrow">Welcome to Echo Spaces</p>
        <h2 id="dob-title">Which world are you from?</h2>
        <fieldset className="dob-tiles">
          <legend className="sr">Choose your industry</legend>
          {[...JOURNEYS, OTHER].map(d => (
            <button
              key={d.id} type="button"
              className={`dob-tile${d.thumb ? '' : ' wide'}${d.id === pending ? ' pending' : ''}${d.id === journey?.id ? ' chosen' : ''}`}
              style={d.thumb ? { backgroundImage: `url(${d.thumb})` } : undefined}
              aria-pressed={d.id === journey?.id}
              onClick={() => choose(d)}
            >
              <span>{d.label}</span>
            </button>
          ))}
        </fieldset>
        <p className="dob-hint">{journey ? 'Scroll ↓' : 'Pick your world, then scroll ↓'}</p>
      </section>
      <div ref={story} data-story tabIndex={-1}>
        {journey && (MOTION
          ? <Suspense fallback={<div style={{ minHeight: '100vh' }} />}><ScrollStory key={journey.id} journey={journey} onEnd={finish} scrollFrom={pickY.current} smooth /></Suspense>
          : <StaticStory key={journey.id} journey={journey} />)}
      </div>
    </div>
  );
}
