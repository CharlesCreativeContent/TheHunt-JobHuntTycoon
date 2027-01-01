import { expect, test } from 'vitest'
import { chordAt, type Track } from '../src/platform/audio'

test('every song plays its first section twice, then a different second section', () => {
  for (const t of ['day', 'night', 'office', 'interview', 'party'] as Track[]) {
    const round = (n: number) => Array.from({ length: 4 }, (_, bar) => chordAt(t, (n * 4 + bar) * 8).chord)
    expect(round(1)).toEqual(round(0))
    expect(round(2)).not.toEqual(round(0))
    expect(round(3)).toEqual(round(0))
    for (const chord of round(2)) for (const note of chord) expect(note).toBeGreaterThan(35)
  }
})
