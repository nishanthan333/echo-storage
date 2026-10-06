import { useRef, useState } from 'react';
import { Pause, Play } from '@phosphor-icons/react';

const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Hero loop shared by the landing page and /ask: muted, pausable, and left on its poster frame for reduced motion
export default function LoopVideo({ src, poster }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(!reducedMotion);
  function toggle() {
    const v = ref.current;
    if (v.paused) { v.play().catch(() => {}); setPlaying(true); } else { v.pause(); setPlaying(false); }
  }
  return (
    <div className="hero-media">
      {/* React doesn't render the muted attribute, so some browsers block autoplay; mute and start it ourselves */}
      <video ref={el => { ref.current = el; if (el && !reducedMotion) { el.muted = true; el.play().catch(() => {}); } }}
        src={src} poster={poster} autoPlay={!reducedMotion} muted loop playsInline preload="metadata" aria-hidden="true" />
      {!reducedMotion && (
        <button type="button" className="hero-pause" onClick={toggle} aria-label={playing ? 'Pause background video' : 'Play background video'}>
          {playing ? <Pause size={16} weight="fill" aria-hidden="true" /> : <Play size={16} weight="fill" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
