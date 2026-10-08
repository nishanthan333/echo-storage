import { Component, Suspense, lazy, useEffect, useState } from 'react';
import {
  ShieldCheck, Lightbulb, Globe, Code, ArrowRight,
  Package, Graph, LinkSimple, Eye,
  UserCheck, EnvelopeSimple, LockKey, Key, ClockClockwise, Translate, WhatsappLogo, Phone, MapPin,
  ArrowUpRight,
} from '@phosphor-icons/react';
import Logo from './Logo.jsx';
import AiSection from './AiSection.jsx';
import { Icon, CheckList } from './ui.jsx';
import RequestForm, { CTA } from './RequestForm.jsx';
import { threats, exampleRecord, pillars, industries, localPoints, trustCertifications, trustComplianceLinks } from './content.js';
import { COMPANY } from './company.js';
// Pexels licence (free, no attribution required) unless noted
import riskImg from '../images/archive-drawers.jpg';
import valueImg from '../images/fabric-sampler.jpg';
import linkedObjectImg from '../images/architectural-drawing.jpg';
import LoopVideo from './LoopVideo.jsx';
import heroVideo from '../videos/film-inspection.mp4';
import heroPoster from '../images/film-inspection-poster.jpg';
// CC0, via Wikimedia Commons
import manuscriptsImg from '../images/palm-leaf-atthakatha.jpg';
import dockerLogo from '../images/logos/docker.svg';
import terraformLogo from '../images/logos/terraform.svg';
import opentofuLogo from '../images/logos/opentofu.svg';
import { DEMO_LIMITS, REQUEST_TYPES } from './options.js';
import { JOURNEYS, tailorIndustries } from './onboarding/journeys.js';
import { savedDomain, clearState, safeStorage, gateDesktop, isPhone, choseOther } from './onboarding/state.js';

// First-time desktop visitors get the scroll onboarding above the page; nobody else downloads it
const DesktopOnboarding = lazy(() => import('./onboarding/desktop/DesktopOnboarding.jsx'));

// If the desktop onboarding fails to load or crashes, show nothing: the landing page below always works
class QuietGuard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function App() {
  const { govern, acquire, discover, exit } = pillars;
  // Visitors who went through an industry journey see the page tailored to it (null for Other)
  const [journey, setJourney] = useState(() => JOURNEYS.find(j => j.id === savedDomain(safeStorage())) ?? null);
  const [desktopOnboarding] = useState(() => !isPhone() && gateDesktop({ search: location.search, hash: location.hash, phone: isPhone(), storage: safeStorage() }) === 'onboarding');
  // Visitors who picked Other get the original page, with a quiet way back into the onboarding
  const [otherChosen] = useState(() => choseOther(safeStorage()));
  function changeIndustry() {
    const s = safeStorage();
    if (s) clearState(s);
    location.reload();
  }
  // Lets any CTA preselect the request type (and the hero prefill the email) in the request form
  const [intent, setIntent] = useState({ type: 'demo', email: '', n: 0 });
  const request = (type, email = '') => setIntent(i => ({ type, email, n: i.n + 1 }));
  const ctaLink = type => ({ href: '#request', onClick: () => request(type) });

