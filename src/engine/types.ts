// Every shape that is saved or passed around by the engine. No browser or React types here.

import type { PostStyle } from '../content/life'

export type PathId = 'tech' | 'business' | 'creative'
export type SkillId =
  | 'talk' | 'grit'
  | 'code' | 'data' | 'systems'
  | 'sales' | 'finance' | 'strategy'
  | 'design' | 'writing' | 'video'
export type Trait = 'metrics' | 'teamwork' | 'speed' | 'care'
export type Tone = 'plain' | 'formal' | 'buzzword'
/** A key of INTERESTS. */
export type Interest = string

/** Numeric modifiers. Lessons, friends, and lucky breaks all add into one of these. */
export type ModKey =
  | 'energyMax' | 'sleep' | 'startCash' | 'startMorale'
  | 'gigPay' | 'gigEnergy' | 'gigStudy' | 'food' | 'depositOff'
  | 'study' | 'reply' | 'interview' | 'routineSlots' | 'applyBatch'
  | 'boardSize' | 'patienceDrain' | 'social' | 'warmContacts'
  | 'rejectionMorale' | 'rejectionStudy' | 'lieSafe' | 'xp'
  | 'dayMorale' | 'stressWork' | 'standingDecay' | 'workOutput' | 'salary'
  | 'startPerf' | 'startStanding' | 'politics' | 'weekRest' | 'eveningSlots' | 'rivalPace' | 'promo' | 'teamCare' | 'teamWork' | 'parachute'
  | 'daySlots' | 'nightSlots' | 'deepSafe' | 'secondTake' | 'inbound' | 'sponsor'
export type Difficulty = 'gentle' | 'standard' | 'tough'
export type Mods = Partial<Record<ModKey, number>>
/** Things that multiply a result, as a share on top of 1. See engine/helpers.ts `multi`. */
export type Multis = Partial<Record<'pay' | 'study' | 'charm' | 'rest' | 'work', number>>

export interface Effect {
  cash?: number
  energy?: number
  morale?: number
  patience?: number
  stress?: number
  standing?: number
  perf?: number
  teamMorale?: number
  /** Study points for a skill. 'main' means the first skill of the current career path. */
  study?: [SkillId | 'main', number]
}
export interface Choice {
  label: string
  result: string
  effect: Effect
  /** When set, `effect` happens with this probability and `fail` otherwise. */
  chance?: number
  fail?: { result: string; effect: Effect }
}
export interface GameEvent {
  id: string
  act: 1 | 2
  title: string
  text: string
  choices: Choice[]
  /** Only in New Game+. */
  ai?: true
}

export interface Listing {
  id: number
  company: string
  title: string
  blurb: string
  reqs: { skill: SkillId; level: number }[]
  trait: Trait
  pay: number // per day worked
  expires: number
  referral: boolean
  /** New Game+: the job does not exist. */
  ghost?: boolean
}
export type AppStatus = 'sent' | 'interview' | 'offer' | 'rejected' | 'ghosted' | 'declined' | 'hired'
export interface Application {
  listing: Listing
  status: AppStatus
  match: number
  /** True when a routine sent it. Recruiters can tell. */
  auto: boolean
  /** Number of stretched resume bullets on it, which can be caught in the interview. */
  lies: number
  round: 1 | 2
  /** Day a reply lands, an interview is booked, or an offer expires, depending on status. */
  day: number
  willReply: boolean
  haggled: boolean
  note: string
  /** The interview, found out ahead of time by doing your homework. */
  prep?: MiniGame
  /** Points carried into the final from a strong first round. */
  lift?: number
  /** Written by an AI. */
  drafted?: boolean
}

export interface Contact {
  id: number
  name: string
  company: string
  interest: Interest
  /** 1 knows you, 2 warm enough to refer you, 3 would help you move. */
  warmth: number
  usedDay: number
  look: number
  /** Evenings you have written to them. Enough of those and they are a friend, with a couch. */
  talks: number
}

