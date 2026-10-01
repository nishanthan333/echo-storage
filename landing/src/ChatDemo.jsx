import { useEffect, useRef, useState } from 'react';
import { Sparkle, LockKey, Pause, Play, FileText, Warning, X, CheckCircle, Copy, Check } from '@phosphor-icons/react';

// How long each kind of step waits before it appears (ms)
const WAIT = { question: 400, nextQuestion: 1800, searching: 800, found: 1600, table: 600, charts: 600, flag: 1300, bullets: 1500, email: 900, sources: 800 };
const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Flatten a chat script into the wait before each reveal step
const schedule = chat => chat.turns.flatMap((t, i) => [
  i ? WAIT.nextQuestion : WAIT.question, WAIT.searching, WAIT.found, ...t.blocks.map(b => WAIT[b.type]), WAIT.sources,
]);

// A mocked AI conversation on /ask: plays once when first scrolled into view, then stays on the finished conversation.
// Pauses on hover, an open source or the pause button.
export default function ChatDemo({ chat }) {
  const [waits] = useState(() => schedule(chat));
  const last = waits.length;
  const [step, setStep] = useState(reducedMotion ? last : 0);
  const [started, setStarted] = useState(false);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [source, setSource] = useState(null);
  const rootRef = useRef(null);
  const dialogRef = useRef(null);
  const done = step >= last;
  const paused = done || !started || stopped || hover || source;

  // Start once the chat's top is in the upper three quarters of the screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setStarted(true); io.disconnect(); }
    }, { rootMargin: '0px 0px -25% 0px' });
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setStep(s => s + 1), waits[step]);
    return () => clearTimeout(t);
  }, [step, paused, waits]);

  const open = src => { setSource(src); dialogRef.current.showModal(); };
  // Each element takes the next step number in script order, matching schedule()
  let n = 0;
  const rv = (cls = '') => { n += 1; return 'rv ' + cls + (step >= n ? ' on' : ''); };

  return (
    <div className="chat glass" ref={rootRef} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="chat-head">
        <p className="chat-title"><Sparkle size={18} weight="fill" aria-hidden="true" />{chat.company}</p>
        {!done && (
          <button type="button" className="chat-pause" onClick={() => setStopped(s => !s)} aria-label={(stopped ? 'Play ' : 'Pause ') + chat.company + ' conversation'}>
            {stopped ? <Play size={16} weight="fill" aria-hidden="true" /> : <Pause size={16} weight="fill" aria-hidden="true" />}
          </button>
        )}
        <p className="chat-scope"><LockKey size={15} aria-hidden="true" />{chat.team} · {chat.records} records you can open</p>
      </div>

      <div className="chat-body">
        {chat.turns.map(turn => {
          const q = rv('chat-q');
          n += 1; const statusAt = n;
          const searched = step > statusAt;
          return (
            <div className="chat-turn" key={turn.question}>
              <p className={q}>{turn.question}</p>
              <div className="chat-answer">
                <p className={'rv chat-status' + (step >= statusAt ? ' on' : '') + (searched ? ' done' : '')}>
                  {searched ? <CheckCircle size={16} weight="fill" aria-hidden="true" /> : <span className="chat-dot" aria-hidden="true" />}
                  {searched ? turn.found : turn.searching + '…'}
                </p>
                <p className={rv()}>{turn.intro}</p>
                {turn.blocks.map((b, i) => <Block key={i} block={b} cls={rv()} />)}
                <div className={rv('chat-sources')}>
                  <span>Sources</span>
                  {turn.sources.map(s => (
                    <button type="button" key={s.title} onClick={() => open(s)}>
                      <FileText size={15} aria-hidden="true" />{s.title}<small>{s.meta.split(' · ')[0]}</small>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <dialog className="source-dialog" ref={dialogRef} aria-labelledby={'source-' + chat.company} onClose={() => setSource(null)}
        onClick={e => e.target === dialogRef.current && dialogRef.current.close()}>
        {source && (
          <>
            <div className="source-head">
              <FileText size={22} className="ic" aria-hidden="true" />
              <div>
                <h3 id={'source-' + chat.company}>{source.title}</h3>
                <p>{chat.company} · {source.meta}</p>
              </div>
              <button type="button" className="source-close" onClick={() => dialogRef.current.close()} aria-label="Close source"><X size={18} aria-hidden="true" /></button>
            </div>
            <p className="source-text">…{source.before}<mark>{source.cited}</mark>{source.after}</p>
            <p className="source-note">The highlighted passage is the text the answer was built from.</p>
          </>
        )}
      </dialog>
    </div>
  );
}

function Block({ block, cls }) {
  if (block.type === 'flag') return <p className={cls + ' chat-flag'}><Warning size={18} weight="fill" aria-hidden="true" /><span>{block.text}</span></p>;
  if (block.type === 'email') return <EmailDraft email={block} cls={cls} />;
  if (block.type === 'bullets') return <ul className={cls + ' chat-bullets'}>{block.items.map((b, i) => <li key={b} style={{ '--i': i }}>{b}</li>)}</ul>;
  if (block.type === 'charts') return <div className={cls + ' chat-charts'}>{block.charts.map(c => c.kind === 'line' ? <LineChart key={c.title} c={c} /> : <BarChart key={c.title} c={c} />)}</div>;
  const lastCol = block.columns.length - 1;
  return (
    <div className={cls + ' chat-table-wrap'}>
      <table className="chat-table">
        <thead><tr>{block.columns.map(c => <th key={c.label} className={c.num ? 'num' : ''}>{c.label}</th>)}</tr></thead>
        <tbody>
          {block.rows.map((r, i) => (
            <tr key={i} style={{ '--i': i }} className={r.flag ? 'flagged' : ''}>
              {r.cells.map((cell, j) => (
                <td key={j} data-label={block.columns[j].short || block.columns[j].label} className={block.columns[j].num ? 'num' : ''}>
                  {typeof cell === 'object'
                    ? <span><span className={'mat ' + cell.tone}>{cell.badge}</span> {cell.text}</span>
                    : r.flag && j === lastCol ? <span><Warning size={15} weight="fill" aria-label="Flagged" /> {cell}*</span> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// A drafted email the visitor can copy into their own email app
function EmailDraft({ email, cls }) {
  // '' | 'copied' | 'selected' (clipboard blocked, so the draft is selected for copying by hand)
  const [state, setState] = useState('');
  const bodyRef = useRef(null);
  const shortcut = /Mac|iP/.test(navigator.platform) ? '⌘C' : 'Ctrl+C';

  async function copy() {
    try {
      await navigator.clipboard.writeText(`Subject: ${email.subject}\n\n${email.body.join('\n\n')}`);
      setState('copied');
    } catch {
      getSelection().selectAllChildren(bodyRef.current);
      setState('selected');
    }
    setTimeout(() => setState(''), 4000);
  }

  return (
    <div className={cls + ' chat-email'}>
      <div className="email-head">
        <dl>
          <div><dt>To</dt><dd>{email.to}</dd></div>
          <div><dt>Subject</dt><dd>{email.subject}</dd></div>
        </dl>
        <button type="button" className="email-copy" onClick={copy}>
          {state === 'copied' ? <Check size={16} weight="bold" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {state === 'copied' ? 'Copied' : state === 'selected' ? 'Press ' + shortcut : 'Copy'}
        </button>
        <span className="sr" role="status">{state === 'copied' ? 'Email copied to clipboard' : state === 'selected' ? `Email selected. Press ${shortcut} to copy it.` : ''}</span>
      </div>
      <div className="email-body" ref={bodyRef}>{email.body.map(p => <p key={p}>{p}</p>)}</div>
    </div>
  );
}

// Charts the agent "generated": a shared 300×150 frame with labels along the bottom
const W = 300, H = 150, PAD = { l: 8, r: 8, t: 22, b: 24 };
const frame = c => {
  const step = (W - PAD.l - PAD.r - 36) / (c.labels.length - 1);
  const min = c.min ?? 0;
  return {
    x: i => PAD.l + 18 + i * step,
    y: v => PAD.t + (1 - (v - min) / (c.max - min)) * (H - PAD.t - PAD.b),
  };
};

function Chart({ c, x, children }) {
  return (
    <figure className="chart">
      <figcaption>{c.title}</figcaption>
      {c.legend && <p className="chart-legend">{c.legend.map((l, i) => <span key={l}><i className={'sw' + i} />{l}</span>)}</p>}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={c.aria}>
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} className="base" />
        {children}
        {c.labels.map((l, i) => <text key={l} x={x(i)} y={H - 6} className="axis" textAnchor="middle">{l}</text>)}
      </svg>
    </figure>
  );
}

function LineChart({ c }) {
  const { x, y } = frame(c);
  const v = c.values, last = v.length - 1;
  const pts = v.map((n, i) => `${x(i)},${y(n)}`).join(' ');
  const labelled = c.all ? v.map((_, i) => i) : [0, last];
  return (
    <Chart c={c} x={x}>
      <polygon points={`${x(0)},${H - PAD.b} ${pts} ${x(last)},${H - PAD.b}`} className="area" />
      <polyline points={pts} className="line" pathLength="1" />
      {v.map((n, i) => <circle key={i} cx={x(i)} cy={y(n)} r="3.5" className={'dot' + (i === c.highlight ? ' peak' : '')} style={{ '--i': i }} />)}
      {labelled.map(i => <text key={i} x={x(i)} y={y(v[i]) - 9} className="val" textAnchor="middle">{v[i]}{c.unit}</text>)}
      {c.note && <text x={x(c.highlight)} y={y(v[c.highlight]) + 20} className="note" textAnchor="middle">{c.note}</text>}
    </Chart>
  );
}

function BarChart({ c }) {
  const { x, y } = frame(c);
  const bw = 26;
  const base = H - PAD.b;
  return (
    <Chart c={c} x={x}>
      {c.values.map((n, i) => {
        const top = n + (c.stack?.[i] ?? 0);
        return (
          <g key={i}>
            {/* The column grows as one piece so a stacked segment stays attached */}
            <g className="bar-col" style={{ '--i': i }}>
              <rect x={x(i) - bw / 2} y={y(n)} width={bw} height={base - y(n)} rx="3" className={'bar' + (i === c.highlight ? ' peak' : '')} />
              {c.stack?.[i] > 0 && <rect x={x(i) - bw / 2} y={y(top)} width={bw} height={y(n) - y(top)} rx="3" className="bar stack" />}
            </g>
            <text x={x(i)} y={y(top) - 6} className="val" textAnchor="middle">{Math.round(top * 10) / 10}</text>
          </g>
        );
      })}
      {c.note && <text x={x(c.highlight) + bw / 2 + 5} y={y(c.values[c.highlight]) + 12} className="note">{c.note}</text>}
    </Chart>
  );
}
