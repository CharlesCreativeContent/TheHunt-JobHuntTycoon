import { COMPANIES, FRIEND_STORIES, FRIENDS, INTERESTS, NAMES, PATHS, SHIFTS, STORY_PARTS } from '../content'
import { offerBreaks } from './act2'
import { AI_MODS } from './ai'
import { DIFFICULTY } from './difficulty'
import { clamp, DAY_SLOTS, lessonMods, maxEnergy, milestone, mod, SAVE_VERSION, sumMods, WORK_SLOTS } from './helpers'
import { makeListing } from './hiring'
import { newMeta } from './meta'
import { TWIST } from './twists'
import { int, pick, sample } from './rng'
import type { AutomationId, Difficulty, Interest, Meta, PathId, RunState, SkillId } from './types'

export interface RunOptions { difficulty?: Difficulty; twist?: string | null; daily?: string; /** New Game+. Needs a win. */ ai?: boolean }
export function newRun(own: Meta, path: PathId, friend: string, seed: number, opts: RunOptions = {}): RunState {
  // A daily run must be the same for everyone, so nothing the player has earned comes along.
  const meta = opts.daily ? { ...newMeta(), runs: own.runs } : own
  const twist = opts.twist ? TWIST[opts.twist] : undefined
  const ai = !!opts.ai && !opts.daily && meta.wins > 0
  const difficulty = opts.difficulty ?? 'standard'
  const skills = Object.fromEntries(
    ['talk', 'grit', 'code', 'data', 'systems', 'sales', 'finance', 'strategy', 'design', 'writing', 'video'].map((k) => [k, 0]),
  ) as Record<SkillId, number>
  const main = PATHS[path].skills[0]
  skills[main] = 1
  skills.talk = 1
  const memory = meta.lessons.muscle ?? 0
  for (const k in skills) {
    const id = k as SkillId
    skills[id] += Math.min(memory, Math.max(0, (meta.bestSkills[id] ?? 0) - skills[id]))
  }
  const s: RunState = {
    v: SAVE_VERSION, id: `r${meta.runs + 1}-${(seed >>> 0).toString(36)}`, rng: seed | 0, runNo: meta.runs + 1, heat: meta.wins, ai, drafting: false,
    path, friend, mods: sumMods([lessonMods(meta), DIFFICULTY[difficulty].mods, ai ? AI_MODS : {}, twist?.mods ?? {}, ...FRIENDS.filter((f) => (meta.stories[f.id] ?? 0) >= STORY_PARTS).map((f) => FRIEND_STORIES[f.id].perk.mods)]), breaks: [], breakChoices: [],
    act: 1, phase: 'morning', day: 1, slots: 0, nextId: 1,
    cash: 140, energy: 100, morale: 60, patience: 70,
    skills, study: {}, bullets: [{ id: `${main}-${path === 'creative' ? 'care' : path === 'business' ? 'metrics' : 'speed'}`, stretch: false }, { id: 'talk-teamwork', stretch: false }], tone: 'plain',
    listings: [], apps: [], applyCredit: 0, contacts: [], rep: {},
    routines: { owned: [], active: [] },
    counts: { browse: 0, apply: 0, gig: 0, study: 0, chat: 0, interviewWin: 0, rejected: 0 },
    apartments: [], job: null, networking: null, networkingDay: 0, interview: null, event: null, seenEvents: [],
    challenge: null, challengesDone: 0, career: null,
    report: [], toast: null, log: [], shifts: [], drill: null, asked: [], quiet: 0, practice: 0, difficulty, twist: twist?.id ?? null, daily: opts.daily ?? null, when: {}, milestones: [], end: null,
    streak: 0, fullDay: false, story: { base: meta.stories[friend] ?? 0, seen: 0 }, negotiation: null, avoid: meta.recentEvents,
  }
  s.cash += mod(s, 'startCash')
  s.morale = clamp(s.morale + mod(s, 'startMorale'))
  s.energy = maxEnergy(s)
  s.networkingDay = int(s, 2, 4)
  for (let i = 0; i < 2; i++) s.listings.push(makeListing(s))
  for (let i = 0; i < (meta.lessons.oldfriend ?? 0) + (twist?.contacts ?? 0); i++) addContact(s, 2)
  s.shifts = makeShifts(s)
  s.report = ['Day one on the couch. Thirty days to find a job and a place of your own.']
  offerBreaks(s, 'morning')
  return s
}

/** The odd jobs for the day: three, or two once robots take a share. */
export const makeShifts = (s: RunState) => sample(s, SHIFTS, s.ai ? 2 : 3).map((x) => x.id)

export function addContact(s: RunState, warmth: number, from?: { name: string; company: string; interest: Interest; look: number }) {
  const used = new Set(s.contacts.map((c) => c.name))
  const who = from ?? {
    name: pick(s, NAMES.filter((n) => !used.has(n))), company: pick(s, COMPANIES).id,
    interest: pick(s, Object.keys(INTERESTS) as Interest[]), look: int(s, 0, 999),
  }
  s.contacts.push({ id: s.nextId++, warmth: Math.min(3, warmth), usedDay: -9, ...who })
  milestone(s, 'firstContact')
}

/** Slots a given day offers, after the job takes its share. */
export const daySlots = (s: RunState) => DAY_SLOTS - (s.job && s.day >= s.job.startDay ? WORK_SLOTS : 0)

export function routineUnlocked(s: RunState, id: AutomationId): boolean {
  switch (id) {
    case 'alerts': return s.counts.browse >= 2
    case 'templates': return s.counts.apply >= 4
    case 'sidegig': return s.counts.gig >= 4
    case 'autoapply': return s.counts.apply >= 9 && s.routines.owned.includes('templates')
    case 'referrals': return s.contacts.filter((c) => c.warmth >= 2).length >= 2
  }
}
