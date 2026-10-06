import { Check, Minus, ArrowRight, CaretDown, SealCheck, ClockCounterClockwise, ArrowUpRight } from '@phosphor-icons/react';
import { Icon } from './ui.jsx';
import Logo from './Logo.jsx';
import { whyBenefits, compareColumns, compareRows, goodToKnow, trustClouds, trustCertifications, trustComplianceLinks } from './content.js';
import dockerLogo from '../images/logos/docker.svg';
import terraformLogo from '../images/logos/terraform.svg';
import opentofuLogo from '../images/logos/opentofu.svg';

const toolLogos = [['Docker', dockerLogo], ['Terraform', terraformLogo], ['OpenTofu', opentofuLogo]];
// Pexels licence (free, no attribution required)
import heroImg from '../images/tea-plantation.jpg';

const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// A tile's photo, or a short muted loop (left on its poster frame for reduced motion)
function TileMedia({ b }) {
  if (b.video) {
    return (
      <video className="why-media" src={b.video} poster={b.poster} autoPlay={!reducedMotion} muted loop playsInline preload="metadata" aria-hidden="true"
        ref={v => { if (v && !reducedMotion) { v.muted = true; v.play().catch(() => {}); } }} />
    );
  }
  return b.image ? <img className="why-media" src={b.image} alt={b.imageAlt} width="900" height="600" loading="lazy" decoding="async" /> : null;
}

// One comparison cell: yes, not a standard feature, or a short qualifier ("Partly", "Varies")
function Cell({ value }) {
  if (value === true) return <span className="vs-yes"><Check size={18} weight="bold" aria-hidden="true" /><span className="sr">Yes</span></span>;
  if (value === false) return <span className="vs-no"><Minus size={18} aria-hidden="true" /><span className="sr">Not a standard feature</span></span>;
  return <span className="vs-part">{value}</span>;
}

