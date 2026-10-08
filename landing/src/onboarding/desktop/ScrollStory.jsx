import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SceneCard, Search, Records, Answer, IconMark, skipToSite } from './Scenes.jsx';
import { buildLayouts, drawAt, sceneAt, restingLayout, shownScene, typedChars, desktopBudget } from './scrollSwarm.js';
import { WIDE_PHOTOS } from './widePhotos.js';

gsap.registerPlugin(ScrollTrigger);
const SCENES = 5;

// The pinned full-bleed stage. Scroll progress p (0–5) drives everything: the canvas frame, which text card
// shows, the typed question and the progress bar. Nothing animates on a timer, so scrolling up rewinds it.
export default function ScrollStory({ journey: j, onEnd, scrollFrom, smooth }) {
  const root = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const photo = useRef(null);
  const typed = useRef(null);
  const bar = useRef(null);

  // A layout effect, so GSAP's pin wrapper is removed before React removes the DOM it was wrapped around
  useLayoutEffect(() => {
    let live = true, built = null, p = 0, frame = 0, frame2 = 0, frame3 = 0, buildId = 0, size = '';
    const ctx = canvas.current.getContext('2d');
    const photos = WIDE_PHOTOS[j.id];

    function paint() {
      frame = 0;
      const rest = restingLayout(p);
      root.current.dataset.scene = shownScene(p);
      root.current.dataset.rest = rest ?? '';
      // The sharp photo fades in only where the pixels rest on the main photo. The mid-story photos (layouts 3, 5, 7)
      // are passed in about 20px of scroll, so showing them would only flicker.
      if (photo.current.getAttribute('src') !== photos[0]) photo.current.src = photos[0];
      photo.current.dataset.on = rest === 1;
      typed.current.textContent = j.ask.question.slice(0, typedChars(p, j.ask.question.length));
      bar.current.style.transform = `scaleX(${p / SCENES})`;
      if (built) drawAt(ctx, built.layouts, p, built.width, built.height);
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };

    // The old layouts keep drawing until the new ones are ready; a generation counter drops stale results
    async function build() {
      const gen = ++buildId;
      const r = stage.current.getBoundingClientRect();
      size = `${Math.round(r.width)}x${Math.round(r.height)}`;
      let next = null;
      try {
        next = await buildLayouts({ journey: j, photos, stage: stage.current, budget: desktopBudget(navigator), live: () => live });
      } catch { /* keep the previous layouts */ }
      if (!next || !live || gen !== buildId) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.current.width = Math.round(r.width * dpr);
      canvas.current.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      built = next;
      schedule();
    }
    build();

    const trigger = ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: () => `+=${innerHeight * SCENES}`,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: self => { p = self.progress * SCENES; schedule(); },
      onLeave: onEnd,
    });

    // After ScrollTrigger has measured the pin: scroll to the stage (unless the visitor already moved on),
    // and rebuild the layouts whenever the stage size changed (window resize)
    let scrolled = scrollFrom == null;
    const onRefresh = () => {
      if (!scrolled) {
        scrolled = true;
        // One frame later: ScrollTrigger restores the old scroll position at the end of its refresh
        frame3 = requestAnimationFrame(() => {
          if (live && Math.abs(scrollY - scrollFrom) < 40) {
            // Focus leaves the tile, so Space scrolls the page instead of re-picking
            root.current.closest('[data-story]')?.focus({ preventScroll: true });
            scrollTo({ top: trigger.start, behavior: smooth ? 'smooth' : 'auto' });
          }
        });
      }
      const r = stage.current.getBoundingClientRect();
      if (`${Math.round(r.width)}x${Math.round(r.height)}` !== size) build();
    };
    ScrollTrigger.addEventListener('refresh', onRefresh);
    if (!scrolled) frame2 = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      live = false;
      trigger.kill();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(frame2);
      cancelAnimationFrame(frame3);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
    };
  }, [j]);

  return (
    // GSAP wraps the pinned section in a spacer; this outer div stays React's, so unmounting never fails
    <div>
      <section
        ref={root} className="dob-stage" data-scene="0" data-rest=""
        style={{ '--accent': j.accent, '--glow': j.glow }} aria-label={`${j.label}: how Echo Spaces helps`}
      >
        <div className="dob-stage-inner" ref={stage}>
          <canvas className="dob-canvas" ref={canvas} aria-hidden="true" />
          <img className="dob-photo" ref={photo} alt="" data-on="false" />
          <div className="dob-progress" aria-hidden="true"><i ref={bar} /></div>
          <a className="dob-skip dob-stage-skip" href="#main" onClick={skipToSite(onEnd)}>Skip to site</a>
          {[0, 1, 2, 3, 4].map(k => (
            <SceneCard key={k} journey={j} k={k} id={`dob-k${k}`}>
              {k === 3 && <Search question={j.ask.question} typedRef={typed} />}
            </SceneCard>
          ))}
          <div className="dob-right">
            <Records journey={j} />
            <Answer journey={j} />
            <IconMark journey={j} />
          </div>
        </div>
      </section>
    </div>
  );
}
