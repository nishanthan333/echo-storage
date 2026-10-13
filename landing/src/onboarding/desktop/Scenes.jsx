import { CheckCircle, MagnifyingGlass } from '@phosphor-icons/react';
import { RECORD_VERSIONS } from '../journeys.js';
import { widePhoto } from './widePhotos.js';

// "Skip to site" scrolls to the page without putting #main in the address bar: a hash there would count as a deep
// link on the next load and skip the onboarding (see gate in state.js)
export const skipToSite = done => e => {
  e.preventDefault();
  done();
  document.getElementById('main')?.scrollIntoView();
};

// The text of each scene, shared by the scroll story and the reduced-motion version
export function sceneText(j, k) {
  return [
    [j.label, j.hero, j.sub],
    ['What goes wrong', j.risk.title, j.risk.body],
    ['Kept safe', 'Every record checked, and linked to its story.', 'Echo Spaces checks every file for silent damage, keeps every version, and needs two people to approve a deletion.'],
    ['Ask it', 'Ask it anything.', null],
    ['Made for you', `Made for ${j.label.toLowerCase()}.`, `Keep scrolling to see Echo Spaces for ${j.short}.`],
  ][k];
}

export function SceneCard({ journey, k, id, children }) {
  const [eyebrow, title, body] = sceneText(journey, k);
  return (
    <section className="dob-card" data-k={k} aria-labelledby={id}>
      <p className="eyebrow">{eyebrow}</p>
      <h3 id={id}>{title}</h3>
      {body && <p>{body}</p>}
      {children}
    </section>
  );
}

// The "Ask it" question. Screen readers get it whole; the visible copy can be typed out through typedRef.
export function Search({ question, typedRef }) {
  return (
    <p className="dob-search">
      <MagnifyingGlass size={18} aria-hidden="true" />
      <span className="sr">{question}</span>
      <span aria-hidden="true" ref={typedRef}>{typedRef ? '' : question}</span>
    </p>
  );
}

export function Records({ journey: j }) {
  return (
    <ul className="dob-records">
      {j.records.map((name, i) => (
        <li key={name} className="dob-record">
          <div className="dob-record-file"><img src={j.recordPhotos[i]} alt="" /></div>
          <div className="dob-record-body">
            <p className="dob-record-name">{name}</p>
            <p><CheckCircle size={16} weight="fill" aria-hidden="true" />Checked today · {RECORD_VERSIONS[i]} versions</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

// The answer. Screen readers get it whole; the visible copy can be played out word by word through answerRef.
export function Answer({ journey: j, answerRef }) {
  const { company, answer, source } = j.ask;
  return (
    <div className="dob-answer">
      <p className="eyebrow">Example · {company}</p>
      <p><span className="sr">{answer}</span><span aria-hidden="true" ref={answerRef}>{answerRef ? '' : answer}</span></p>
      <figure className="dob-source">
        <figcaption>{source.title} · {source.meta}</figcaption>
        <blockquote>“<mark>{source.cited}</mark>”</blockquote>
      </figure>
    </div>
  );
}

export function IconMark({ journey: j }) {
  const Icon = j.icon;
  return <div className="dob-icon"><Icon size={200} weight="fill" aria-hidden="true" /></div>;
}

// Reduced motion: the five scenes as plain stacked sections, each in its final state
export function StaticStory({ journey: j }) {
  return (
    <div className="dob-static" style={{ '--accent': j.accent, '--glow': j.glow }}>
      {[0, 1, 2, 3, 4].map(k => (
        <div key={k} className="dob-static-scene" data-k={k}>
          <img className="dob-static-photo" src={widePhoto(j.id, k)} alt={k === 0 ? j.photoAlt : ''} />
          <SceneCard journey={j} k={k} id={`dob-static-${k}`}>{k === 3 && <Search question={j.ask.question} />}</SceneCard>
          <div className="dob-right">
            {k === 2 && <Records journey={j} />}
            {k === 3 && <Answer journey={j} />}
            {k === 4 && <IconMark journey={j} />}
          </div>
        </div>
      ))}
    </div>
  );
}
