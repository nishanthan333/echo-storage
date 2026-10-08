// Who gets the 3D river, and how much of it. Shares the onboarding's rules for motion and phones.
import { motionOK } from '../../onboarding/PixelSwarm.js';
import { isPhone } from '../../onboarding/state.js';

// Six still cards instead of 3D for reduced motion, Save-Data, 2G or no canvas
export const prefersStatic = win => !motionOK(win);

// Phones and low-core machines get a lighter scene
export const qualityFor = win => (isPhone(win) || win.navigator?.hardwareConcurrency <= 4 ? 'lite' : 'full');

export const QUALITY = {
  full: { records: 48, stars: 900, trees: 70, fireflies: 120, pixelRatio: 2 },
  lite: { records: 24, stars: 450, trees: 35, fireflies: 0, pixelRatio: 1.5 },
};
