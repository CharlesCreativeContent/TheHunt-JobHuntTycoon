/**
 * All sound is made here, with Web Audio and no files. Music is written as short chord loops with a melody picked
 * from the chord as it plays, so it never repeats exactly. Browsers only allow sound after a tap: call `unlock` from one.
 */
export type Track = 'day' | 'night' | 'office' | 'interview' | 'party'
export type Sound = 'tap' | 'cash' | 'spend' | 'good' | 'bad' | 'level' | 'offer' | 'promotion' | 'home' | 'ticket' | 'page' | 'study' | 'sleep' | 'morning' | 'work' | 'tick'

interface Song { bpm: number; chords: number[][]; /** The second section. It plays every third time around. */ bridge: number[][]; lead: number; drums: boolean; tone: OscillatorType; pad: number; swing: number }
// Notes are MIDI numbers.
const SONGS: Record<Track, Song> = {
  day: { bpm: 82, chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], bridge: [[50, 53, 57, 60], [55, 59, 62, 65], [52, 55, 59, 62], [57, 60, 64, 67]], lead: 0.42, drums: true, tone: 'triangle', pad: 0.05, swing: 0.16 },
  night: { bpm: 60, chords: [[45, 52, 55, 60], [41, 48, 52, 57], [48, 52, 55, 59], [43, 50, 53, 57]], bridge: [[41, 48, 52, 57], [43, 50, 55, 59], [40, 47, 52, 55], [45, 52, 55, 59]], lead: 0.26, drums: false, tone: 'sine', pad: 0.09, swing: 0 },
  // The office gets elevator music: a cheerful bossa that does not care how you feel.
  office: { bpm: 112, chords: [[48, 52, 57, 59], [45, 49, 55, 58], [50, 53, 57, 60], [43, 47, 53, 57]], bridge: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [43, 47, 53, 59]], lead: 0.5, drums: true, tone: 'square', pad: 0.025, swing: 0 },
  interview: { bpm: 96, chords: [[45, 48, 52, 55], [45, 48, 53, 57], [44, 47, 52, 56], [45, 48, 52, 59]], bridge: [[41, 45, 48, 52], [43, 47, 50, 53], [41, 45, 48, 52], [44, 47, 50, 56]], lead: 0.18, drums: true, tone: 'triangle', pad: 0.06, swing: 0 },
  party: { bpm: 104, chords: [[46, 50, 53, 57], [43, 46, 50, 53], [48, 51, 55, 58], [41, 45, 51, 55]], bridge: [[51, 55, 58, 62], [50, 53, 57, 60], [48, 51, 55, 58], [53, 57, 60, 63]], lead: 0.45, drums: true, tone: 'triangle', pad: 0.04, swing: 0.2 },
}
/** The chord at a step, eight steps to a bar: the first section twice, then the bridge. */
export function chordAt(t: Track, at: number): { chord: number[]; bridge: boolean } {
  const { chords, bridge } = SONGS[t]
  const bar = Math.floor(at / 8)
  const second = Math.floor(bar / chords.length) % 3 === 2
  return { chord: (second ? bridge : chords)[bar % chords.length], bridge: second }
}
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12)
let ctx: AudioContext | null = null
let music: GainNode, effects: GainNode, room: GainNode, noise: AudioBuffer
let track: Track | null = null
let step = 0
let next = 0
let timer: ReturnType<typeof setInterval> | undefined
const volume = { music: 0.6, effects: 0.8 }
/** `soft` is for dialogue. `rush` goes from 0 to 1 as time runs out. */
const feel = { soft: false, rush: 0 }

/** Everything is mixed up to the level of other games, because phone speakers are small. */
const LOUD = { music: 3.8, effects: 2.4 }
/** The last look at the clock, to notice sound that claims to run but stands still. */
const seen = { at: 0, clock: -1, tries: 0 }
/** A sound asked for while the browser was still waking up. */
let waiting: Sound | null = null

