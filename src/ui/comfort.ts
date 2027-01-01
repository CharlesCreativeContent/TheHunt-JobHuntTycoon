/** Comfort settings that reach every screen through the root element. */
export interface Comfort { text: 1 | 2 | 3; contrast: boolean; calm: boolean; fast: boolean }
let now: Comfort = { text: 1, contrast: false, calm: false, fast: false }

export function applyComfort(c: Comfort) {
  now = c
  const d = document.documentElement.dataset
  d.text = String(c.text)
  d.contrast = c.contrast || matchMedia('(prefers-contrast: more)').matches ? 'high' : 'normal'
  d.motion = calm() ? 'less' : 'full'
  d.speed = c.fast ? 'fast' : 'normal'
}
/** True when movement should be kept to a minimum, by this setting or the device's. */
export const calm = () => now.calm || matchMedia('(prefers-reduced-motion: reduce)').matches
/** How long an animation should last at the chosen speed. */
export const pace = (ms: number) => (now.fast ? ms * 0.4 : ms)
