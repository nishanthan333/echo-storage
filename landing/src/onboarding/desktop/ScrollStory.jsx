import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SceneCard, Search, Records, Answer, IconMark } from './Scenes.jsx';
import { buildLayouts, drawAt, sceneAt, restingLayout, typedChars, desktopBudget, PHOTO_LAYOUTS } from './scrollSwarm.js';
import { WIDE_PHOTOS } from './widePhotos.js';

gsap.registerPlugin(ScrollTrigger);
const SCENES = 5;

// The pinned full-bleed stage. Scroll progress p (0–5) drives everything: the canvas frame, which text card
// shows, the typed question and the progress bar. Nothing animates on a timer, so scrolling up rewinds it.
export default function ScrollStory({ journey: j, onEnd, onReady }) {
  const root = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const photo = useRef(null);
  const typed = useRef(null);
  const bar = useRef(null);

  // A layout effect, so GSAP's pin wrapper is removed before React removes the DOM it was wrapped around
  useLayoutEffect(() => {
    let live = true, built = null, p = 0, frame = 0, timer = 0;
    const ctx = canvas.current.getContext('2d');
    const photos = WIDE_PHOTOS[j.id];

    function paint() {
      frame = 0;
      if (!built) return;
      drawAt(ctx, built.layouts, p, built.width, built.height);
      const rest = restingLayout(p);
      root.current.dataset.scene = sceneAt(p);
      root.current.dataset.rest = rest ?? '';
      // At rest on a photo, the sharp photo fades in over the pixels
      const k = PHOTO_LAYOUTS.indexOf(rest);
      if (k >= 0 && photo.current.getAttribute('src') !== photos[k]) photo.current.src = photos[k];
      photo.current.dataset.on = k >= 0;
      typed.current.textContent = j.ask.question.slice(0, typedChars(p, j.ask.question.length));
      bar.current.style.transform = `scaleX(${p / SCENES})`;
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };

    async function build() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const r = stage.current.getBoundingClientRect();
      canvas.current.width = Math.round(r.width * dpr);
      canvas.current.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const next = await buildLayouts({ journey: j, photos, stage: stage.current, budget: desktopBudget(navigator), live: () => live });
      if (next && live) { built = next; schedule(); }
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

    const ready = setTimeout(() => onReady?.(), 100);

    // Rebuild the layouts for a new window size (ScrollTrigger refreshes the pin itself)
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { built = null; build(); }, 200);
    };
    addEventListener('resize', onResize);

    return () => {
      live = false;
      trigger.kill();
      cancelAnimationFrame(frame);
      clearTimeout(ready);
      clearTimeout(timer);
      removeEventListener('resize', onResize);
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
          <a className="dob-skip dob-stage-skip" href="#main" onClick={onEnd}>Skip to site</a>
          <div className="dob-right">
            <Records journey={j} />
            <Answer journey={j} />
            <IconMark journey={j} />
          </div>
          {[0, 1, 2, 3, 4].map(k => (
            <SceneCard key={k} journey={j} k={k} id={`dob-k${k}`}>
              {k === 3 && <Search question={j.ask.question} typedRef={typed} />}
            </SceneCard>
          ))}
        </div>
      </section>
    </div>
  );
}