/** With music on, an iPhone plays it even on silent, like other games. With music off, it leaves your own music alone. */
function claim() {
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession
  try { if (session) session.type = volume.music > 0 ? 'playback' : 'ambient' } catch { /* The phone decides. */ }
}
function wake() {
  const c = ctx
  if (!c || document.hidden) return
  void c.resume().then(() => { const s = waiting; waiting = null; if (s && c === ctx) play(s) }).catch(() => {})
}
/** Call this from every tap and key press. Phones start sound paused, and pause it again after a call or an alarm. */
export function unlock() {
  const now = Date.now()
  if (ctx && ctx.state !== 'closed') {
    const frozen = ctx.state !== 'running' || ctx.currentTime === seen.clock
    if (now - seen.at < 1000) { if (ctx.state !== 'running') wake(); return }
    Object.assign(seen, { at: now, clock: ctx.currentTime, tries: frozen ? seen.tries + 1 : 0 })
    if (!frozen) return
    if (seen.tries < 3) return wake()
    // It won't wake up. Start over with a new one.
    void ctx.close().catch(() => {})
    ctx = null
  }
  Object.assign(seen, { at: now, clock: -1, tries: 0 })
  claim()
  start()
  wake()
}
/** What the sound is doing, for the test in Settings. */
export const soundState = () => (!ctx ? 'none' : ctx.state === 'running' ? 'on' : 'blocked')
function start() {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return
  try { ctx = new Ctx() } catch { return }
  const out = ctx.createDynamicsCompressor()
  out.threshold.value = -16
  out.connect(ctx.destination)
  music = ctx.createGain(); effects = ctx.createGain(); room = ctx.createGain()
  music.gain.value = level(); effects.gain.value = volume.effects * 0.6 * LOUD.effects; room.gain.value = 0.22
  music.connect(out); effects.connect(out)
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const verb = ctx.createConvolver()
  const tail = ctx.createBuffer(2, ctx.sampleRate * 1.6, ctx.sampleRate)
  for (let c = 0; c < 2; c++) { const t = tail.getChannelData(c); for (let i = 0; i < t.length; i++) t[i] = (Math.random() * 2 - 1) * (1 - i / t.length) ** 3 }
  verb.buffer = tail
  music.connect(room); effects.connect(room); room.connect(verb); verb.connect(out)
  next = ctx.currentTime + 0.1
  timer ??= setInterval(schedule, 60)
}
const level = () => volume.music * (feel.soft ? 0.27 : 0.5) * LOUD.music
export function setFeel(soft: boolean, rush: number) {
  feel.soft = soft; feel.rush = rush
  if (ctx) music.gain.setTargetAtTime(level(), ctx.currentTime, 0.4)
}
export function setVolume(m: number, e: number) {
  volume.music = m; volume.effects = e
  if (!ctx) return
  claim()
  music.gain.setTargetAtTime(level(), ctx.currentTime, 0.1)
  effects.gain.setTargetAtTime(e * 0.6 * LOUD.effects, ctx.currentTime, 0.05)
}
export function setTrack(t: Track | null) {
  if (t === track) return
  track = t
  step = 0
  if (ctx) next = Math.max(next, ctx.currentTime + 0.35)
}
/** Goes quiet when the app is hidden, and picks up again when it is back. */
export const setHidden = (hidden: boolean) => { if (hidden) { waiting = null; void ctx?.suspend().catch(() => {}) } else wake() }

function note(to: AudioNode, at: number, n: number, len: number, vol: number, type: OscillatorType = 'triangle', attack = 0.008, cut = 3200) {
  const c = ctx!
  const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter()
  o.type = type; o.frequency.value = hz(n); f.type = 'lowpass'; f.frequency.value = cut
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len)
  o.connect(f); f.connect(g); g.connect(to)
  o.start(at); o.stop(at + len + 0.02)
  o.onended = () => g.disconnect()
}
function hiss(to: AudioNode, at: number, len: number, vol: number, freq: number, type: BiquadFilterType = 'highpass') {
  const c = ctx!
  const b = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter()
  b.buffer = noise; f.type = type; f.frequency.value = freq
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len)
  b.connect(f); f.connect(g); g.connect(to); b.start(at, Math.random() * 0.5, len + 0.02)
  b.onended = () => g.disconnect()
}
function thump(to: AudioNode, at: number, vol: number, from = 120, down = 45) {
  const c = ctx!
  const o = c.createOscillator(), g = c.createGain()
  o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(down, at + 0.12)
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.22)
  o.connect(g); g.connect(to); o.start(at); o.stop(at + 0.25)
  o.onended = () => g.disconnect()
}
function schedule() {
  if (!ctx || ctx.state !== 'running') return
  if (!track || volume.music === 0) { next = ctx.currentTime + 0.1; return }
  if (next < ctx.currentTime) next = ctx.currentTime + 0.05
  while (next < ctx.currentTime + 0.25) {
    const s = SONGS[track]
    const eighth = 30 / (s.bpm * (1 + feel.rush * 0.14))
    const beat = step % 8
    const { chord, bridge } = chordAt(track, step)
    const at = next + (step % 2 ? eighth * s.swing : 0)
    if (beat === 0) {
      for (const n of chord) note(music, at, n + 12, eighth * 8.4, s.pad, 'sine', 0.5, 1400)
      note(music, at, chord[0] - 12, eighth * 3.5, 0.22, 'sine', 0.01, 500)
    }
    if (beat === (track === 'office' ? 3 : 5)) note(music, at, chord[track === 'office' ? 2 : 0] - 12, eighth * 2.5, 0.16, 'sine', 0.01, 500)
    if (track === 'office' ? [0, 3, 6].includes(beat) : [1, 4].includes(beat) && track !== 'night' && track !== 'interview') for (const n of chord.slice(1)) note(music, at, n + 12, eighth * 1.2, 0.04, 'triangle', 0.005, 1800)
    if (track === 'interview') note(music, at, chord[0] + (beat % 4 === 3 ? 7 : 0), eighth * 0.6, 0.05, 'triangle', 0.005, 900)
    // The melody rests for every fourth bar, so it can breathe.
    if (Math.floor(step / 8) % 4 !== 3 && Math.random() < s.lead * (beat % 2 ? 0.7 : 1) * (feel.soft ? 0.4 : bridge ? 1.3 : 1)) note(music, at, chord[Math.floor(Math.random() * chord.length)] + 24, eighth * 2.4, s.tone === 'square' ? 0.018 : 0.05, s.tone, 0.01, 2200)
    // Running out of days: a pulse under everything that gets harder to ignore.
    if (feel.rush > 0 && !feel.soft) { note(music, at, chord[0], eighth * 0.5, 0.07 * feel.rush, 'triangle', 0.004, 700); if (beat === 0 || beat === 3) thump(music, at, 0.22 * feel.rush, 70, 38) }
    if (s.drums && !feel.soft) {
      if (beat === 0 || (track !== 'office' && beat === 5)) thump(music, at, 0.3)
      if (beat === 4 && track !== 'interview') hiss(music, at, 0.12, 0.07, 1800, 'bandpass')
      if (track === 'interview' ? beat % 2 === 0 : true) hiss(music, at, 0.035, beat % 2 ? 0.014 : 0.024, 7000)
    }
    step++
    next += eighth
  }
}
const run = (at: number, notes: number[], gap: number, len: number, vol: number, type: OscillatorType = 'triangle') => notes.forEach((n, i) => note(effects, at + i * gap, n, len, vol, type, 0.005, 5000))

