import { useState } from 'react';
import { Archive, Warning, Users, Package, CloudCheck, Sparkle, Power, LinkSimple, Check } from '@phosphor-icons/react';
import { Icon, CheckList } from './ui.jsx';
import { aiFeatures, demoChecklist } from './content.js';
import { DEMO_LIMITS } from './options.js';
import demoImg from '../images/industrial.jpg';

// Shareable page for approved and prospective demo users: /demo
export default function DemoGuide() {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.origin + '/demo');
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Copy this link:', location.origin + '/demo');
    }
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="nav-shell">
        <header className="nav glass">
          <a className="logo" href="/"><Icon as={Archive} size={20} />echo-storage</a>
          <a className="btn" href="/?request=licence#request" style={{ marginLeft: 'auto' }}>Book a licence call</a>
        </header>
      </div>

      <main id="main" className="guide">
        <section className="guide-hero">
          <div className="wrap">
            <div>
            <h1>Your demo guide</h1>
            <p className="lede">What the echo-storage demo includes, what to try, and how to keep your data safe. Share this page with everyone on your team who will use the demo.</p>
            <button className="btn ghost copy-btn" type="button" onClick={copyLink}>
              {copied ? <Check size={18} aria-hidden="true" /> : <LinkSimple size={18} aria-hidden="true" />}
              {copied ? 'Link copied' : 'Copy link to this guide'}
            </button>
            <span className="sr" role="status">{copied ? 'Link copied to clipboard' : ''}</span>
            </div>
            <img className="guide-img" src={demoImg} alt="Sample items for a demo: an archive box, a fabric swatch, a design sketch and a padlock" width="1168" height="784" decoding="async" />
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <div className="notice glass" role="note" aria-labelledby="notice-title">
              <Icon as={Warning} size={32} />
              <div>
                <h2 id="notice-title">Please do not upload sensitive files.</h2>
                <p>The demo runs in echo-storage's environment, not yours. Use sample files, public images or items you would be comfortable sharing. Do not upload confidential, personal or commercially sensitive material.</p>
                <p className="notice-small">Demo data may be reset or deleted at any time.</p>
              </div>
            </div>

            <div className="facts">
              <div className="fact glass"><Icon as={Users} /><strong>Up to {DEMO_LIMITS.users} users</strong><span>Invite your team to try every role</span></div>
              <div className="fact glass"><Icon as={Package} /><strong>Up to {DEMO_LIMITS.items} items</strong><span>Enough to test a real slice of your collection</span></div>
              <div className="fact glass"><Icon as={CloudCheck} /><strong>Hosted by us</strong><span>In a cloud region near Sri Lanka, no setup needed</span></div>
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <h2>What to try</h2>
            <p className="lede">Every feature of the platform is switched on in the demo. A good first session covers these.</p>
            <div className="try glass">
              <CheckList items={demoChecklist} />
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <h2>Try every AI feature both ways.</h2>
            <p className="lede">Run a task with AI, then switch AI off and do the same task by hand. You decide how much AI your organisation uses.</p>
            <div className="compare glass">
              <div className="compare-head" aria-hidden="true">
                <span />
                <span><Sparkle size={16} />With AI</span>
                <span><Power size={16} />Without AI</span>
              </div>
              {aiFeatures.map(f => (
                <div className="compare-row" key={f.title}>
                  <h3><Icon as={f.icon} />{f.title}</h3>
                  <p><span className="compare-label">With AI: </span>{f.on}</p>
                  <p><span className="compare-label">Without AI: </span>{f.off}</p>
                </div>
              ))}
            </div>
            <p className="guide-note">In the demo, AI runs in our environment. With a licence, models run inside your own deployment and no data goes to outside AI providers.</p>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <div className="card glass guide-cta">
              <h2>Ready for your own deployment?</h2>
              <p>A licence runs echo-storage in your own cloud, under your domain, scaling with your users and items on your own infrastructure.</p>
              <a className="btn" href="/?request=licence#request">Book a licence call</a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>&copy; 2026 echo-storage</span>
          <a href="/">Back to the main site</a>
        </div>
      </footer>
    </>
  );
}
