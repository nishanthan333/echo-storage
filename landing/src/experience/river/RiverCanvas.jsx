// The 3D river behind the captions. three.js loads here only, through a dynamic import, so the static story never downloads it.
import { useEffect, useRef } from 'react';
import { progressFrom } from './story.js';

export default function RiverCanvas({ storyRef, quality, onFail }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let river = null, frame = 0, ambient = 0, onScreen = true, gone = false;
    const progress = () => progressFrom(storyRef.current.getBoundingClientRect(), window.innerHeight);
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; if (onScreen) river.render(progress()); }); };
    const onResize = () => river.resize();
    // Fireflies, river specks and the scanner keep moving, but only while the story is on screen and the tab is visible
    const loop = time => {
      ambient = requestAnimationFrame(loop);
      if (onScreen && !document.hidden) river.tick(time / 1000);
    };
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && river) river.render(progress()); // catch up on scrolling missed while off screen
    });

    import('./RiverScene.js').then(({ createRiverScene }) => {
      if (gone) return;
      try {
        river = createRiverScene(canvasRef.current, quality);
      } catch {
        onFail();
        return;
      }
      river.resize();
      river.render(progress());
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onResize);
      seen.observe(storyRef.current);
      ambient = requestAnimationFrame(loop);
    }, () => { if (!gone) onFail(); });

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(ambient);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      seen.disconnect();
      river?.dispose();
    };
  }, [storyRef, quality, onFail]);

  return <canvas ref={canvasRef} className="river-canvas" aria-hidden="true" />;
}
