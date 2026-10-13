import { describe, it, expect } from 'vitest';
import {
  KEY, SCENES, loadState, persist, clearState, pick, next, back, skip,
  sceneFromHash, safeStorage, isPhone, gate, gateDesktop, savedDomain, pendingDomain, TEST_KEY, choseOther, motionOK,
} from './state.js';

// A localStorage stand-in backed by a plain object
function memory(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: k => { delete data[k]; },
  };
}
const blocked = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new Error('blocked'); },
  removeItem() { throw new Error('blocked'); },
};
const saved = s => memory({ [KEY]: JSON.stringify(s) });

describe('loadState', () => {
  it('returns null on a first visit', () => {
    expect(loadState(memory())).toBe(null);
  });
  it('reads an in-progress journey', () => {
    expect(loadState(saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' })))
      .toEqual({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' });
  });
  it('reads a finished visit that picked Other', () => {
    expect(loadState(saved({ v: 1, domain: null, scene: 0, status: 'done' })))
      .toEqual({ v: 1, domain: null, scene: 0, status: 'done' });
  });
  it.each([
    ['invalid JSON', '{nope'],
    ['an unknown version', JSON.stringify({ v: 2, domain: 'tea', scene: 0, status: 'in-progress' })],
    ['an unknown domain', JSON.stringify({ v: 1, domain: 'mining', scene: 0, status: 'in-progress' })],
    ['a scene out of range', JSON.stringify({ v: 1, domain: 'tea', scene: 5, status: 'in-progress' })],
    ['a fractional scene', JSON.stringify({ v: 1, domain: 'tea', scene: 1.5, status: 'in-progress' })],
    ['in progress without a domain', JSON.stringify({ v: 1, domain: null, scene: 0, status: 'in-progress' })],
    ['an unknown status', JSON.stringify({ v: 1, domain: 'tea', scene: 0, status: 'paused' })],
  ])('clears %s and returns null', (_, raw) => {
    const s = memory({ [KEY]: raw });
    expect(loadState(s)).toBe(null);
    expect(KEY in s.data).toBe(false);
  });
});

describe('transitions', () => {
  it('Other goes straight to the site', () => {
    expect(pick('other')).toEqual({ screen: 'site', domain: null });
  });
  it('a domain starts on scene 0', () => {
    expect(pick('tea')).toEqual({ screen: 'scene', domain: 'tea', scene: 0 });
  });
  it('next moves one scene forward', () => {
    expect(next({ screen: 'scene', domain: 'tea', scene: 1 })).toEqual({ screen: 'scene', domain: 'tea', scene: 2 });
  });
  it('next on the last scene finishes', () => {
    expect(next({ screen: 'scene', domain: 'tea', scene: SCENES - 1 })).toEqual({ screen: 'site', domain: 'tea' });
  });
  it('back moves one scene back', () => {
    expect(back({ screen: 'scene', domain: 'tea', scene: 3 })).toEqual({ screen: 'scene', domain: 'tea', scene: 2 });
  });
  it('back on scene 0 returns to the picker', () => {
    expect(back({ screen: 'scene', domain: 'tea', scene: 0 })).toEqual({ screen: 'picker' });
  });
  it('skip finishes and keeps the domain', () => {
    expect(skip({ screen: 'scene', domain: 'bank', scene: 1 })).toEqual({ screen: 'site', domain: 'bank' });
  });
});

describe('persist', () => {
  it('round-trips a scene', () => {
    const s = memory();
    persist(s, { screen: 'scene', domain: 'arch', scene: 3 });
    expect(loadState(s)).toEqual({ v: 1, domain: 'arch', scene: 3, status: 'in-progress' });
  });
  it('round-trips a finished visit', () => {
    const s = memory();
    persist(s, { screen: 'site', domain: 'hotel' });
    expect(loadState(s)).toEqual({ v: 1, domain: 'hotel', scene: 0, status: 'done' });
  });
  it('the picker removes saved progress', () => {
    const s = saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' });
    persist(s, { screen: 'picker' });
    expect(loadState(s)).toBe(null);
  });
  it('clearState removes the key', () => {
    const s = saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' });
    clearState(s);
    expect(KEY in s.data).toBe(false);
  });
});

describe('sceneFromHash', () => {
  it.each([['#s1', 0], ['#s5', 4], ['#s6', -1], ['#s0', -1], ['', -1], ['#industries', -1], ['#s12', -1]])('%s → %i', (hash, n) => {
    expect(sceneFromHash(hash)).toBe(n);
  });
});

describe('safeStorage', () => {
  it('returns localStorage when it works', () => {
    const s = memory();
    expect(safeStorage({ localStorage: s })).toBe(s);
  });
  it('returns null when reading localStorage throws', () => {
    const win = { get localStorage() { throw new Error('SecurityError'); } };
    expect(safeStorage(win)).toBe(null);
  });
  it('returns null when getItem throws', () => {
    expect(safeStorage({ localStorage: blocked })).toBe(null);
  });
});

describe('isPhone', () => {
  it('matches the phone media query', () => {
    const win = { matchMedia: q => ({ matches: q === '(max-width: 767px) and (pointer: coarse)' }) };
    expect(isPhone(win)).toBe(true);
  });
  it('is false without matchMedia', () => {
    expect(isPhone({})).toBe(false);
  });
});

describe('gate', () => {
  it('desktop always gets the site', () => {
    expect(gate({ search: '', phone: false, storage: memory() })).toBe('site');
  });
  it('a first-time phone visitor gets onboarding', () => {
    expect(gate({ search: '', phone: true, storage: memory() })).toBe('onboarding');
  });
  it('a phone visitor mid-journey gets onboarding', () => {
    expect(gate({ search: '', phone: true, storage: saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' }) })).toBe('onboarding');
  });
  it('a phone visitor who finished an industry journey gets onboarding again', () => {
    expect(gate({ search: '', phone: true, storage: saved({ v: 1, domain: 'tea', scene: 0, status: 'done' }) })).toBe('onboarding');
  });
  it('a phone visitor who picked Other gets the site', () => {
    expect(gate({ search: '', phone: true, storage: saved({ v: 1, domain: null, scene: 0, status: 'done' }) })).toBe('site');
  });
  it('?onboarding=off skips it', () => {
    expect(gate({ search: '?onboarding=off', phone: true, storage: memory() })).toBe('site');
  });
  it('?onboarding=reset clears progress and starts again', () => {
    const s = saved({ v: 1, domain: 'tea', scene: 0, status: 'done' });
    expect(gate({ search: '?onboarding=reset', phone: true, storage: s })).toBe('onboarding');
    expect(KEY in s.data).toBe(false);
  });
  it('a ?request= deep link gets the site and saves nothing', () => {
    const s = memory();
    expect(gate({ search: '?request=demo', hash: '#request', phone: true, storage: s })).toBe('site');
    expect(gate({ search: '?request=licence', hash: '', phone: true, storage: s })).toBe('site');
    expect(KEY in s.data).toBe(false);
  });
  it('a non-scene hash such as #request gets the site', () => {
    expect(gate({ search: '', hash: '#request', phone: true, storage: memory() })).toBe('site');
  });
  it('a scene hash with no saved state still gets onboarding', () => {
    expect(gate({ search: '', hash: '#s3', phone: true, storage: memory() })).toBe('onboarding');
    expect(gate({ search: '', hash: '', phone: true, storage: memory() })).toBe('onboarding');
  });
  it('no storage means the site', () => {
    expect(gate({ search: '', phone: true, storage: null })).toBe('site');
  });
  it('storage that throws means the site', () => {
    expect(gate({ search: '', phone: true, storage: blocked })).toBe('site');
  });
});

describe('savedDomain', () => {
  it('returns the domain of a finished visit', () => {
    expect(savedDomain(saved({ v: 1, domain: 'tea', scene: 0, status: 'done' }))).toBe('tea');
  });
  it('is null for Other', () => {
    expect(savedDomain(saved({ v: 1, domain: null, scene: 0, status: 'done' }))).toBe(null);
  });
  it('is null mid-journey', () => {
    expect(savedDomain(saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' }))).toBe(null);
  });
  it('is null without storage or when storage throws', () => {
    expect(savedDomain(null)).toBe(null);
    expect(savedDomain(blocked)).toBe(null);
  });
  it('savedDomain clears a domain that no longer exists', () => {
    const s = saved({ v: 1, domain: 'retail', scene: 0, status: 'done' });
    expect(savedDomain(s)).toBe(null);
    expect(KEY in s.data).toBe(false);
  });
});

describe('gate test mode (?onboarding=always)', () => {
  const done = () => saved({ v: 1, domain: 'tea', scene: 0, status: 'done' });

  it('turns on and restarts onboarding', () => {
    const s = done();
    expect(gate({ search: '?onboarding=always', phone: true, storage: s })).toBe('onboarding');
    expect(TEST_KEY in s.data).toBe(true);
  });
  it('keeps restarting onboarding on every later plain load', () => {
    const s = done();
    gate({ search: '?onboarding=always', phone: true, storage: s });
    persist(s, { screen: 'site', domain: 'tea' });
    expect(gate({ search: '', phone: true, storage: s })).toBe('onboarding');
    expect(KEY in s.data).toBe(false);
  });
  it('?onboarding=normal turns it off', () => {
    const s = done();
    gate({ search: '?onboarding=always', phone: true, storage: s });
    gate({ search: '?onboarding=normal', phone: true, storage: s });
    persist(s, { screen: 'site', domain: null });
    expect(gate({ search: '', phone: true, storage: s })).toBe('site');
    expect(TEST_KEY in s.data).toBe(false);
  });
  it('still never shows onboarding on desktop', () => {
    expect(gate({ search: '?onboarding=always', phone: false, storage: done() })).toBe('site');
  });
});

describe('gateDesktop', () => {
  it('a first-time desktop visitor gets onboarding', () => {
    expect(gateDesktop({ search: '', phone: false, storage: memory() })).toBe('onboarding');
  });
  it('phones never get the desktop onboarding', () => {
    expect(gateDesktop({ search: '', phone: true, storage: memory() })).toBe('site');
  });
  it('a desktop visitor who finished an industry journey gets onboarding again', () => {
    expect(gateDesktop({ search: '', phone: false, storage: saved({ v: 1, domain: 'tea', scene: 0, status: 'done' }) })).toBe('onboarding');
  });
  it('a desktop visitor who picked Other gets the site', () => {
    expect(gateDesktop({ search: '', phone: false, storage: saved({ v: 1, domain: null, scene: 0, status: 'done' }) })).toBe('site');
  });
  it('a visitor who left mid-story gets onboarding again', () => {
    expect(gateDesktop({ search: '', phone: false, storage: saved({ v: 1, domain: 'tea', scene: 0, status: 'in-progress' }) })).toBe('onboarding');
  });
  it('?onboarding=off skips it', () => {
    expect(gateDesktop({ search: '?onboarding=off', phone: false, storage: memory() })).toBe('site');
  });
  it('?onboarding=reset clears progress and starts again', () => {
    const s = saved({ v: 1, domain: 'tea', scene: 0, status: 'done' });
    expect(gateDesktop({ search: '?onboarding=reset', phone: false, storage: s })).toBe('onboarding');
    expect(KEY in s.data).toBe(false);
  });
  it('deep links go straight to the page and save nothing', () => {
    const s = memory();
    expect(gateDesktop({ search: '?request=demo', hash: '#request', phone: false, storage: s })).toBe('site');
    expect(gateDesktop({ search: '', hash: '#industries', phone: false, storage: s })).toBe('site');
    expect(KEY in s.data).toBe(false);
  });
  it('no storage, or storage that throws, means the site', () => {
    expect(gateDesktop({ search: '', phone: false, storage: null })).toBe('site');
    expect(gateDesktop({ search: '', phone: false, storage: blocked })).toBe('site');
  });
  it('the mobile gate still ignores desktops', () => {
    expect(gate({ search: '', phone: false, storage: memory() })).toBe('site');
  });
});

describe('pendingDomain', () => {
  it('returns the industry of a visit left mid-story', () => {
    expect(pendingDomain(saved({ v: 1, domain: 'bank', scene: 0, status: 'in-progress' }))).toBe('bank');
  });
  it('is null when finished, missing or unreadable', () => {
    expect(pendingDomain(saved({ v: 1, domain: 'bank', scene: 0, status: 'done' }))).toBe(null);
    expect(pendingDomain(memory())).toBe(null);
    expect(pendingDomain(null)).toBe(null);
    expect(pendingDomain(blocked)).toBe(null);
  });
});

describe('choseOther', () => {
  it('is true only after picking Other', () => {
    expect(choseOther(saved({ v: 1, domain: null, scene: 0, status: 'done' }))).toBe(true);
    expect(choseOther(saved({ v: 1, domain: 'tea', scene: 0, status: 'done' }))).toBe(false);
    expect(choseOther(saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' }))).toBe(false);
    expect(choseOther(memory())).toBe(false);
  });
  it('is false without storage or when storage throws', () => {
    expect(choseOther(null)).toBe(false);
    expect(choseOther(blocked)).toBe(false);
  });
});

// A window stand-in for motionOK
function win({ reduce = false, saveData = false, effectiveType = '4g', canvas = true } = {}) {
  return {
    matchMedia: q => ({ matches: reduce && q === '(prefers-reduced-motion: reduce)' }),
    navigator: { connection: { saveData, effectiveType } },
    document: { createElement: () => ({ getContext: () => (canvas ? {} : null) }) },
  };
}

describe('motionOK', () => {
  it('is true on a normal device', () => expect(motionOK(win())).toBe(true));
  it('is false with reduced motion', () => expect(motionOK(win({ reduce: true }))).toBe(false));
  it('is false with Save-Data', () => expect(motionOK(win({ saveData: true }))).toBe(false));
  it('is false on 2G', () => expect(motionOK(win({ effectiveType: 'slow-2g' }))).toBe(false));
  it('is false without a canvas', () => expect(motionOK(win({ canvas: false }))).toBe(false));
  it('is true when the browser has no connection info', () => {
    const w = win();
    delete w.navigator.connection;
    expect(motionOK(w)).toBe(true);
  });
});
