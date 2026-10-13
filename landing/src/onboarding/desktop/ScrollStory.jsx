import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SceneCard, Search, Records, Answer, IconMark, skipToSite } from './Scenes.jsx';
import { sceneAt } from './progress.js';
import { chatAt, chatLength } from '../chat.js';
import { widePhoto } from './widePhotos.js';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
const SCENES = 5;

// The pinned full-bleed stage. Scroll progress p (0–5) picks the scene (its photo and text card) and fills the
// progress bar. The "Ask it" chat plays on a clock from the moment its scene shows, and restarts if it shows again.
export default function ScrollStory({ journey: j, onEnd, scrollFrom, smooth }) {
  const root = useRef(null);
  const typed = useRef(null);
  const answer = useRef(null);
  const bar = useRef(null);

  // A layout effect, so GSAP's pin wrapper is removed before React removes the DOM it was wrapped around
  useLayoutEffect(() => {
    let live = true, p = 0, frame = 0, frame2 = 0, frame3 = 0, chatFrame = 0, shown = -1;
    const { question, answer: reply } = j.ask;

    function chat(start) {
      const c = chatAt(performance.now() - start, question, reply);
      typed.current.textContent = c.question;
      answer.current.textContent = c.answer;
      root.current.dataset.source = c.source;
      chatFrame = c.done ? 0 : requestAnimationFrame(() => chat(start));
    }

    function paint() {
      frame = 0;
      const scene = sceneAt(p);
      if (scene !== shown) {
        shown = scene;
        root.current.dataset.scene = scene;
        cancelAnimationFrame(chatFrame);
        if (scene === 3) chat(performance.now());
      }
      bar.current.style.transform = `scaleX(${p / SCENES})`;
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };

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

    // The story plays itself: scroll to the middle of each scene and hold there so its text can be read (the chat
    // scene holds until its answer has played out). The moment the visitor scrolls, clicks or presses a key, it stops for good and they drive.
    let auto = null;
    const INPUTS = ['wheel', 'touchstart', 'keydown', 'mousedown'];
    const stopAuto = () => { auto?.kill(); INPUTS.forEach(e => removeEventListener(e, stopAuto)); };
    function autoplay() {
      const step = (trigger.end - trigger.start) / SCENES;
      auto = gsap.timeline({ onComplete: stopAuto });
      const hold = k => (k === 4 ? chatLength(question, reply) / 1000 + 2.5 : 3);
      for (let k = 0; k < SCENES; k++) {
        auto.to(window, { scrollTo: trigger.start + (k + 0.5) * step, duration: smooth ? (k === 0 ? 2.4 : 1.6) : 0, ease: 'power1.inOut' }, k === 0 ? 0 : `+=${hold(k)}`);
      }
      INPUTS.forEach(e => addEventListener(e, stopAuto, { passive: true }));
    }

    // After ScrollTrigger has measured the pin: start the story (unless the visitor already moved on)
    let scrolled = scrollFrom == null;
    const onRefresh = () => {
      if (!scrolled) {
        scrolled = true;
        // One frame later: ScrollTrigger restores the old scroll position at the end of its refresh
        frame3 = requestAnimationFrame(() => {
          if (live && Math.abs(scrollY - scrollFrom) < 40) {
            // Focus leaves the tile, so Space scrolls the page instead of re-picking
            root.current.closest('[data-story]')?.focus({ preventScroll: true });
            autoplay();
          }
        });
      }
    };
    ScrollTrigger.addEventListener('refresh', onRefresh);
    if (!scrolled) frame2 = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      live = false;
      stopAuto();
      trigger.kill();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(frame2);
      cancelAnimationFrame(frame3);
      cancelAnimationFrame(chatFrame);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
    };
  }, [j]);

  return (
    // GSAP wraps the pinned section in a spacer; this outer div stays React's, so unmounting never fails
    <div>
      <section
        ref={root} className="dob-stage" data-scene="0"
        style={{ '--accent': j.accent, '--glow': j.glow }} aria-label={`${j.label}: how Echo Spaces helps`}
      >
        <div className="dob-stage-inner">
          {/* Every scene's photo, full resolution, crossfading as the scenes change */}
          {[0, 1, 2, 3, 4].map(k => <img key={k} className="dob-photo" data-k={k} src={widePhoto(j.id, k)} alt={k === 0 ? j.photoAlt : ''} />)}
          <div className="dob-progress" aria-hidden="true"><i ref={bar} /></div>
          <a className="dob-skip dob-stage-skip" href="#main" onClick={skipToSite(onEnd)}>Skip to site</a>
          {[0, 1, 2, 3, 4].map(k => (
            <SceneCard key={k} journey={j} k={k} id={`dob-k${k}`}>
              {k === 3 && <Search question={j.ask.question} typedRef={typed} />}
            </SceneCard>
          ))}
          <div className="dob-right">
            <Records journey={j} />
            <Answer journey={j} answerRef={answer} />
            <IconMark journey={j} />
          </div>
        </div>
      </section>
    </div>
  );
}