/** A key of ROUTINES. */
export type AutomationId = string

export interface Apartment {
  id: number
  name: string
  quirk: string
  deposit: number
  rent: number // per week in Act 2
  calm: number // stress recovered every week in Act 2
}

export interface Guest {
  name: string
  company: string
  interest: Interest
  clue: string
  look: number
  topics: Interest[]
  result: null | 'hit' | 'miss'
  /** How it went, in words. */
  reply?: string
  /** Openers a hint has ruled out. */
  out?: Interest[]
  /** It was the wrong opener, and charm carried it. */
  saved?: boolean
  /** The first try went wrong, and composure gave another. */
  again?: boolean
}
export interface Networking {
  title: string
  social: number
  guests: Guest[]
  hints?: number
  retry?: boolean
}

export type GameKind = 'bot' | 'room' | 'star' | 'skill' | 'group'
export type Style = 'concise' | 'story' | 'evidence' | 'buzz'
/** `blind` hides what kind of answer each one is. */
export interface RoomRound { blind?: true; mood: string; tell: string; question: string; replies: { style: Style; text: string }[] }
export interface StarRound { prompt: string; cards: { part: string; text: string }[] }
export interface QuizRound { prompt: string; code?: string; options: string[]; answer: number; why: string }
export interface GroupRound { speaker: string; look: number; line: string; replies: { text: string; value: number }[]; why: string }
/** An interview with a bot. It likes one style until it updates itself. `mood` is the key into MOODS. */
export interface BotRound { blind?: true; mood: string; tell: string; version: string; updated: boolean; question: string; replies: { style: Style; text: string }[] }
export type MiniGame =
  | { kind: 'bot'; rounds: BotRound[] }
  | { kind: 'group'; rounds: GroupRound[] }
  | { kind: 'room'; rounds: RoomRound[] }
  | { kind: 'star'; rounds: StarRound[] }
  | { kind: 'skill'; rounds: QuizRound[] }

export interface InterviewState {
  /** Listing id for a job interview, or why else you are in the chair. */
  target: { type: 'job'; listing: number } | { type: 'promotion' } | { type: 'hop'; company: string }
  company: string
  title: string
  interviewer: string
  game: MiniGame
  /** Wrong answers you can rule out, from People skill. */
  hints?: number
  /** The rounds where charm turns a wrong answer into a right one. Decided before you sit down. */
  saves?: boolean[]
  /** Composure gives one wrong answer another try. */
  retry?: boolean
}

export type ChallengeGoal = 'apply' | 'study' | 'chat' | 'gig' | 'interviewWin'
export interface Challenge {
  recruiter: string
  text: string
  goal: ChallengeGoal
  target: number
  progress: number
  due: number
  cash: number
  tickets: number
  state: 'offered' | 'active'
}

export interface ProjectCard {
  name: string
  skill: SkillId
  size: number
  done: number
  due: number
  perf: number
}
export interface Member { name: string; look: number; skill: SkillId }
export interface Rival {
  name: string
  look: number
  style: string
  /** Their progress to the promotion you both want. */
  perf: number
  ally: boolean
  asked: boolean
  warned?: boolean
  /** New Game+: an AI, which is managed and not befriended. */
  bot?: boolean
}
export type NegotiationMove = 'quiet' | 'evidence' | 'ask10' | 'ask20' | 'ask30' | 'done'
export interface Negotiation {
  listing: number
  base: number
  offer: number
  /** The most they will pay. Hidden until you show evidence. */
  ceiling: number
  patience: number
  mood: string
  used: NegotiationMove[]
  over: boolean
  back: 'day' | 'night'
  log: { who: 'you' | 'them'; text: string }[]
}
export interface Career {
  company: string
  level: number // 0 entry .. 4 executive
  week: number
  weekInLevel: number
  pay: number // per week
  rent: number
  calm: number
  home: number // 1 studio, 2 one-bedroom, 3 loft
  perf: number
  standing: number
  stress: number
  members: Member[]
  rival: Rival | null
  lostTo: number
  goal: { id: string; due: number; done: number } | null
  goalChoices: string[]
  goalsMet: number
  reviewDue: boolean
  /** Week of the next round of layoffs. Announced LAYOFF_NOTICE weeks ahead. */
  cuts: number
  teamMorale: number
  delegating: boolean
  project: ProjectCard | null
  options: ProjectCard[]
  hopOffer: string | null
}

