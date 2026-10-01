import { useState } from 'react';
import { Sparkle, HardDrives, HandPalm, Power, ArrowRight } from '@phosphor-icons/react';
import { Icon } from './ui.jsx';
import { aiFeatures } from './content.js';
import vectorVideo from '../videos/vector-extraction.mp4';

export default function AiSection() {
  const [ai, setAi] = useState(true);

  return (
    <section className="ai" id="ai">
      <div className="wrap">
        <h2>AI when it helps. Off when it doesn't.</h2>
        <p className="lede">Echo Spaces uses AI to speed up cataloguing and discovery. Every feature also works without it, so your organisation decides how much AI it uses.</p>

        <div className="ai-panel glass">
          <div className="ai-head">
            <p id="ai-mode-label">See each feature</p>
            <div className="segmented ai-toggle" role="radiogroup" aria-labelledby="ai-mode-label">
              {[[true, 'With AI'], [false, 'Without AI']].map(([value, label]) => (
                <button key={label} type="button" role="radio" aria-checked={ai === value} className={ai === value ? 'on' : ''} onClick={() => setAi(value)}>
                  {value && <Sparkle size={16} aria-hidden="true" />}{label}
                </button>
              ))}
            </div>
          </div>
          <ul className="ai-rows" aria-live="polite">
            {aiFeatures.map(f => (
              <li key={f.title}>
                <div className="ai-name"><Icon as={f.icon} />{f.title}</div>
                <p>{ai ? f.on : f.off}</p>
              </li>
            ))}
          </ul>
        </div>

        <figure className="ai-video">
          <figcaption>
            <p className="eyebrow">Ask your archive</p>
            <h3>Every file becomes searchable knowledge</h3>
            <p>As files arrive, Echo Spaces reads their text and indexes it inside your own deployment. Your team can then ask questions in plain language and get answers that cite the original records.</p>
            <a className="btn ai-video-more" href="/ask">Learn more<ArrowRight size={18} aria-hidden="true" /></a>
          </figcaption>
          {/* React doesn't render the muted attribute, so some browsers block autoplay; mute and start it ourselves */}
          <video src={vectorVideo} autoPlay muted loop playsInline preload="auto" aria-hidden="true"
            ref={v => { if (v) { v.muted = true; v.play().catch(() => {}); } }} />
        </figure>

        <div className="ai-points">
          <div><Icon as={HardDrives} /><div><h3>Runs inside your deployment</h3><p>Models run in your own environment. No data goes to outside AI providers.</p></div></div>
          <div><Icon as={HandPalm} /><div><h3>People stay in charge</h3><p>AI suggestions are drafts until someone on your team approves them.</p></div></div>
          <div><Icon as={Power} /><div><h3>Switch it off entirely</h3><p>Turn AI off and every workflow still works, by hand.</p></div></div>
        </div>
      </div>
    </section>
  );
}
