// Saved progress for the first-visit phone onboarding, shared by the gate (main.jsx), the journey and the tailored landing page.
// Functions take `storage` as an argument: localStorage in the browser, a plain object in tests.
export const KEY = 'echo.onboarding';
export const TEST_KEY = 'echo.onboarding.test';
export const VERSION = 1;
export const SCENES = 5;
export const DOMAIN_IDS = ['apparel', 'tea', 'bank', 'hotel', 'arch', 'public'];

function valid(s) {
  return s?.v === VERSION
    && Number.isInteger(s.scene) && s.scene >= 0 && s.scene < SCENES
    && (s.status === 'done'
      ? s.domain === null || DOMAIN_IDS.includes(s.domain)
      : s.status === 'in-progress' && DOMAIN_IDS.includes(s.domain));
}

// The saved state, or null on a first visit. Anything unreadable is cleared, so the visitor starts again at the picker.
export function loadState(storage) {
  const raw = storage.getItem(KEY);
  if (raw === null) return null;
  let s = null;
  try { s = JSON.parse(raw); } catch {}
  if (valid(s)) return { v: s.v, domain: s.domain, scene: s.scene, status: s.status };
  storage.removeItem(KEY);
  return null;
}

export const clearState = storage => storage.removeItem(KEY);

// What the onboarding shows: { screen: 'picker' } | { screen: 'scene', domain, scene } | { screen: 'site', domain }
export const pick = id => (id === 'other' ? { screen: 'site', domain: null } : { screen: 'scene', domain: id, scene: 0 });
export const next = v => (v.scene + 1 < SCENES ? { ...v, scene: v.scene + 1 } : { screen: 'site', domain: v.domain });
export const back = v => (v.scene > 0 ? { ...v, scene: v.scene - 1 } : { screen: 'picker' });
export const skip = v => ({ screen: 'site', domain: v.domain });


export function persist(storage, view) {
  if (view.screen === 'picker') return clearState(storage);
  const done = view.screen === 'site';
  storage.setItem(KEY, JSON.stringify({ v: VERSION, domain: view.domain, scene: done ? 0 : view.scene, status: done ? 'done' : 'in-progress' }));
}

// '#s3' → 2 (the scene index); anything else → -1
export function sceneFromHash(hash) {
  const m = /^#s([1-9])$/.exec(hash);
  const n = m ? Number(m[1]) - 1 : -1;
  return n < SCENES ? n : -1;
}

// localStorage, or null when the browser blocks it (some private modes)
export function safeStorage(win = globalThis) {
  try {
    const s = win.localStorage;
    s.getItem(KEY);
    return s;
  } catch {
    return null;
  }
}

export const isPhone = (win = globalThis) => Boolean(win.matchMedia?.('(max-width: 767px) and (pointer: coarse)').matches);

// The rules both gates share: QA flags, deep links and saved progress. `eligible` says whether this device gets
// this onboarding at all. Never throws: without working storage the visitor always gets the site.
// ?onboarding=off skips it, ?onboarding=reset clears progress first, ?onboarding=always / normal toggle test mode (for QA).
function decide({ search, hash, storage }, eligible) {
  if (!storage) return 'site';
  try {
    const flag = new URLSearchParams(search).get('onboarding');
    if (flag === 'off') return 'site';
    // Test mode: ?onboarding=always restarts onboarding on every load in this browser until ?onboarding=normal.
    // Only the tester's own browser stores it.
    if (flag === 'always') storage.setItem(TEST_KEY, '1');
    if (flag === 'normal') storage.removeItem(TEST_KEY);
    if (flag === 'reset' || storage.getItem(TEST_KEY)) clearState(storage);
    if (!eligible) return 'site';
    // Deep links from the site's own pages (?request=…#request) go straight to the page; nothing is saved, so the next plain visit still gets onboarding
    if (new URLSearchParams(search).has('request') || (hash && sceneFromHash(hash) < 0)) return 'site';
    // Only visitors who picked Other skip it; everyone else goes through the onboarding on every load
    return choseOther(storage) ? 'site' : 'onboarding';
  } catch {
    return 'site';
  }
}

// 'onboarding' or 'site' for the phone onboarding (main.jsx)
export const gate = ({ search, hash = '', phone, storage }) => decide({ search, hash, storage }, phone);

// 'onboarding' or 'site' for the desktop scroll onboarding at the top of the landing page (App.jsx)
export const gateDesktop = ({ search, hash = '', phone, storage }) => decide({ search, hash, storage }, !phone);

// True once a visitor picked Other: from then on they get the original landing page, with no onboarding
export function choseOther(storage) {
  try {
    const s = storage && loadState(storage);
    return s?.status === 'done' && s.domain === null;
  } catch {
    return false;
  }
}

// The industry of a visit left mid-story, so the desktop picker can highlight it
export function pendingDomain(storage) {
  try {
    const s = storage && loadState(storage);
    return s?.status === 'in-progress' ? s.domain : null;
  } catch {
    return null;
  }
}

// The domain a finished visitor picked, for the tailored landing page. Null for Other, mid-journey or unreadable state.
export function savedDomain(storage) {
  try {
    const s = storage && loadState(storage);
    return s?.status === 'done' ? s.domain : null;
  } catch {
    return null;
  }
}

// False when the visitor asked for less motion, is saving data, is on 2G, or the browser can't draw on a canvas
export function motionOK(win) {
  if (win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  const conn = win.navigator?.connection;
  if (conn?.saveData || /2g/.test(conn?.effectiveType ?? '')) return false;
  try {
    return Boolean(win.document.createElement('canvas').getContext('2d'));
  } catch {
    return false;
  }
}