export interface Match { name: string; look: number; kind: string }

export type Phase = 'drill' | 'break' | 'event' | 'morning' | 'day' | 'night' | 'interview' | 'networking' | 'negotiate' | 'story' | 'review' | 'movein' | 'stage' | 'ended'
export type EndReason = 'time' | 'patience' | 'burnout' | 'laidoff' | 'executive' | 'quit'

export interface Job { listing: Listing; startDay: number; owed: number }
export interface RunState {
  v: number
  id: string
  rng: number
  runNo: number
  heat: number
  /** New Game+: a run in the AI job market. */
  ai: boolean
  /** New Game+: an AI writes your applications. */
  drafting: boolean
  path: PathId
  friend: string
  mods: Mods // from lessons and friend, fixed for the run
  breaks: string[]
  breakChoices: string[]
  act: 1 | 2
  phase: Phase
  day: number
  slots: number
  nextId: number
  cash: number
  energy: number
  morale: number
  patience: number
  skills: Record<SkillId, number>
  study: Partial<Record<SkillId, number>>
  bullets: { id: string; stretch: boolean }[]
  tone: Tone
  listings: Listing[]
  apps: Application[]
  applyCredit: number
  contacts: Contact[]
  rep: Record<string, number>
  routines: { owned: AutomationId[]; active: AutomationId[] }
  /** Days or weeks each routine has been running. */
  routineDays: Record<string, number>
  /** How often other things were done by hand, for unlocking routines. */
  done: Record<string, number>
  /** The room theme whose bonus counts. Changes overnight. */
  room: string | null
  counts: { browse: number; apply: number; gig: number; study: number; chat: number; interviewWin: number; rejected: number }
  apartments: Apartment[]
  job: Job | null
  /** More jobs next to the first one. Each takes a slot. */
  sideJobs: Job[]
  networking: Networking | null
  networkingDay: number
  interview: InterviewState | null
  event: string | null
  seenEvents: string[]
  challenge: Challenge | null
  challengesDone: number
  career: Career | null
  /** What happened overnight, shown in the morning report. */
  report: string[]
  /** Result of the last action, shown as a toast. `n` changes each time. */
  toast: { n: number; text: string; tone: 'good' | 'bad' | 'plain' } | null
  /** Recent messages, newest last, so a missed one can be read again. */
  difficulty: Difficulty
  twist: string | null
  /** The date, when this run is a daily couch. */
  daily: string | null
  /** The day each milestone first happened. */
  when: Record<string, number>
  /** Job interviews taken so far this run. */
  practice: number
  /** Odd jobs on offer today, and the ones already done. */
  shifts: string[]
  /** A practice question during a deep study session. */
  drill: { skill: SkillId; round: QuizRound } | null
  /** Interview questions already asked this run, so they don't repeat until they run out. */
  asked: string[]
  /** How many lines in the report are routine news. A morning with nothing else starts by itself. */
  quiet: number
  log: { at: number; text: string }[]
  milestones: string[]
  end: { reason: EndReason; xp: number } | null
  /** Full days in a row, and whether today still counts as one. */
  streak: number
  fullDay: boolean
  /** Who you moved in with for the second month, when it isn't the friend you started with. */
  host: { name: string; look: number; interest: Interest } | null
  /** Things bought in the store. */
  gear: string[]
  /** Sessions of each hobby. */
  hobbies: Record<string, number>
  online: { followers: number; posted: number }
  /** People to ask out, and the one you did. `last` is when you last spent an evening together. */
  matches: Match[]
  partner: (Match & { bond: number; last: number }) | null
  /** Parts of the friend's story seen before this run, and during it. */
  story: { base: number; seen: number }
  negotiation: Negotiation | null
  /** Events from recent runs, shown less often. */
  avoid: string[]
}

