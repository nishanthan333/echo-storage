import { useEffect, useRef, useState } from 'react';
import { CheckCircle } from '@phosphor-icons/react';
import { COMPANY_SIZES, INDUSTRIES, HOSTING, PERSONAL_EMAIL_DOMAINS, DEFAULT_PHONE_PREFIX, domainOf, normalizePhone } from './options.js';

const EMPTY = {
  request_type: 'demo', full_name: '', job_title: '', email: '', phone: DEFAULT_PHONE_PREFIX,
  company_name: '', company_domain: '', company_size: '', industry: '', hosting: '', use_case: '',
  consent: false, demo_terms: false, website: '',
};

export const CTA = { demo: 'Request demo access', licence: 'Book a licence call' };

function Field({ id, label, error, hint, optional, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span className="optional"> (optional)</span>}</label>
      {children}
      {error ? <p className="field-error" id={`${id}-error`}>{error}</p> : hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

// Demo access / licence call request. `intent` ({ type, email, n }) lets other CTAs preselect the type or prefill the email.
export default function RequestForm({ intent }) {
  const [values, setValues] = useState(EMPTY);
  const [domainEdited, setDomainEdited] = useState(false);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | done | failed
  const [message, setMessage] = useState('');
  const firstInput = useRef(null);

  useEffect(() => {
    if (!intent.n) return;
    setState(s => (s === 'done' ? 'idle' : s));
    setValues(v => ({
      ...v,
      request_type: intent.type,
      ...(intent.email && { email: intent.email, company_domain: domainEdited ? v.company_domain : domainOf(intent.email) }),
    }));
    firstInput.current?.focus({ preventScroll: true });
  }, [intent]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key, value) => {
    setValues(v => {
      const next = { ...v, [key]: value };
      if (key === 'email' && !domainEdited) next.company_domain = domainOf(value);
      return next;
    });
    if (errors[key]) setErrors(e => ({ ...e, [key]: undefined }));
  };

  const bind = key => ({
    id: `r-${key}`,
    name: key,
    value: values[key],
    onChange: e => set(key, e.target.value),
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `r-${key}-error` : undefined,
  });

  async function onSubmit(e) {
    e.preventDefault();
    setState('sending');
    setMessage('');
    try {
      const res = await fetch('/api/request-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setState('done');
        return;
      }
      setErrors(body.fields || {});
      setMessage(body.error || 'Something went wrong. Please try again in a moment.');
      setState('failed');
      const firstBad = body.fields && Object.keys(body.fields)[0];
      if (firstBad) document.getElementById(`r-${firstBad}`)?.focus();
    } catch {
      setMessage('We could not reach the server. Check your connection and try again.');
      setState('failed');
    }
  }

  if (state === 'done') {
    return (
      <div className="request-form glass done" role="status">
        <CheckCircle className="ic" size={40} aria-hidden="true" />
        <h3>Thanks, {values.full_name.split(' ')[0]}. Your request is in.</h3>
        <p>We review every request personally and will reply to <strong>{values.email}</strong>.</p>
        {values.request_type === 'demo' && <p>While you wait, read the <a href="/demo">demo guide</a> to see what to try.</p>}
        <button className="btn ghost" type="button" onClick={() => { setValues(EMPTY); setDomainEdited(false); setState('idle'); }}>
          Submit another request
        </button>
      </div>
    );
  }

  const personal = PERSONAL_EMAIL_DOMAINS.includes(domainOf(values.email));

  return (
    <form className="request-form glass" onSubmit={onSubmit}>
      <fieldset className="segmented">
        <legend className="sr">What do you need?</legend>
        {Object.entries({ demo: `Free demo`, licence: 'Licence call' }).map(([type, label]) => (
          <label key={type} className={values.request_type === type ? 'on' : ''}>
            <input type="radio" name="request_type" value={type} checked={values.request_type === type} onChange={() => set('request_type', type)} />
            {label}
          </label>
        ))}
      </fieldset>
      <p className="hint">
        {values.request_type === 'demo'
          ? 'Up to 5 users and 50 items, free, hosted by us in a cloud region near Sri Lanka. We approve access on request.'
          : "For your full collection in your own cloud. We'll call to walk you through the licence and deployment."}
      </p>

      <div className="row">
        <Field id="r-full_name" label="Full name" error={errors.full_name}>
          <input ref={firstInput} type="text" autoComplete="name" required {...bind('full_name')} />
        </Field>
        <Field id="r-job_title" label="Job title" error={errors.job_title}>
          <input type="text" autoComplete="organization-title" required {...bind('job_title')} />
        </Field>
      </div>
      <div className="row">
        <Field id="r-email" label="Work email" error={errors.email} hint={personal && 'Looks like a personal address. A work email helps us approve faster.'}>
          <input type="email" autoComplete="email" placeholder="you@company.lk" required {...bind('email')} />
        </Field>
        <Field id="r-phone" label="Mobile number" error={errors.phone} hint="Starts with +94. Replace it with your country code if you're outside Sri Lanka.">
          <input type="tel" autoComplete="tel" placeholder="+94 77 123 4567" required {...bind('phone')} onBlur={e => set('phone', normalizePhone(e.target.value))} />
        </Field>
      </div>
      <div className="row">
        <Field id="r-company_name" label="Company name" error={errors.company_name}>
          <input type="text" autoComplete="organization" required {...bind('company_name')} />
        </Field>
        <Field id="r-company_domain" label="Company domain" error={errors.company_domain} hint="Filled in from your email. Edit if needed.">
          <input
            type="text" inputMode="url" autoCapitalize="none" spellCheck="false" placeholder="company.lk" required
            {...bind('company_domain')}
            onChange={e => { setDomainEdited(true); set('company_domain', e.target.value); }}
          />
        </Field>
      </div>
      <div className="row">
        <Field id="r-company_size" label="Company size" error={errors.company_size}>
          <select required {...bind('company_size')}>
            <option value="">Select one</option>
            {COMPANY_SIZES.map(o => <option key={o}>{o}</option>)}
          </select>
        </Field>
        <Field id="r-industry" label="Industry" optional error={errors.industry}>
          <select {...bind('industry')}>
            <option value="">Select one</option>
            {INDUSTRIES.map(o => <option key={o}>{o}</option>)}
          </select>
        </Field>
      </div>
      <Field id="r-hosting" label="Where would you host it?" optional error={errors.hosting}>
        <select {...bind('hosting')}>
          <option value="">Select one</option>
          {HOSTING.map(o => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <Field id="r-use_case" label="What would you like to evaluate?" optional>
        <textarea rows={3} placeholder="For example: digitising our garment design archive for the product team." {...bind('use_case')} />
      </Field>

      {/* Honeypot: hidden from people and screen readers */}
      <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={values.website} onChange={e => set('website', e.target.value)} />

      {values.request_type === 'demo' && (
        <div className="consent">
          <label>
            <input type="checkbox" required checked={values.demo_terms} onChange={e => set('demo_terms', e.target.checked)} aria-invalid={errors.demo_terms ? true : undefined} />
            <span>I have read the <a href="/demo" target="_blank" rel="noopener">demo guide</a> and understand the demo runs in Echo Spaces' environment, so we will not upload sensitive or confidential files.</span>
          </label>
          {errors.demo_terms && <p className="field-error">{errors.demo_terms}</p>}
        </div>
      )}

      <div className="consent">
        <label>
          <input type="checkbox" required checked={values.consent} onChange={e => set('consent', e.target.checked)} aria-invalid={errors.consent ? true : undefined} />
          I agree that Echo Spaces can contact me about this request.
        </label>
        {errors.consent && <p className="field-error">{errors.consent}</p>}
      </div>

      <button className="btn" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending...' : CTA[values.request_type]}
      </button>
      <p className="status bad" role="alert">{state === 'failed' ? message : ''}</p>
    </form>
  );
}