export function play(sound: Sound) {
  if (!ctx || volume.effects === 0) return
  if (ctx.state !== 'running') { waiting = sound; return }
  const t = ctx.currentTime + 0.005
  switch (sound) {
    case 'tap': note(effects, t, 76, 0.06, 0.1, 'sine'); hiss(effects, t, 0.02, 0.05, 3000); break
    case 'tick': note(effects, t, 88, 0.04, 0.06, 'square'); break
    case 'page': hiss(effects, t, 0.14, 0.1, 2400, 'bandpass'); break
    case 'cash': hiss(effects, t, 0.05, 0.14, 5000); run(t + 0.03, [88, 93], 0.07, 0.35, 0.14, 'square'); break
    case 'spend': run(t, [76, 69], 0.08, 0.2, 0.12); break
    case 'study': hiss(effects, t, 0.16, 0.08, 2600, 'bandpass'); run(t + 0.08, [72, 76], 0.09, 0.3, 0.1); break
    case 'work': for (let i = 0; i < 6; i++) hiss(effects, t + i * 0.07 + Math.random() * 0.02, 0.025, 0.1, 2000 + Math.random() * 1500, 'bandpass'); break
    case 'good': run(t, [67, 72, 76], 0.07, 0.35, 0.14); break
    case 'level': run(t, [64, 67, 72, 76, 79], 0.07, 0.45, 0.14); break
    case 'ticket': run(t, [83, 88, 91, 95], 0.06, 0.5, 0.1, 'sine'); break
    case 'bad': run(t, [62, 58, 55], 0.13, 0.4, 0.15); break
    case 'sleep': run(t, [72, 67, 64, 60], 0.2, 0.9, 0.1, 'sine'); break
    case 'morning': for (const [d, n] of [[0, 96], [0.09, 99], [0.3, 96], [0.38, 101], [0.46, 99]]) note(effects, t + d, n, 0.08, 0.06, 'sine'); run(t + 0.5, [60, 64, 67], 0.1, 0.6, 0.1); break
    case 'offer': run(t, [60, 64, 67, 72, 76, 79, 84], 0.09, 0.8, 0.14); for (const n of [60, 67, 72, 76]) note(effects, t + 0.7, n, 1.8, 0.09); break
    case 'home': run(t, [55, 60, 64, 67], 0.16, 1, 0.13); for (const n of [48, 60, 64, 67, 72]) note(effects, t + 0.75, n, 2.4, 0.08, 'sine', 0.05); break
    case 'promotion': for (const [d, n] of [[0, 67], [0.14, 67], [0.28, 67], [0.42, 72], [0.72, 70], [0.9, 74]]) { note(effects, t + d, n, 0.34, 0.09, 'sawtooth', 0.01, 2000); note(effects, t + d, n - 5, 0.34, 0.06, 'sawtooth', 0.01, 1600) } for (const n of [60, 64, 67, 72, 76]) note(effects, t + 1.15, n, 1.8, 0.07, 'sawtooth', 0.02, 2200); thump(effects, t + 1.15, 0.5); break
  }
}
