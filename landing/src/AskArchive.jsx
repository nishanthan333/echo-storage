import { LockKey, Quotes, HardDrives } from '@phosphor-icons/react';
import { Icon, CheckList } from './ui.jsx';
import Logo from './Logo.jsx';
import { askJourneys, askChats } from './content.js';
import vectorVideo from '../videos/vector-extraction.mp4';
import ChatDemo from './ChatDemo.jsx';

// The value of the AI knowledge base, linked from the AI section's "Learn more": /ask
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
        <section className="guide-hero">
          <div className="wrap ask-hero">
            <p className="eyebrow">Ask your archive</p>
            <h1>Decades of records, one question away.</h1>
            <p className="lede">Knowledge gets lost in old formats, separate departments and people moving on. Echo Spaces reads every file in your archive so anyone with access can ask a question in plain language and get an answer built from your own records.</p>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <h2>What your teams can ask</h2>
            <p className="lede">No archival search skills needed. Each answer comes back as a summary, a table or a chart, with links to the records it came from.</p>
            <div className="journeys">
              {askJourneys.map(j => (
                <article className="journey glass" key={j.team}>
                  <h3><Icon as={j.icon} />{j.team}</h3>
                  <p className="journey-q">“{j.question}”</p>
                  <p className="journey-label">The answer includes</p>
                  <CheckList items={j.answer} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="guide-section">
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
            <div className="facts">
              <div className="fact glass"><Icon as={Quotes} /><strong>Every answer cites its sources</strong><span>Click a source to open the original file, with the passage used highlighted.</span></div>
              <div className="fact glass"><Icon as={LockKey} /><strong>Respects who can see what</strong><span>Records a person can't open are never used to answer their questions.</span></div>
              <div className="fact glass"><Icon as={HardDrives} /><strong>Stays in your deployment</strong><span>Reading, indexing and answering all run in your own environment.</span></div>
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="wrap">
            <div className="card glass guide-cta">
              <h2>Ask questions of your own files</h2>
              <p>Upload sample records to the free demo and see what your archive can answer.</p>
              <a className="btn" href="/?request=demo#request">Request demo access</a>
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
