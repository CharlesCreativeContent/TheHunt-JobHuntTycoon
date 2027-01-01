/** Seeded randomness. The seed lives in the state, so a run replays exactly from the same actions. */
export interface HasRng { rng: number }

export function rand(s: HasRng): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0
  let t = s.rng
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
/** Whole number from min to max, inclusive. */
export const int = (s: HasRng, min: number, max: number) => min + Math.floor(rand(s) * (max - min + 1))
export const roll = (s: HasRng, p: number) => rand(s) < p
export const pick = <T,>(s: HasRng, list: readonly T[]): T => list[Math.floor(rand(s) * list.length)]
export function shuffle<T>(s: HasRng, list: readonly T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand(s) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const sample = <T,>(s: HasRng, list: readonly T[], n: number) => shuffle(s, list).slice(0, n)
