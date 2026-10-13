// The desktop story is one scroll timeline, p from 0 to 5 (one unit per scene)
const clamp = p => Math.min(5, Math.max(0, p));

export const sceneAt = p => Math.min(4, Math.floor(clamp(p)));