// Why Echo Spaces, compared with types of alternative (never named), plus honest answers: /competitors
export default function ComparePage() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="nav-shell">
        <header className="nav glass">
          <Logo href="/" />
          <a className="btn" href="/?request=demo#request" style={{ marginLeft: 'auto' }}>Request demo access</a>
        </header>
      </div>

      <main id="main" className="guide">
        <section className="vs-hero">
          <div className="wrap">
            <div className="vs-hero-band">
              <img src={heroImg} alt="Terraced tea plantations on a hillside in Sri Lanka under a clear blue sky" width="1400" height="933" decoding="async" fetchPriority="high" />
              <div className="vs-hero-copy">
                <h1>Why teams choose Echo Spaces.</h1>
                <p className="lede">Other ways to keep records exist. Here's what Echo Spaces does differently, with straight answers to the hard questions.</p>
                <div className="cta-pair">
                  <a className="btn" href="/?request=demo#request">Request demo access</a>
                  <a className="btn ghost" href="#compare">See the comparison</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <h2 className="sr">What you get</h2>
            <div className="why-bento">
              {whyBenefits.map(b => (
                <article className={`why-tile why-${b.tile}${b.tile === 'plain' || b.tile === 'story' || b.tile === 'local' ? ' glass' : ''}`} key={b.title}>
                  <TileMedia b={b} />
                  <div className="why-body">
                    <Icon as={b.icon} size={b.tile === 'own' ? 28 : 22} />
                    <h3>{b.title}</h3>
                    <p>{b.body}</p>
                    {b.link && <a className="text-link" href={b.link.href}>{b.link.label}<ArrowRight size={16} aria-hidden="true" /></a>}
                  </div>
                  {b.tile === 'local' && (
                    <ul className="scripts" aria-label="Example search in three languages">
                      <li lang="si">තේ ලේබලය</li>
                      <li lang="ta">தேயிலை லேபிள்</li>
                      <li lang="en">Tea label</li>
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <h2>Built on names your IT team already trusts</h2>
            <p className="lede">Echo Spaces runs on the world's largest cloud providers and is deployed with open, widely used tools.</p>
            <div className="trust-strip glass">
              <div>
                <p className="trust-label">Runs on</p>
                <ul className="trust-clouds">{trustClouds.map(c => <li key={c}>{c}</li>)}</ul>
              </div>
              <div>
                <p className="trust-label">Deployed with</p>
                <ul className="trust-tools">
                  {toolLogos.map(([name, src]) => <li key={name}><img src={src} alt="" width="28" height="28" />{name}</li>)}
                </ul>
              </div>
            </div>
            <div className="trust-pair">
              <article className="trust-card glass">
                <Icon as={SealCheck} size={28} />
                <h3>Certified infrastructure</h3>
                <p>Your archive runs in data centres independently certified and audited to these standards.</p>
                <ul className="cert-chips">{trustCertifications.map(c => <li key={c}>{c}</li>)}</ul>
                <p className="trust-note">These certifications belong to your cloud provider and cover their infrastructure. See them for{' '}
                  {trustComplianceLinks.map((l, i) => (
                    <span key={l.label}>{i > 0 && (i === trustComplianceLinks.length - 1 ? ' and ' : ', ')}<a href={l.href} target="_blank" rel="noopener">{l.label}<ArrowUpRight size={12} aria-hidden="true" /></a></span>
                  ))}.
                </p>
              </article>
              <article className="trust-card trust-backup">
                <Icon as={ClockCounterClockwise} size={28} />
                <h3>Automatic backups</h3>
                <p>Backups run on their own, through your cloud provider's managed backup service. Nobody has to remember to start them.</p>
                <ul className="trust-points">
                  <li><Check size={16} weight="bold" aria-hidden="true" />Copies kept in more than one location, so one data centre failing doesn't touch your archive</li>
                  <li><Check size={16} weight="bold" aria-hidden="true" />Integrity checks confirm a restored file is exactly the original</li>
                  <li><Check size={16} weight="bold" aria-hidden="true" />Deleted items stay recoverable for months, on top of backups</li>
                </ul>
              </article>
            </div>
            <p className="guide-note">AWS, Microsoft Azure, Google Cloud, Docker, Terraform and OpenTofu are trademarks of their respective owners. Echo Spaces is not affiliated with or endorsed by them.</p>
          </div>
        </section>

        <section className="guide-section" id="compare">
          <div className="wrap">
            <h2>How Echo Spaces compares</h2>
            <p className="lede">Local storage services, document management systems and outsourced records services each do parts of this well. Here's how they compare on what matters for an archive that has to last.</p>
            <div className="vs-wrap glass" tabIndex={0} role="region" aria-label="Comparison table">
              <table className="vs-table">
                <thead>
                  <tr>
                    <th scope="col"><span className="sr">Capability</span></th>
                    {compareColumns.map((c, i) => <th scope="col" key={c} className={i === 0 ? 'vs-us' : ''}>{c}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {compareRows.map(r => (
                    <tr key={r.label}>
                      <th scope="row">{r.label}</th>
                      {r.values.map((v, i) => <td key={i} className={i === 0 ? 'vs-us' : ''}><Cell value={v} /></td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="guide-note">Based on what each type of service typically offers. Individual providers differ, so ask them directly.</p>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <h2>Good to know</h2>
            <p className="lede">The questions worth asking any provider, answered plainly.</p>
            <div className="faq">
              {goodToKnow.map(f => (
                <details className="glass" key={f.q}>
                  <summary>{f.q}<CaretDown size={18} aria-hidden="true" /></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <div className="card glass guide-cta">
              <h2>See it with your own collection</h2>
              <p>Try every feature in a free demo, or book a call to talk through a licence, your cloud and moving your records in.</p>
              <div className="cta-pair">
                <a className="btn" href="/?request=demo#request">Request demo access</a>
                <a className="btn ghost" href="/?request=licence#request">Book a licence call</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>&copy; 2026 Echo Spaces</span>
          <a href="/">Back to the main site</a>
        </div>
      </footer>
    </>
  );
}