export type Action =
  | { type: 'pickBreak'; id: string }
  | { type: 'choose'; index: number }
  | { type: 'startDay' }
  | { type: 'goHome' }
  | { type: 'sleep'; room?: string }
  | { type: 'browse' }
  | { type: 'apply'; listing: number }
  | { type: 'gig'; shift?: string }
  | { type: 'applyBest' }
  | { type: 'toggleDrafting' }
  | { type: 'prep'; listing: number }
  | { type: 'finishDrill'; right: boolean }
  | { type: 'viewApartments' }
  | { type: 'signLease'; apartment: number }
  /** `job` is the listing to build a career on. The others carry on as side jobs. */
  | { type: 'hint'; guest: number }
  | { type: 'enterAct2'; job?: number }
  | { type: 'quitJob'; listing: number }
  | { type: 'startInterview'; listing: number }
  | { type: 'finishInterview'; score: number }
  /** `quit` is a job to leave for this one. Without it, you keep them all. */
  | { type: 'acceptOffer'; listing: number; quit?: number }
  | { type: 'declineOffer'; listing: number }
  | { type: 'haggle'; listing: number }
  | { type: 'negotiate'; move: NegotiationMove }
  | { type: 'finishStory'; choice: number }
  | { type: 'rival'; move: 'befriend' | 'compete' }
  | { type: 'chooseGoal'; index: number }
  | { type: 'network' }
  | { type: 'chat'; guest: number; topic: Interest }
  | { type: 'leaveNetworking' }
  | { type: 'study'; skill: SkillId; deep?: boolean }
  | { type: 'saveResume'; bullets: RunState['bullets']; tone: Tone }
  | { type: 'message'; contact: number }
  | { type: 'chores' }
  | { type: 'rest' }
  | { type: 'installRoutine'; id: AutomationId }
  | { type: 'toggleRoutine'; id: AutomationId }
  | { type: 'answerChallenge'; accept: boolean }
  | { type: 'pickProject'; index: number }
  | { type: 'work' }
  | { type: 'politics' }
  | { type: 'mentor' }
  | { type: 'toggleDelegate' }
  | { type: 'promotion' }
  | { type: 'takeHop' }
  | { type: 'recruiterCall' }
  | { type: 'upgradeHome' }
  | { type: 'moveCouch'; contact: number | null }
  | { type: 'buyGear'; id: string }
  | { type: 'hobby'; id: string }
  | { type: 'post'; style: PostStyle }
  | { type: 'findDates' }
  | { type: 'askOut'; match: number }
  | { type: 'date'; idea: number }
  | { type: 'breakUp' }
  | { type: 'endRun' }

export interface Meta {
  v: number
  runs: number
  wins: number
  xp: number
  totalXp: number
  lessons: Record<string, number>
  bestSkills: Partial<Record<SkillId, number>>
  friendsSeen: string[]
  recordedRuns: string[]
  bestDay: number
  bestLevel: number
  firstMoveInRun: number | null
  /** Story parts finished with each friend. */
  stories: Record<string, number>
  achievements: string[]
  history: RunRecord[]
  recentEvents: string[]
  /** Best result for each daily couch, by date. */
  daily: Record<string, DailyResult>
}
export interface DailyResult { score: number; reason: EndReason; level: number; when: Record<string, number> }
export interface RunRecord {
  daily?: string
  twist?: string
  /** A New Game+ run. */
  ai?: boolean
  run: number
  path: PathId
  friend: string
  reason: EndReason
  day: number
  level: number
  week: number
  xp: number
}
