import { neon } from '@neondatabase/serverless';
import { COMPANY_SIZES, INDUSTRIES, HOSTING, REQUEST_TYPES, normalizePhone } from '../src/options.js';
import { notify } from './_notify.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DOMAIN = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

const json = (body, status) => Response.json(body, { status });

// Returns { data } or { errors: { field: message } }
export function validate(input) {
  const str = (key, max = 200) => (typeof input[key] === 'string' ? input[key].trim().slice(0, max) : '');
  const data = {
    request_type: str('request_type'),
    full_name: str('full_name'),
    job_title: str('job_title'),
    email: str('email').toLowerCase(),
    phone: normalizePhone(str('phone', 40)),
    company_name: str('company_name'),
    company_domain: str('company_domain').toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, ''),
    company_size: str('company_size'),
    industry: str('industry') || null,
    hosting: str('hosting') || null,
    use_case: str('use_case', 2000) || null,
  };

  const errors = {};
  if (!(data.request_type in REQUEST_TYPES)) errors.request_type = 'Choose demo access or a licence call.';
  if (!data.full_name) errors.full_name = 'Enter your full name.';
  if (!data.job_title) errors.job_title = 'Enter your job title.';
  if (!EMAIL.test(data.email)) errors.email = 'Enter a valid work email, like name@company.lk.';
  const digits = data.phone.replace(/\D/g, '');
  if (!/^\+[\d\s().-]+$/.test(data.phone) || digits.length < 7 || digits.length > 15) errors.phone = 'Enter a mobile number with its country code, like +94 77 123 4567.';
  else if (data.phone.startsWith('+94') && digits.length !== 11) errors.phone = 'Sri Lankan numbers have 9 digits after +94, like +94 77 123 4567.';
  if (!data.company_name) errors.company_name = 'Enter your company name.';
  if (!DOMAIN.test(data.company_domain)) errors.company_domain = 'Enter your company domain, like company.lk.';
  if (!COMPANY_SIZES.includes(data.company_size)) errors.company_size = 'Choose your company size.';
  if (data.industry && !INDUSTRIES.includes(data.industry)) errors.industry = 'Choose an industry from the list.';
  if (data.hosting && !HOSTING.includes(data.hosting)) errors.hosting = 'Choose a hosting option from the list.';
  if (input.consent !== true) errors.consent = 'Please agree so we can contact you about this request.';
  if (data.request_type === 'demo' && input.demo_terms !== true) errors.demo_terms = 'Please confirm you have read the demo guide.';

  return Object.keys(errors).length ? { errors } : { data };
}

export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }

  // Honeypot: real people never see this field, so bots get a quiet fake success
  if (input.website) return json({ ok: true }, 201);

  const { data, errors } = validate(input);
  if (errors) return json({ error: 'Please check the highlighted fields.', fields: errors }, 422);

  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`
      insert into access_requests
        (request_type, full_name, job_title, email, phone, company_name, company_domain, company_size, industry, hosting, use_case, consent_at, demo_terms_at)
      values
        (${data.request_type}, ${data.full_name}, ${data.job_title}, ${data.email}, ${data.phone}, ${data.company_name},
         ${data.company_domain}, ${data.company_size}, ${data.industry}, ${data.hosting}, ${data.use_case}, now(),
         ${data.request_type === 'demo' ? new Date() : null})`;
  } catch (err) {
    console.error('access request insert failed:', err);
    return json({ error: 'We could not save your request. Please try again in a moment.' }, 500);
  }

  await notify(data);
  return json({ ok: true }, 201);
}
