import { useState } from 'react';

// Replace FORMSPREE_ID with the real form ID from formspree.io
const ENDPOINT = 'https://formspree.io/f/FORMSPREE_ID';

const MESSAGES = {
  ok: "You're on the list. We'll be in touch soon.",
  bad: 'Something went wrong. Please try again in a moment.',
};

// Posts to Formspree with loading, success and error states. `children` holds the fields.
export default function WaitlistForm({ className, source, children }) {
  const [state, setState] = useState('idle');

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.append('source', source);
    setState('sending');
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.statusText);
      form.reset();
      setState('ok');
    } catch {
      setState('bad');
    }
  }

  return (
    <>
      <form className={className} onSubmit={onSubmit}>
        {children}
        <button className="btn" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending...' : 'Join the waitlist'}
        </button>
      </form>
      <p className={`status ${state}`} role="status" aria-live="polite">{MESSAGES[state] || ''}</p>
    </>
  );
}
