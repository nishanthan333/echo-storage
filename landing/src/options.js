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
  'Fashion and apparel',
  'Consumer goods',
  'Automotive and manufacturing',
  'Media and entertainment',
  'Financial services',
  'Museum, gallery or archive',
  'Higher education',
  'Other',
];

export const HOSTING = ['AWS', 'Microsoft Azure', 'Google Cloud', 'Dedicated hosted environment', 'Not sure yet'];

// Used only to show a gentle "use your work email" hint, never to block
export const PERSONAL_EMAIL_DOMAINS = ['gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'yahoo.com', 'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com'];

export const domainOf = email => (email.split('@')[1] || '').trim().toLowerCase().replace(/^www\./, '');
