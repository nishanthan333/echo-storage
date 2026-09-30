// Shared by the form (src/) and the API (api/). No React imports here.
export const DEMO_LIMITS = { users: 5, items: 50 };

export const REQUEST_TYPES = { demo: 'Free demo access', licence: 'Licence call' };

export const COMPANY_SIZES = [
  '1 to 50 employees',
  '51 to 250 employees',
  '251 to 1,000 employees',
  '1,001 to 5,000 employees',
  '5,000+ employees',
];

export const INDUSTRIES = [
  'Apparel and textiles',
  'Tea and plantations',
  'Banking and finance',
  'Diversified group',
  'Hospitality and tourism',
  'Public sector or university',
  'Museum, gallery or archive',
  'Other',
];

export const HOSTING = ['AWS', 'Microsoft Azure', 'Google Cloud', 'Not sure yet'];

// Used only to show a gentle "use your work email" hint, never to block
export const PERSONAL_EMAIL_DOMAINS = ['gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'yahoo.com', 'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com'];

export const domainOf = email => (email.split('@')[1] || '').trim().toLowerCase().replace(/^www\./, '');

// Phone numbers default to Sri Lanka (+94) but any international number is accepted.
// Local formats (077 123 4567, 94771234567, 771234567) become +94 77 123 4567.
export const DEFAULT_PHONE_PREFIX = '+94 ';

export function normalizePhone(value) {
  const raw = value.trim();
  const digits = raw.replace(/\D/g, '');
  if (raw === DEFAULT_PHONE_PREFIX.trim()) return DEFAULT_PHONE_PREFIX; // untouched prefix
  let intl = raw;
  if (!raw.startsWith('+')) {
    if (digits.startsWith('00')) intl = '+' + digits.slice(2);
    else if (/^0\d{9}$/.test(digits)) intl = '+94' + digits.slice(1);
    else if (/^94\d{9}$/.test(digits)) intl = '+' + digits;
    else if (/^[1-9]\d{8}$/.test(digits)) intl = '+94' + digits;
  }
  const lk = intl.replace(/[^\d+]/g, '').match(/^\+94(\d{9})$/);
  return lk ? `+94 ${lk[1].slice(0, 2)} ${lk[1].slice(2, 5)} ${lk[1].slice(5)}` : intl;
}
