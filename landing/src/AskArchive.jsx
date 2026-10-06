import { LockKey, Quotes, HardDrives } from '@phosphor-icons/react';
import { Icon, CheckList } from './ui.jsx';
import Logo from './Logo.jsx';
import LoopVideo from './LoopVideo.jsx';
import { askJourneys, askChats } from './content.js';
import ChatDemo from './ChatDemo.jsx';
import vectorVideo from '../videos/vector-extraction.mp4';
// Pexels licence (free, no attribution required)
import heroVideo from '../videos/finding-documents.mp4';
import heroPoster from '../images/finding-documents-poster.jpg';

const trustRows = [
  { icon: Quotes, title: 'Every answer cites its sources', body: 'Click a source to open the original file, with the passage used highlighted.' },
  { icon: LockKey, title: 'Respects who can see what', body: "Records a person can't open are never used to answer their questions." },
  { icon: HardDrives, title: 'Stays in your deployment', body: 'Reading, indexing and answering all run in your own environment.' },
];

// The value of the AI knowledge base, linked from the AI section's "See example answers": /ask
export default function AskArchive() {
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
        <section className="hero ask-hero">
          <div className="wrap">
            <div>
              <p className="eyebrow">Ask your archive</p>
              <h1>Decades of records, one question away.</h1>
              <p className="lede">Ask in plain language. Get an answer built from your own records, with every source linked.</p>
              <div className="cta-pair">
                <a className="btn" href="/?request=demo#request">Request demo access</a>
                <a className="btn ghost" href="#demos">See it answer</a>
              </div>
            </div>
            <LoopVideo src={heroVideo} poster={heroPoster} />
          </div>
        </section>

        <section className="guide-section" id="demos">
          <div className="wrap">
            <h2>See it answer</h2>
            <p className="lede">Three companies, three archives, the same assistant. Click any source to see the passage behind the answer.</p>
            <div className="chat-row">
              {askChats.map(c => <ChatDemo key={c.company} chat={c} />)}
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <h2>What your teams can ask</h2>
            <p className="lede">No search skills needed. Answers come back as summaries, tables or charts, linked to the records behind them.</p>
            <div className="journeys">
              {askJourneys.map(j => (
                <article className="journey glass" key={j.team}>
                  <img className="journey-img" src={j.image} alt={j.imageAlt} width="900" height="600" loading="lazy" decoding="async" style={j.imagePosition && { objectPosition: j.imagePosition }} />
                  <div className="journey-body">
                    <h3><Icon as={j.icon} />{j.team}</h3>
                    <p className="journey-q">“{j.question}”</p>
                    <p className="journey-label">The answer includes</p>
                    <CheckList items={j.answer} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <h2>How it works</h2>
            <figure className="ai-video">
              <figcaption>
                <ol className="ask-steps">
                  <li><strong>Read</strong>Text and tables are pulled from every scan, PDF and contract as it is uploaded.</li>
                  <li><strong>Index</strong>The text is split into passages and indexed by meaning, each one linked back to its original record.</li>
                  <li><strong>Answer</strong>Your question is matched to the most relevant passages, and the answer is written only from those.</li>
                </ol>
              </figcaption>
              {/* React doesn't render the muted attribute, so some browsers block autoplay; mute and start it ourselves */}
              <video src={vectorVideo} autoPlay muted loop playsInline preload="auto" aria-hidden="true"
                ref={v => { if (v) { v.muted = true; v.play().catch(() => {}); } }} />
            </figure>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <h2>Built for records you can't afford to get wrong</h2>
            <ul className="trust-rows glass">
              {trustRows.map(r => (
                <li key={r.title}><Icon as={r.icon} size={26} /><h3>{r.title}</h3><p>{r.body}</p></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <div className="card glass guide-cta">
              <h2>Ask questions of your own files</h2>
              <p>Upload sample records to the free demo and see what your archive can answer, or book a call to talk through a licence.</p>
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
          <a href="/#ai">Back to the main site</a>
        </div>
      </footer>
    </>
  );
}
