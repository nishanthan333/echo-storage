import {
  Archive, ShieldCheck, Lightbulb, Check, Globe, Buildings, Code,
  Headset, Wrench, Package, Files, Graph, TreeStructure, ListChecks, Users, Image, LinkSimple, Eye,
} from '@phosphor-icons/react';
import FixityCard from './FixityCard.jsx';
import WaitlistForm from './WaitlistForm.jsx';
import { threats, exampleRecord, pillars, stakeholders, tiers, sizeOptions, hostOptions, roleOptions } from './content.js';

const Icon = ({ as: I, size = 22, ...rest }) => <I className="ic" size={size} aria-hidden="true" {...rest} />;

function CheckList({ items }) {
  return (
    <ul>
      {items.map(item => <li key={item}><Icon as={Check} size={17} />{item}</li>)}
    </ul>
  );
}

function Select({ id, name, label, options }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} defaultValue="">
        <option value="">Select one</option>
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

export default function App() {
  const { govern, acquire, discover, exit } = pillars;

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <div className="nav-shell">
        <header className="nav glass">
          <a className="logo" href="#top"><Icon as={Archive} size={20} />echo-storage</a>
          <nav aria-label="Primary">
            <a href="#platform">Platform</a>
            <a href="#deploy">Deployment</a>
            <a href="#teams">Teams</a>
            <a href="#pricing">Pricing</a>
          </nav>
          <a className="btn" href="#join">Join the waitlist</a>
        </header>
      </div>

      <main id="main">
        <section className="hero" id="top">
          <div className="wrap">
            <div>
              <h1>Heritage, preserved and <span>put to work.</span></h1>
              <p className="lede">A white-label collections management and preservation platform that runs in your cloud, under your domain.</p>
              <WaitlistForm className="pill-form glass" source="hero">
                <label className="sr" htmlFor="hero-email">Work email</label>
                <input id="hero-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required />
              </WaitlistForm>
            </div>
            <FixityCard />
          </div>
        </section>

        <section id="why">
          <div className="wrap">
            <h2>From passive archive to active collection.</h2>
            <p className="lede">Traditional archives store records for compliance and little else. echo-storage manages historically significant items as living resources that every department can use.</p>
            <div className="why-grid">
              <div className="why-col">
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

        <section id="threats">
          <div className="wrap">
            <h2>Cloud storage is not an archive.</h2>
            <p className="lede">Corporate collections fail slowly and quietly. echo-storage is engineered against six threats.</p>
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
              <p className="lede">Traditional archives rely on text records. echo-storage links each object to the files, media and documents around it.</p>
              <div className="points">
                <div><Icon as={LinkSimple} /><div><h3>Entity and asset, kept separate</h3><p>A design file or 3D prototype links directly to its production run, campaigns and patent filings.</p></div></div>
                <div><Icon as={Eye} /><div><h3>Visual discovery for R&amp;D</h3><p>Dimensions, materials and techniques sit beside high-resolution media, so teams explore past designs without handling fragile originals.</p></div></div>
                <div><Icon as={Graph} /><div><h3>One home for every department</h3><p>Archival records and object-based collections share one framework, so knowledge stops living in silos.</p></div></div>
              </div>
            </div>
            <div className="record glass" aria-label="Example of a linked object record">
              <p className="record-tag">Example record</p>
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

        <section id="platform">
          <div className="wrap">
            <h2>Four pillars, no shortcuts.</h2>
            <p className="lede">The operational foundations every enterprise collection needs, built in from day one.</p>
            <div className="bento">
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
              <p className="eyebrow">Self-hosted and white-label</p>
              <h2>Runs in your cloud, under your name.</h2>
              <p className="lede">echo-storage is licensed and deployed into your own infrastructure. No third-party SaaS in the middle, and no back doors.</p>
              <div className="points">
                <div><Icon as={Globe} /><div><h3>Your domain, your brand</h3><p>Hosted under your corporate domain, so teams see your platform, not ours.</p></div></div>
                <div><Icon as={Buildings} /><div><h3>Absolute data sovereignty</h3><p>You own 100% of your master files, databases and audit logs. No multi-tenant data mingling.</p></div></div>
                <div><Icon as={Code} /><div><h3>Deployed as code</h3><p>A Terraform or OpenTofu deployment your IT team can review, version and repeat.</p></div></div>
              </div>
            </div>
            <div className="targets glass">
              <h3>Deploy on</h3>
              <div className="clouds">
                <span>AWS</span><span>Microsoft Azure</span><span>Google Cloud</span><span>Dedicated isolated hosting</span>
              </div>
              <div className="tooling">
                {['docker', 'terraform', 'opentofu'].map(slug => (
                  <div className="tool" key={slug}>
                    <img src={`https://cdn.simpleicons.org/${slug}/0f172a`} alt="" width="32" height="32" loading="lazy" />
                    {{ docker: 'Docker', terraform: 'Terraform', opentofu: 'OpenTofu' }[slug]}
                  </div>
                ))}
              </div>
              <p className="note">Packaged as Docker containers, so it runs wherever your organisation already runs infrastructure.</p>
            </div>
          </div>
        </section>

        <section id="teams">
          <div className="wrap">
            <h2>One source of truth for every team.</h2>
            <p className="lede">Marketing gets instant access to campaign imagery while legal keeps strict control of rights and usage. Same platform, different views.</p>
            <div className="who-band">
              {/* TODO photo: corporate archive or design studio, 2400x1100 */}
              <div className="photo" role="img" aria-label="Photo placeholder: corporate archive or design studio">
                <div><Icon as={Image} size={32} />Photo: corporate archive or design studio<br />2400 x 1100</div>
              </div>
              <div className="who-tiles">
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
            <h2>Licensed by the size of your organisation.</h2>
            <p className="lede">Every licence includes the full platform. You never pay us for storage, because the data lives in your own cloud.</p>
            <div className="tiers glass">
              {tiers.map(t => (
                <div className={`tier${t.featured ? ' mid' : ''}`} key={t.name}>
                  <h3>{t.name}</h3>
                  <p className="size">{t.size}</p>
                  <p>{t.body}</p>
                </div>
              ))}
            </div>
            <div className="included glass">
              <div><Icon as={Check} /><div><h3>The full platform</h3><p>All four pillars, the object model and white-labelling in every tier.</p></div></div>
              <div><Icon as={Headset} /><div><h3>1-year support SLA</h3><p>Technical assistance and maintenance for a smooth rollout and a stable system.</p></div></div>
              <div><Icon as={Wrench} /><div><h3>Your team in control</h3><p>Run the platform independently, with our engineers on call when you need them.</p></div></div>
            </div>
            <div className="price-cta glass">
              <p><strong>Founding customers get early pricing.</strong> Tell us your size and we will send a quote.</p>
              <a className="btn" href="#join">Join the waitlist</a>
            </div>
          </div>
        </section>

        <section className="exit">
          <div className="wrap">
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
        </section>

        <section className="join" id="join">
          <div className="wrap">
            <div>
              <h2>Become a founding customer.</h2>
              <p className="lede">We are working with a small group of early organisations to shape echo-storage. Join the waitlist for early access, founding pricing and a walkthrough with our team.</p>
            </div>
            <div>
              <WaitlistForm className="glass" source="join-form">
                <div className="field">
                  <label htmlFor="j-email">Work email</label>
                  <input id="j-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required />
                </div>
                <div className="field">
                  <label htmlFor="j-org">Company</label>
                  <input id="j-org" name="company" type="text" autoComplete="organization" placeholder="e.g. Northwind Apparel" />
                </div>
                <div className="row">
                  <Select id="j-size" name="size" label="Organisation size" options={sizeOptions} />
                  <Select id="j-host" name="hosting" label="Where would you host it?" options={hostOptions} />
                </div>
                <Select id="j-role" name="role" label="Your role" options={roleOptions} />
              </WaitlistForm>
              <p className="fine">We will only use your details to contact you about echo-storage.</p>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>&copy; 2026 echo-storage</span>
          <span>Self-hosted collections management and digital preservation.</span>
        </div>
      </footer>
    </>
  );
}
