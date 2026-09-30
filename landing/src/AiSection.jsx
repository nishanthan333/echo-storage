import { useState } from 'react';
import { Sparkle, HardDrives, HandPalm, Power } from '@phosphor-icons/react';
import { Icon } from './ui.jsx';
import { aiFeatures } from './content.js';

export default function AiSection() {
  const [ai, setAi] = useState(true);

  return (
    <section className="ai" id="ai">
      <div className="wrap">
        <h2>AI when it helps. Off when it doesn't.</h2>
        <p className="lede">echo-storage uses AI to speed up cataloguing and discovery. Every feature also works without it, so your organisation decides how much AI it uses.</p>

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

        <div className="ai-points">
          <div><Icon as={HardDrives} /><div><h3>Runs inside your deployment</h3><p>Models run in your own environment. No data goes to outside AI providers.</p></div></div>
          <div><Icon as={HandPalm} /><div><h3>People stay in charge</h3><p>AI suggestions are drafts until someone on your team approves them.</p></div></div>
          <div><Icon as={Power} /><div><h3>Switch it off entirely</h3><p>Turn AI off and every workflow still works, by hand.</p></div></div>
        </div>
      </div>
    </section>
  );
}
