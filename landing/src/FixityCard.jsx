import { useEffect, useState } from 'react';
import { Fingerprint, FileArrowUp } from '@phosphor-icons/react';

const sha256 = async buf =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('');

// Live SHA-256 demo. Runs entirely in the browser via Web Crypto (needs HTTPS or localhost).
export default function FixityCard() {
  const [text, setText] = useState('Tea packaging design, 1972');
  const [label, setLabel] = useState('SHA-256 of the text above');
  const [hash, setHash] = useState('');

  useEffect(() => {
    if (!crypto.subtle) { setHash('This demo needs HTTPS.'); return; }
    let live = true;
    sha256(new TextEncoder().encode(text)).then(h => {
      if (live) { setHash(h); setLabel('SHA-256 of the text above'); }
    });
    return () => { live = false; };
  }, [text]);

  async function onFile(e) {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f || !crypto.subtle) return;
    // ponytail: reads the whole file into memory; fine for demo-sized files, stream in chunks if we ever need multi-GB
    setHash(await sha256(await f.arrayBuffer()));
    setLabel(`SHA-256 of ${f.name} (${f.size.toLocaleString()} bytes)`);
  }

  return (
    <div className="hashcard glass" id="fixity">
      <h3><Fingerprint className="ic" size={22} aria-hidden="true" />Live fixity check</h3>
      <p>Change a single letter and the whole fingerprint changes. That is how echo-storage proves a file has not been touched.</p>
      <label className="sr" htmlFor="hash-text">Text to fingerprint</label>
      <textarea id="hash-text" spellCheck="false" value={text} onChange={e => setText(e.target.value)} />
      <div className="hashout mono" aria-live="polite">
        <small>{label}</small>
        <span>{hash}</span>
      </div>
      <div className="hash-actions">
        <label className="btn ghost file-btn">
          <FileArrowUp size={18} aria-hidden="true" />Fingerprint a file
          <input className="sr" type="file" onChange={onFile} />
        </label>
        <small>Runs in your browser. Nothing is uploaded.</small>
      </div>
    </div>
  );
}