  // Hide the floating WhatsApp button while the request form is on screen, so it never covers the fields
  const [formInView, setFormInView] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setFormInView(entry.isIntersecting), { threshold: 0.15 });
    io.observe(document.getElementById('request'));
    return () => io.disconnect();
  }, []);

  // Links from other pages (e.g. /demo) can preselect the form: /?request=licence#request
  useEffect(() => {
    const type = new URLSearchParams(location.search).get('request');
    if (type in REQUEST_TYPES) request(type);
  }, []);

  function onHeroSubmit(e) {
    e.preventDefault();
    request('demo', new FormData(e.currentTarget).get('email'));
    document.getElementById('request').scrollIntoView();
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {desktopOnboarding && (
        <QuietGuard>
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <DesktopOnboarding storage={safeStorage()} onPick={id => setJourney(JOURNEYS.find(j => j.id === id) ?? null)} />
          </Suspense>
        </QuietGuard>
      )}

      <div className="nav-shell">
        <header className="nav glass">
          <Logo href="#top" />
          <nav aria-label="Primary">
            <a href="#industries">Industries</a>
            <a href="#platform">Platform</a>
            <a href="#ai">AI</a>
            <a href="#deploy">Deployment</a>
            <a href="#pricing">Pricing</a>
            <a href="/competitors">Compare</a>
          </nav>
          <a className="btn" {...ctaLink('demo')}>{CTA.demo}</a>
        </header>
      </div>

      <main id="main">
        <section className="hero" id="top">
          <div className="wrap">
            <div>
              {journey && <button type="button" className="domain-chip" onClick={changeIndustry}>Not {journey.short}? Change</button>}
              {otherChosen && <button type="button" className="domain-chip" onClick={changeIndustry}>Choose your industry</button>}
              <h1>{journey ? journey.hero : <>Your company's history, kept safe and <span>put to work.</span></>}</h1>
              <p className="lede">Echo Spaces keeps your designs, records and brand heritage authentic for decades, and helps every team find and use them. It runs in your own cloud, under your own name.</p>
              <form className="pill-form glass" onSubmit={onHeroSubmit}>
                <label className="sr" htmlFor="hero-email">Work email</label>
                <input id="hero-email" name="email" type="email" autoComplete="email" placeholder="you@company.lk" required />
                <button className="btn" type="submit">{CTA.demo}</button>
              </form>
              <p className="hero-note">Free demo for up to {DEMO_LIMITS.users} users and {DEMO_LIMITS.items} items.</p>
            </div>
            {journey
              ? <div className="hero-media"><img src={journey.photo} alt={journey.photoAlt} width="640" height="1000" decoding="async" fetchPriority="high" /></div>
              : <LoopVideo src={heroVideo} poster={heroPoster} />}
          </div>
        </section>

        <section id="why">
          <div className="wrap">
            <h2>An archive that does more than store.</h2>
            <p className="lede">Most archives exist for compliance and are rarely opened. Echo Spaces keeps every record authentic and makes it easy for any department to use.</p>
            <div className="why-grid">
              <div className="why-col">
                <img className="why-img" src={riskImg} alt="A long aisle of labelled wooden archive drawers in a records room" width="1200" height="800" loading="lazy" decoding="async" />
                <Icon as={ShieldCheck} />
                <h3>Kept safe</h3>
                <p>Records that stand up in court, in audits and in disputes.</p>
                <ul>
                  <li><strong>Legal evidence.</strong> Every change is logged, so you can show a record hasn't been altered.</li>
                  <li><strong>Compliance.</strong> Keep records as long as the rules require, and delete them only with approval and a record of why.</li>
                  <li><strong>Design ownership.</strong> Dated proof of what you designed, and when.</li>
                </ul>
              </div>
              <div className="why-col value">
                <img className="why-img" src={valueImg} alt="Hands turning through a ring-bound fabric sampler" width="1200" height="1800" loading="lazy" decoding="async" />
                <Icon as={Lightbulb} />
                <h3>Put to work</h3>
                <p>Your history, ready for the teams building what comes next.</p>
                <ul>
                  <li><strong>Design and R&amp;D.</strong> See how products evolved, with the reports and decisions behind each change.</li>
                  <li><strong>Brand and marketing.</strong> Find heritage photos, ads and packaging the moment a campaign needs them.</li>
                  <li><strong>Every department.</strong> Marketing sees campaign imagery while legal controls rights and usage, on one platform.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="industries">
          <div className="wrap">
            <h2>Built for the collections Sri Lankan companies already hold.</h2>
            <p className="lede">Every industry keeps something different worth protecting, from design libraries to tea packaging and bank records.</p>
            <div className="industries" tabIndex={0} role="region" aria-label="Industries">
              {tailorIndustries(industries, journey?.label).map(i => (
                <article key={i.name} className={`industry glass${i.featured ? ' featured' : ''}${i.wide ? ' wide' : ''}`}>
                  {i.image && <img className="industry-img" src={i.image} alt={i.imageAlt} width="900" height="600" loading="lazy" decoding="async" />}
                  <div className="industry-body">
                    <Icon as={i.icon} size={i.featured ? 32 : 22} />
                    <h3>{i.name}</h3>
                    <p>{i.body}</p>
                    {i.link && <a className="text-link" href={i.link.href} target="_blank" rel="noopener">{i.link.label}<ArrowUpRight size={16} aria-hidden="true" /></a>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="threats">
          <div className="wrap">
            <h2>Cloud storage is not an archive.</h2>
            <p className="lede">Collections fail slowly and quietly. Even professional publishers struggle: a 2024 study of 7 million scholarly articles found 27.6% with no reliable preserved copy (<a href="https://doi.org/10.31274/jlsc.16288" target="_blank" rel="noopener">source</a>). Echo Spaces guards against the six most common causes.</p>
            <div className="threats">
              {threats.map(t => (
                <article className="threat" key={t.title}>
                  <Icon as={t.icon} />
                  <h3>{t.title}</h3>
                  <p>{t.body}</p>
                  <span className="fix">{t.fix}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="objects" id="objects">
          <div className="wrap">
            <div>
              <h2>Every object, connected to its story.</h2>
              <p className="lede">A record is more than a description. Echo Spaces links each object to the files, media and documents around it.</p>
              <div className="points">
                <div><Icon as={LinkSimple} /><div><h3>Objects and files, linked</h3><p>A design file or 3D prototype links to its production run, campaigns and trademark filings.</p></div></div>
                <div><Icon as={Eye} /><div><h3>Explore past designs safely</h3><p>Dimensions, materials and techniques sit beside high-resolution images, so teams can study designs without handling fragile originals.</p></div></div>
                <div><Icon as={Graph} /><div><h3>One home for every department</h3><p>Archive records and object collections live in one system, so knowledge stops sitting in separate silos.</p></div></div>
              </div>
              <img className="objects-img" src={linkedObjectImg} alt="An architect drawing a building plan by hand" width="1200" height="800" loading="lazy" decoding="async" />
            </div>
            <div className="record glass" aria-label="Example of a linked object record">
              <p className="record-tag">Example record</p>
              <img className="record-img specimen" src={exampleRecord.image} alt={exampleRecord.imageAlt} width="960" height="1449" loading="lazy" decoding="async" />
              <div className="entity">
                <Icon as={Package} size={28} />
                <div><strong>{exampleRecord.entity}</strong><small>{exampleRecord.kind}</small></div>
              </div>
              <ul className="links">
                {exampleRecord.links.map(l => (
                  <li key={l.type}><Icon as={l.icon} size={20} /><span>{l.label}<small>{l.type}</small></span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <AiSection />

        <section id="platform">
          <div className="wrap">
            <h2>Four pillars, no shortcuts.</h2>
            <p className="lede">What every serious collection needs, built in from day one.</p>
            <div className="bento" tabIndex={0} role="region" aria-label="Platform pillars">
              <article className="tile glass big">
                <Icon as={govern.icon} size={36} />
                <h3>{govern.title}</h3>
                <p>{govern.lede}</p>
                <CheckList items={govern.items} />
              </article>
              {[acquire, discover].map(p => (
                <article className="tile glass" key={p.title}>
                  <Icon as={p.icon} />
                  <h3>{p.title}</h3>
                  <CheckList items={p.items} />
                </article>
              ))}
              <article className="tile glass wide">
                <Icon as={exit.icon} />
                <h3>{exit.title}</h3>
                <p>{exit.lede}</p>
                <CheckList items={exit.items} />
              </article>
            </div>
          </div>
        </section>

        <section className="deploy" id="deploy">
          <div className="wrap">
            <div>
              <p className="eyebrow">Your cloud, your control</p>
              <h2>Runs in your cloud account, secured by your provider.</h2>
              <p className="lede">Echo Spaces deploys into your own AWS, Azure or Google Cloud account and uses the security your provider already runs. No third-party service sits in the middle.</p>
              <div className="points">
                <div><Icon as={Key} /><div><h3>Provider-managed security</h3><p>Encryption keys in AWS KMS, Azure Key Vault or Google Cloud KMS, with private networking and your cloud's own identity and access controls.</p></div></div>
                <div><Icon as={ClockClockwise} /><div><h3>Backups and availability built in</h3><p>Managed backups and multi-zone deployment from your provider keep the archive running through failures.</p></div></div>
                <div><Icon as={Globe} /><div><h3>Your account, your domain</h3><p>Master files, databases and audit logs stay in your account, under your own domain. Your data is never mixed with other customers'.</p></div></div>
                <div><Icon as={Code} /><div><h3>Deployed as code</h3><p>A Terraform or OpenTofu deployment your IT team can review, version and repeat.</p></div></div>
              </div>
            </div>
            <div className="targets glass">
              <h3>Deploy on</h3>
              <div className="clouds">
                <span>AWS</span><span>Microsoft Azure</span><span>Google Cloud</span>
              </div>
              <div className="tooling">
                {[['Docker', dockerLogo], ['Terraform', terraformLogo], ['OpenTofu', opentofuLogo]].map(([name, src]) => (
                  <div className="tool" key={name}>
                    <img src={src} alt="" width="32" height="32" loading="lazy" />
                    {name}
                  </div>
                ))}
              </div>
              <p className="note">Packaged as Docker containers and deployed with your provider's managed services, so it scales with your organisation.</p>
              <h3 className="certs-title">Certified infrastructure</h3>
              <ul className="cert-chips">{trustCertifications.map(c => <li key={c}>{c}</li>)}</ul>
              <p className="note">These certifications belong to your cloud provider and cover their infrastructure. See them for{' '}
                {trustComplianceLinks.map((l, i) => (
                  <span key={l.label}>{i > 0 && (i === trustComplianceLinks.length - 1 ? ' and ' : ', ')}<a href={l.href} target="_blank" rel="noopener">{l.label}</a></span>
                ))}.
              </p>
              <p className="trademark-note">AWS, Microsoft Azure, Google Cloud, Docker, Terraform and OpenTofu are trademarks of their respective owners. Echo Spaces is not affiliated with or endorsed by them.</p>
            </div>
          </div>
        </section>

        <section className="local" id="sri-lanka">
          <div className="wrap">
            <div className="languages glass">
              <img className="card-img" src={manuscriptsImg} alt="Two leaves of a Sinhala palm-leaf manuscript, handwritten and bound with cord" width="1280" height="344" loading="lazy" decoding="async" />
              <Icon as={Translate} size={32} />
              <h2>Catalogue in Sinhala, Tamil and English.</h2>
              <p>Records, metadata and search work in all three languages, so collections are described the way your teams read and write.</p>
              <ul className="scripts" aria-label="Example search in three languages">
                <li lang="si">තේ ලේබලය</li>
                <li lang="ta">தேயிலை லேபிள்</li>
                <li lang="en">Tea label</li>
              </ul>
            </div>
            <div>
              <h2>Made for how Sri Lankan teams work.</h2>
              <div className="points">
                {localPoints.map(pt => (
                  <div key={pt.title}><Icon as={pt.icon} /><div><h3>{pt.title}</h3><p>{pt.body}</p></div></div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="pricing">
          <div className="wrap">
            <p className="eyebrow">Pricing</p>
            <h2>Start free. License when you're ready.</h2>
            <p className="lede">Try every feature in a free demo. When you're ready, one flat-price licence covers your whole organisation.</p>
            <div className="plans">
              <article className="plan glass">
                <h3>Demo</h3>
                <p className="price">Free</p>
                <p className="plan-note">Hosted by us. Access on request.</p>
                <CheckList items={[
                  `Up to ${DEMO_LIMITS.users} users and ${DEMO_LIMITS.items} stored items`,
                  'Every feature, including AI',
                  'Try each AI feature with AI switched off',
                  'Runs in our environment, so use sample or non-sensitive files',
                ]} />
                <div className="plan-actions">
                  <a className="btn" {...ctaLink('demo')}>{CTA.demo}</a>
                  <a className="text-link" href="/demo">Read the demo guide<ArrowRight size={16} aria-hidden="true" /></a>
                </div>
              </article>
              <article className="plan glass featured">
                <h3>Licence</h3>
                <p className="price">One flat price</p>
                <p className="plan-note">The same price for every organisation, however large your collection grows</p>
                <CheckList items={[
                  'Scales with your users and items in your own cloud',
                  'Deployed into AWS, Azure or Google Cloud, under your domain',
                  'Annual licence priced and invoiced in LKR, purchase orders welcome',
                  '1-year technical assistance and maintenance SLA, on Sri Lanka time',
                  'Optional: we run your cloud for you, free for the first year',
                ]} />
                <a className="btn light" {...ctaLink('licence')}>{CTA.licence}</a>
              </article>
            </div>
            <a className="text-link compare-link" href="/competitors">See how Echo Spaces compares<ArrowRight size={16} aria-hidden="true" /></a>
          </div>
        </section>

        <section className="join" id="request">
          <div className="wrap">
            <div>
              <h2>Try Echo Spaces with your own collection.</h2>
              <p className="lede">Request a free demo, or book a call to talk through a licence and deployment.</p>
              <div className="points">
                <div><Icon as={UserCheck} /><div><h3>Reviewed by a person</h3><p>We review every request, so demo access goes to real organisations.</p></div></div>
                <div><Icon as={EnvelopeSimple} /><div><h3>Access by email</h3><p>Approved teams receive their demo login at the work email they provide.</p></div></div>
                <div><Icon as={LockKey} /><div><h3>Your details stay private</h3><p>We use them only to handle your request.</p></div></div>
              </div>
            </div>
            <RequestForm intent={intent} />
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="footer-brand">
            <Logo href="#top" size={20} />
            <span>&copy; 2026 {COMPANY.legalName || 'Echo Spaces'}</span>
            <span>Collections management and digital preservation for Sri Lanka.</span>
            {COMPANY.registrationNo && <span>Company registration {COMPANY.registrationNo}</span>}
          </div>
          <ul className="footer-contact">
            {COMPANY.address && <li><Icon as={MapPin} size={16} />{COMPANY.address}</li>}
            {COMPANY.phone && <li><Icon as={Phone} size={16} /><a href={`tel:${COMPANY.phone.replace(/[^\d+]/g, '')}`}>{COMPANY.phone}</a></li>}
            {COMPANY.email && <li><Icon as={EnvelopeSimple} size={16} /><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>}
          </ul>
        </div>
      </footer>

      {COMPANY.whatsapp && !formInView && (
        <a className="whatsapp" href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent('Hi, I would like to know more about Echo Spaces.')}`} target="_blank" rel="noopener">
          <WhatsappLogo size={24} weight="fill" aria-hidden="true" />
          <span>Chat on WhatsApp</span>
        </a>
      )}
    </>
  );
}
