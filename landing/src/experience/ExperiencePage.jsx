// /experience: the river of data. Scroll carries an organisation's records into Echo Spaces and back out as answers.
// The 3D scene only illustrates; the captions are the story, so the page reads the same without it.
import { useCallback, useEffect, useRef, useState } from 'react';
import { SiteHeader, SiteFooter } from '../SiteChrome.jsx';
import { STEPS, STOPS, STOP_COUNT, stopAt, firstStopOf, kickerFor, effectsAt, progressFrom } from './river/story.js';
import { prefersStatic, qualityFor } from './river/fallback.js';
import StaticStory, { AnswerCard } from './river/StaticStory.jsx';
import RiverCanvas from './river/RiverCanvas.jsx';
import './river/river.css';

const hasWindow = typeof window !== 'undefined';

export default function ExperiencePage() {
  const storyRef = useRef(null), answerRef = useRef(null), barRef = useRef(null);
  const [fallback, setFallback] = useState(() => !hasWindow || prefersStatic(window));
  const [quality] = useState(() => (hasWindow ? qualityFor(window) : 'lite'));
  const [stop, setStop] = useState(0);
  const fail = useCallback(() => setFallback(true), []);

  // Captions, progress bar and answer card follow scroll even before three.js has loaded
  useEffect(() => {
    if (fallback) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const p = progressFrom(storyRef.current.getBoundingClientRect(), window.innerHeight);
      setStop(stopAt(p));
      answerRef.current.style.opacity = effectsAt(p).answer;
      barRef.current.style.transform = `scaleX(${p / STOP_COUNT})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  }, [fallback]);

  // A step chip scrolls to just inside the start of that step's first stop
  const jump = k => {
    const el = storyRef.current;
    const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * (k / STOP_COUNT) + 1;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <>
      <SiteHeader current="/experience" />
      <main id="main" className="river-page">
        <section className="river-intro">
          <p className="eyebrow">The journey</p>
          <h1>Your archive's journey</h1>
          <p>Follow one organisation's records from the moment they're made to the answers they give back.</p>
          {!fallback && <p className="river-hint" aria-hidden="true">Scroll ↓</p>}
        </section>

        {fallback ? <StaticStory /> : (
          <section className="river-story" ref={storyRef} aria-label="The journey, step by step">
            <div className="river-stage">
              <RiverCanvas storyRef={storyRef} quality={quality} onFail={fail} />
              <div className="river-bar" aria-hidden="true"><i ref={barRef} /></div>
              <nav className="river-steps" aria-label="Steps">
                {STEPS.map((name, s) => (
                  <button key={name} type="button" aria-current={s === STOPS[stop].step ? 'step' : undefined} onClick={() => jump(firstStopOf(s))}>
                    <span className="river-step-n">{s + 1}</span> <span className="river-step-label">{name}</span>
                  </button>
                ))}
              </nav>
              <ol className="river-dots" aria-hidden="true">
                {STOPS.map((s, k) => <li key={s.heading} className={k === stop ? 'on' : undefined} />)}
              </ol>
              <ol className="river-captions">
                {STOPS.map((s, k) => (
                  <li key={s.heading} className={k === stop ? 'on' : undefined}>
                    <p className="river-cap-kicker">{kickerFor(k)}</p>
                    <h2>{s.heading}</h2>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
              <AnswerCard ref={answerRef} />
            </div>
          </section>
        )}

        <section className="river-outro">
          <h2>See it with your own archive.</h2>
          <a className="btn" href="/?request=demo#request">Request demo access</a>
        </section>
      </main>
      <SiteFooter current="/experience" />
    </>
  );
}
