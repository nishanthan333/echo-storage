import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from '@phosphor-icons/react';

const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Every looping video on the site: muted, with a pause button, and left on its poster frame for reduced motion.
// `lazy` videos load only when scrolled near and pause while off-screen, so below-the-fold loops cost nothing up front.
export default function LoopVideo({ src, poster, lazy = false, className = 'hero-media', videoClassName }) {
  const ref = useRef(null);
  const [stopped, setStopped] = useState(false);
  const [visible, setVisible] = useState(!lazy);

  useEffect(() => {
    if (!lazy || reducedMotion) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '200px 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [lazy]);

  // Play only while on screen and not paused by the visitor
  useEffect(() => {
    const v = ref.current;
    if (reducedMotion || !v) return;
    if (visible && !stopped) { v.muted = true; v.play().catch(() => {}); } else v.pause();
  }, [visible, stopped]);

  return (
    <div className={className + ' loop-media'}>
      <video ref={ref} className={videoClassName} src={src} poster={poster} muted loop playsInline
        preload={lazy ? 'none' : 'metadata'} aria-hidden="true" />
      {!reducedMotion && (
        <button type="button" className="hero-pause" onClick={() => setStopped(s => !s)} aria-label={stopped ? 'Play background video' : 'Pause background video'}>
          {stopped ? <Play size={16} weight="fill" aria-hidden="true" /> : <Pause size={16} weight="fill" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
