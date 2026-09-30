// New-request notification emails via Resend. The leading underscore keeps Vercel from exposing this file as a route.
const NOTIFY_TO = ['nishanthan@echomuseum.space', 'nishanthan333@gmail.com']; // company + personal
const LOGO_URL = 'https://echo-storage-cloud.vercel.app/logo-email.png'; // PNG: email clients don't render SVG
const EMAIL_FROM = 'Echo Spaces <requests@send.echomuseum.space>'; // must be on a domain verified in Resend

// Site tokens (landing/src/styles.css), inlined because email clients ignore stylesheets and CSS variables
const C = { bg: '#eef3fb', card: '#ffffff', text: '#0f172a', muted: '#475569', accent: '#2563eb', teal: '#0e7490', line: '#e2e8f0', tint: '#f3f7fd' };
const FONT = "'Geist Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const oneLine = v => String(v).replace(/[\r\n]+/g, ' ');

export function renderEmail(d, now = new Date()) {
  const isDemo = d.request_type === 'demo';
  const label = isDemo ? 'Demo request' : 'Licence call request';
  const wants = isDemo ? 'wants free demo access' : 'wants to book a licence call';
  const first = d.full_name.split(' ')[0];
  const when = now.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Colombo' }) + ' Sri Lanka time';

  const tel = d.phone.replace(/[^\d+]/g, '');
  const link = (href, v) => `<a href="${esc(href)}" style="color:${C.accent};text-decoration:none;">${esc(v)}</a>`;
  // [label, plain-text value, HTML value]
  const rows = [
    ['Job title', d.job_title],
    ['Email', d.email, link(`mailto:${d.email}`, d.email)],
    ['Mobile', d.phone, link(`tel:${tel}`, d.phone)],
    ['Company', d.company_name],
    ['Domain', d.company_domain, link(`https://${d.company_domain}`, d.company_domain)],
    ['Company size', d.company_size],
    ['Industry', d.industry || 'Not given'],
    ['Hosting', d.hosting || 'Not given'],
    ...(isDemo ? [['Demo guide', 'Confirmed, no sensitive uploads']] : []),
  ];

  const detailRows = rows.map(([k, plain, v = esc(plain)], i) => `
            <tr>
              <td style="padding:12px 0;${i ? `border-top:1px solid ${C.line};` : ''}font:400 13px/1.4 ${MONO};color:${C.muted};width:120px;padding-right:12px;vertical-align:top;">${k}</td>
              <td style="padding:12px 0;${i ? `border-top:1px solid ${C.line};` : ''}font:500 15px/1.4 ${FONT};color:${C.text};vertical-align:top;">${v}</td>
            </tr>`).join('');

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(label)}</title></head>
<body style="margin:0;padding:0;background:${C.bg};">
  <div style="display:none;max-height:0;overflow:hidden;">${esc(d.full_name)} from ${esc(d.company_name)} ${wants}.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
        <tr><td style="padding:0 8px 16px;font:600 16px/1 ${FONT};color:${C.text};">
          <img src="${LOGO_URL}" width="24" height="24" alt="" style="display:inline-block;vertical-align:middle;margin-right:8px;border:0;">Echo Spaces
        </td></tr>
        <tr><td style="background:${C.card};border:1px solid #dbe5f5;border-radius:24px;overflow:hidden;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="background:${C.accent};background-image:linear-gradient(160deg,${C.accent},${C.teal});padding:32px;border-radius:24px 24px 0 0;">
              <span style="display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(255,255,255,.18);font:500 12px/1 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:#ffffff;">${esc(label)}</span>
              <h1 style="margin:16px 0 6px;font:600 26px/1.2 ${FONT};letter-spacing:-.02em;color:#ffffff;">${esc(d.full_name)} from ${esc(d.company_name)}</h1>
              <p style="margin:0;font:400 15px/1.5 ${FONT};color:rgba(255,255,255,.88);">${wants[0].toUpperCase() + wants.slice(1)}. Received ${esc(when)}.</p>
            </td></tr>
            <tr><td style="padding:28px 32px 8px;">
              <a href="mailto:${esc(d.email)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:${C.accent};font:500 15px/1 ${FONT};color:#ffffff;text-decoration:none;">Reply to ${esc(first)}</a>
              <a href="tel:${esc(tel)}" style="display:inline-block;margin-left:8px;padding:11px 20px;border-radius:999px;border:1px solid #cbd5e1;font:500 15px/1 ${FONT};color:${C.text};text-decoration:none;">Call</a>
            </td></tr>
            <tr><td style="padding:16px 32px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${detailRows}
              </table>
            </td></tr>
            <tr><td style="padding:16px 32px 32px;">
              <div style="background:${C.tint};border:1px solid #dbe5f5;border-radius:16px;padding:18px 20px;">
                <p style="margin:0 0 6px;font:400 12px/1.4 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${C.accent};">What they want to evaluate</p>
                <p style="margin:0;font:400 15px/1.6 ${FONT};color:${C.text};white-space:pre-line;">${esc(d.use_case || 'Not given')}</p>
              </div>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:20px 8px 0;font:400 13px/1.6 ${FONT};color:${C.muted};">
          Saved in <span style="font-family:${MONO};">access_requests</span> with status <span style="font-family:${MONO};">new</span>. Update the status in Neon as you follow up. Replying to this email goes straight to ${esc(first)}.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    `${label}: ${d.full_name} from ${d.company_name} ${wants}. Received ${when}.`,
    '',
    ...rows.map(([k, plain]) => `${(k + ':').padEnd(14)} ${plain}`),
    '',
    'What they want to evaluate:',
    d.use_case || 'Not given',
    '',
    `Reply to this email to contact ${first} directly. Saved in access_requests with status "new".`,
  ].join('\n');

  return { subject: oneLine(`${label}: ${d.company_name} (${d.full_name})`), html, text };
}

// Emails the team about a saved request. Never throws: a failed email must not fail the request.
export async function notify(d) {
  if (!process.env.RESEND_API_KEY) return console.warn('RESEND_API_KEY not set, skipping notification email');
  const { subject, html, text } = renderEmail(d);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: EMAIL_FROM, to: NOTIFY_TO, reply_to: d.email, subject, html, text }),
    });
    if (!res.ok) console.error('notification email failed:', res.status, await res.text());
  } catch (err) {
    console.error('notification email failed:', err);
  }
}
