import { useEffect, useState } from 'react';
import {
  ShieldCheck, Lightbulb, Globe, Code, ArrowRight,
  Package, Files, Graph, TreeStructure, ListChecks, Users, LinkSimple, Eye,
  UserCheck, EnvelopeSimple, LockKey, Key, ClockClockwise, Translate, WhatsappLogo, Phone, MapPin,
} from '@phosphor-icons/react';
import FixityCard from './FixityCard.jsx';
import Logo from './Logo.jsx';
import AiSection from './AiSection.jsx';
import { Icon, CheckList } from './ui.jsx';
import RequestForm, { CTA } from './RequestForm.jsx';
import { threats, exampleRecord, pillars, stakeholders, industries, localPoints } from './content.js';
import { COMPANY } from './company.js';
import teamsImg from '../images/office.jpg';
import riskImg from '../images/banking.png';
import valueImg from '../images/apperal2.jpg';
import manuscriptsImg from '../images/tourism.png';
import linkedObjectImg from '../images/hospitality.png';
import exportImg from '../images/apperal3.png';
import { DEMO_LIMITS, REQUEST_TYPES } from './options.js';

export default function App() {
  const { govern, acquire, discover, exit } = pillars;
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

      <div className="nav-shell">
        <header className="nav glass">
          <Logo href="#top" />
          <nav aria-label="Primary">
            <a href="#industries">Industries</a>
            <a href="#platform">Platform</a>
            <a href="#ai">AI</a>
            <a href="#deploy">Deployment</a>
            <a href="#pricing">Pricing</a>
          </nav>
          <a className="btn" {...ctaLink('demo')}>{CTA.demo}</a>
        </header>
      </div>

      <main id="main">
        <section className="hero" id="top">
          <div className="wrap">
            <div>
              <h1>Heritage, preserved and <span>put to work.</span></h1>
              <p className="lede">A white-label collections management and preservation platform for Sri Lankan enterprises, running securely in your own cloud.</p>
              <form className="pill-form glass" onSubmit={onHeroSubmit}>
                <label className="sr" htmlFor="hero-email">Work email</label>
                <input id="hero-email" name="email" type="email" autoComplete="email" placeholder="you@company.lk" required />
                <button className="btn" type="submit">{CTA.demo}</button>
              </form>
              <p className="hero-note">Free for up to {DEMO_LIMITS.users} users and {DEMO_LIMITS.items} items.</p>
            </div>
            <FixityCard />
          </div>
        </section>

        <section id="why">
          <div className="wrap">
            <h2>From passive archive to active collection.</h2>
            <p className="lede">Traditional archives store records for compliance and little else. Echo Spaces manages historically significant items as living resources that every department can use.</p>
            <div className="why-grid">
              <div className="why-col">
                <img className="why-img" src={riskImg} alt="Rows of grey archive boxes on mobile shelving in a secure records room" width="1408" height="768" loading="lazy" decoding="async" />
                <Icon as={ShieldCheck} />
                <h3>Reduce risk</h3>
                <p>Immutable, tamper-proof records that stand up to scrutiny.</p>
                <ul>
                  <li><strong>Legal e-discovery.</strong> Every change is logged, so evidence is admissible.</li>
                  <li><strong>Regulatory compliance.</strong> Retention and defensible disposition, on the record.</li>
                  <li><strong>IP protection.</strong> Proof of what you designed, and when.</li>
                </ul>
              </div>
              <div className="why-col value">
                <img className="why-img" src={valueImg} alt="Fabric swatches, pattern sheets and a garment design on screen in an apparel design studio" width="1168" height="784" loading="lazy" decoding="async" />
                <Icon as={Lightbulb} />
                <h3>Create value</h3>
                <p>An inspiration engine for the teams building what comes next.</p>
                <ul>
                  <li><strong>Design and product.</strong> Historical items made searchable, visual and comparable.</li>
                  <li><strong>Brand storytelling.</strong> Heritage assets ready the moment a campaign needs them.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="industries">
          <div className="wrap">
            <h2>Built for Sri Lanka's leading industries.</h2>
            <p className="lede">From apparel design archives to tea heritage and banking records, Echo Spaces fits the collections Sri Lankan organisations already hold.</p>
            <div className="industries" tabIndex={0} role="region" aria-label="Industries">
              {industries.map(i => (
                <article key={i.name} className={`industry glass${i.featured ? ' featured' : ''}${i.wide ? ' wide' : ''}`}>
                  <Icon as={i.icon} size={i.featured ? 32 : 22} />
                  <div>
                    <h3>{i.name}</h3>
                    <p>{i.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="threats">
          <div className="wrap">
            <h2>Cloud storage is not an archive.</h2>
            <p className="lede">Corporate collections fail slowly and quietly. Echo Spaces is engineered against six threats.</p>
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
              <p className="lede">Traditional archives rely on text records. Echo Spaces links each object to the files, media and documents around it.</p>
              <div className="points">
                <div><Icon as={LinkSimple} /><div><h3>Entity and asset, kept separate</h3><p>A design file or 3D prototype links directly to its production run, campaigns and patent filings.</p></div></div>
                <div><Icon as={Eye} /><div><h3>Visual discovery for R&amp;D</h3><p>Dimensions, materials and techniques sit beside high-resolution media, so teams explore past designs without handling fragile originals.</p></div></div>
                <div><Icon as={Graph} /><div><h3>One home for every department</h3><p>Archival records and object-based collections share one framework, so knowledge stops living in silos.</p></div></div>
              </div>
              <img className="objects-img" src={linkedObjectImg} alt="Architectural drawings, a building model and archive photographs of the same hotel laid out together" width="1408" height="768" loading="lazy" decoding="async" />
            </div>
            <div className="record glass" aria-label="Example of a linked object record">
              <p className="record-tag">Example record</p>
              <img className="record-img" src={exampleRecord.image} alt={exampleRecord.imageAlt} width="1408" height="768" loading="lazy" decoding="async" />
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
            <p className="lede">The operational foundations every enterprise collection needs, built in from day one.</p>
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

        <section className="local" id="sri-lanka">
          <div className="wrap">
            <div className="languages glass">
              <img className="card-img" src={manuscriptsImg} alt="Palm-leaf manuscripts being digitised under a copy stand camera" width="1408" height="768" loading="lazy" decoding="async" />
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

        <section className="deploy" id="deploy">
          <div className="wrap">
            <div>
              <p className="eyebrow">Your cloud, secured</p>
              <h2>Runs in your cloud account, secured by your provider.</h2>
              <p className="lede">Echo Spaces deploys into your own AWS, Azure or Google Cloud account and is built on the security services your provider already runs. No third-party SaaS in the middle.</p>
              <div className="points">
                <div><Icon as={Key} /><div><h3>Provider-managed security</h3><p>Encryption keys in AWS KMS, Azure Key Vault or Google Cloud KMS, with private networking and your cloud's own identity and access controls.</p></div></div>
                <div><Icon as={ClockClockwise} /><div><h3>Backups and availability built in</h3><p>Managed backups and multi-zone deployment from your provider keep the archive running through failures.</p></div></div>
                <div><Icon as={Globe} /><div><h3>Your account, your domain</h3><p>Master files, databases and audit logs stay in your account, under your corporate domain. No multi-tenant data mingling.</p></div></div>
                <div><Icon as={Code} /><div><h3>Deployed as code</h3><p>A Terraform or OpenTofu deployment your IT team can review, version and repeat.</p></div></div>
              </div>
            </div>
            <div className="targets glass">
              <h3>Deploy on</h3>
              <div className="clouds">
                <span>AWS</span><span>Microsoft Azure</span><span>Google Cloud</span>
              </div>
              <div className="tooling">
                {['docker', 'terraform', 'opentofu'].map(slug => (
                  <div className="tool" key={slug}>
                    <img src={`https://cdn.simpleicons.org/${slug}/0f172a`} alt="" width="32" height="32" loading="lazy" />
                    {{ docker: 'Docker', terraform: 'Terraform', opentofu: 'OpenTofu' }[slug]}
                  </div>
                ))}
              </div>
              <p className="note">Packaged as Docker containers and deployed with your provider's managed services, so it scales with your organisation.</p>
            </div>
          </div>
        </section>

        <section id="teams">
          <div className="wrap">
            <h2>One source of truth for every team.</h2>
            <p className="lede">Marketing gets instant access to campaign imagery while legal keeps strict control of rights and usage. Same platform, different views.</p>
            <div className="who-band">
              <img className="band-img" src={teamsImg} alt="A corporate archive with grey storage boxes, a garment on a dress form and a design on screen" width="1168" height="784" loading="lazy" decoding="async" />
              <div className="who-tiles" tabIndex={0} role="region" aria-label="Teams">
                {stakeholders.map(s => (
                  <article className="who-tile glass" key={s.role}>
                    <Icon as={s.icon} />
                    <h3>{s.role}</h3>
                    <p className="driver">{s.driver}</p>
                    <p>{s.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="pricing">
          <div className="wrap">
            <p className="eyebrow">Pricing</p>
            <h2>Start free. License when you are ready.</h2>
            <p className="lede">Try the full platform with a free demo. When you need more, one flat-price licence covers your whole organisation.</p>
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
                <p className="plan-note">The same licence for every organisation, for more than {DEMO_LIMITS.users} users or {DEMO_LIMITS.items} items</p>
                <CheckList items={[
                  'Scales with your users and items in your own cloud',
                  'Deployed into AWS, Azure or Google Cloud, under your domain',
                  'Annual licence priced and invoiced in LKR, purchase orders welcome',
                  '1-year technical assistance and maintenance SLA, on Sri Lanka time',
                ]} />
                <a className="btn light" {...ctaLink('licence')}>{CTA.licence}</a>
              </article>
            </div>
          </div>
        </section>

        <section className="exit">
          <div className="wrap">
            <div className="exit-band">
            <img className="exit-img" src={exportImg} alt="An archive box, a tea tin, a folded textile and a palm-leaf fragment laid out neatly" width="1408" height="768" loading="lazy" decoding="async" />
            <div className="card glass">
              <h2>You can leave at any time. With everything.</h2>
              <p>It already runs in your cloud. One export packages your entire corpus in an open format, ready for whatever system comes next.</p>
              <ul aria-label="Included in every export">
                <li><Icon as={Files} size={18} />Raw files</li>
                <li><Icon as={Graph} size={18} />Relational metadata</li>
                <li><Icon as={TreeStructure} size={18} />Hierarchies</li>
                <li><Icon as={ListChecks} size={18} />Audit logs</li>
                <li><Icon as={Users} size={18} />Permissions</li>
              </ul>
            </div>
            </div>
          </div>
        </section>

        <section className="join" id="request">
          <div className="wrap">
            <div>
              <h2>Try Echo Spaces with your own collection.</h2>
              <p className="lede">Request a free demo for up to {DEMO_LIMITS.users} users and {DEMO_LIMITS.items} items. Need more? Choose a licence call and we will walk you through the licence and deployment.</p>
              <div className="points">
                <div><Icon as={UserCheck} /><div><h3>Reviewed by a person</h3><p>We check every request so demo access goes to real organisations.</p></div></div>
                <div><Icon as={EnvelopeSimple} /><div><h3>Access by email</h3><p>Approved teams receive their demo login at the work email they provide.</p></div></div>
                <div><Icon as={LockKey} /><div><h3>Your details stay private</h3><p>We only use this information to handle your request.</p></div></div>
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
