// The original photos behind the desktop story. The images/onboarding crops are portrait, for phones; the stage
// is landscape, so it uses the originals. Per industry: the main photo (scenes 1–2), then the backdrops of scenes
// 3, 4 and 5, matching scenePhotos in journeys.js. CC0 sources are listed in journeys.js.
const originals = import.meta.glob('../../../images/*.jpg', { eager: true, import: 'default' });
const jpg = name => originals[`../../../images/${name}.jpg`];

export const WIDE_PHOTOS = {
  apparel: ['textile-factory', 'fabric-sampler', 'team-prototype', 'industrial'].map(jpg),
  tea: ['tea-plantation', 'tea-factory', 'tea-misty-hills', 'ceylon-tea-tin'].map(jpg),
  bank: ['colombo-clock-tower', 'colombo-skyline', 'team-contract', 'archive-drawers'].map(jpg),
  hotel: ['galle-fort', 'galle-ramparts', 'team-magazines', 'galle-lighthouse'].map(jpg),
  arch: ['architectural-drawing', 'team-blueprint', 'construction-site', 'colombo-skyline'].map(jpg),
  public: ['palm-leaf-manuscripts', 'peradeniya', 'old-books-wide', 'conservator-gloves'].map(jpg),
};

// The photo behind scene n (0–4)
export const widePhoto = (id, n) => WIDE_PHOTOS[id][n < 2 ? 0 : n - 1];
