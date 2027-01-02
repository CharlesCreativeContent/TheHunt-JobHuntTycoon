import { BOND, HOBBY_LEVELS } from './life'
import type { Meta, RunState } from '../engine/types'

export interface Achievement { id: string; name: string; text: string; tickets: number; test: (run: RunState | null, meta: Meta) => boolean }
const has = (m: string) => (r: RunState | null) => !!r?.milestones.includes(m)
const ended = (reason: string) => (r: RunState | null, m: Meta) => r?.end?.reason === reason || m.history.some((h) => h.reason === reason)

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'offer', name: 'They want me', text: 'Get a job offer', tickets: 2, test: has('firstOffer') },
  { id: 'door', name: 'My own front door', text: 'Move into a place of your own', tickets: 4, test: has('movedIn') },
  { id: 'streak', name: 'Full days', text: 'Use every slot six days in a row', tickets: 3, test: (r) => (r?.streak ?? 0) >= 6 },
  { id: 'rejected', name: 'Character building', text: 'Collect 10 rejections in one run', tickets: 2, test: (r) => (r?.counts.rejected ?? 0) >= 10 },
  { id: 'ghost', name: 'Haunted', text: 'Be ignored by 5 companies in one run', tickets: 2, test: (r) => (r?.apps.filter((a) => a.status === 'ghosted').length ?? 0) >= 5 },
  { id: 'honest', name: 'Nothing but the truth', text: 'Take a job with no stretched claims', tickets: 3, test: (r) => !!r?.apps.some((a) => a.status === 'hired' && !a.lies) },
  { id: 'people', name: 'People person', text: 'Know 6 people in one run', tickets: 3, test: (r) => (r?.contacts.length ?? 0) >= 6 },
  { id: 'host', name: 'A friend of a friend', text: 'Move in with somebody you met this run', tickets: 4, test: (r) => !!r?.host },
  { id: 'hobby', name: 'Has a thing', text: 'Take a hobby to level 5', tickets: 4, test: (r) => !!r && Object.values(r.hobbies).some((n) => n >= HOBBY_LEVELS[4]) },
  { id: 'famous', name: 'Thrilled to announce', text: 'Reach 5,000 followers in one run', tickets: 4, test: (r) => (r?.online.followers ?? 0) >= 5000 },
  { id: 'love', name: 'In it for good', text: 'Reach the last stage with a partner', tickets: 4, test: (r) => (r?.partner?.bond ?? 0) >= BOND[2].at },
  { id: 'gear', name: 'Retail therapy', text: 'Own 6 things from the store at once', tickets: 3, test: (r) => (r?.gear.length ?? 0) >= 6 },
  { id: 'machine', name: 'Well-oiled', text: 'Run 3 routines at once', tickets: 3, test: (r) => (r?.routines.active.length ?? 0) >= 3 },
  { id: 'gigs', name: 'Will carry boxes', text: 'Work 20 gigs in one run', tickets: 2, test: (r) => (r?.counts.gig ?? 0) >= 20 },
  { id: 'skill6', name: 'Getting good', text: 'Raise any skill to 6', tickets: 2, test: (r) => !!r && Object.values(r.skills).some((v) => v >= 6) },
  { id: 'skill10', name: 'Ten thousand hours', text: 'Raise any skill to 10', tickets: 5, test: (r) => !!r && Object.values(r.skills).some((v) => v >= 10) },
  { id: 'recruiters', name: 'On the list', text: 'Finish 3 recruiter challenges in one run', tickets: 3, test: (r) => (r?.challengesDone ?? 0) >= 3 },
  { id: 'ally', name: 'Two lunches', text: 'Win over a rival', tickets: 3, test: (r) => !!r?.career?.rival?.ally && !r.career.rival.bot },
  { id: 'review', name: 'Exceeds expectations', text: 'Meet 3 quarterly goals in one run', tickets: 4, test: (r) => (r?.career?.goalsMet ?? 0) >= 3 },
  { id: 'loft', name: 'A view', text: 'Move into the loft', tickets: 4, test: (r) => (r?.career?.home ?? 0) >= 3 },
  { id: 'manager', name: 'Has a team', text: 'Become a manager', tickets: 4, test: has('level2') },
  { id: 'exec', name: 'The corner office', text: 'Reach executive', tickets: 10, test: ended('executive') },
  { id: 'burnout', name: 'The edge', text: 'Burn out, and learn where the line is', tickets: 2, test: ended('burnout') },
  { id: 'laidoff', name: 'Quick Sync', text: 'Get laid off again', tickets: 2, test: ended('laidoff') },
  { id: 'friends', name: 'Five couches', text: 'Stay with every friend', tickets: 5, test: (_, m) => m.friendsSeen.length >= 5 },
  { id: 'story', name: 'More than a couch', text: 'Finish one friend\'s story', tickets: 5, test: (r, m) => Object.values(m.stories).some((n) => n >= 3) || (!!r && r.story.base + r.story.seen >= 3) },
  { id: 'stories', name: 'The whole gang', text: 'Finish every friend\'s story', tickets: 15, test: (_, m) => Object.values(m.stories).filter((n) => n >= 3).length >= 5 },
  { id: 'paths', name: 'Generalist', text: 'Move in on all three career paths', tickets: 8, test: (_, m) => new Set(m.history.filter((h) => h.level >= 0).map((h) => h.path)).size >= 3 },
  { id: 'daily', name: 'Same couch, everyone', text: 'Finish a daily couch', tickets: 2, test: (_, m) => Object.keys(m.daily).length > 0 },
  { id: 'twist', name: 'Plot twist', text: 'Move in during a run with a twist', tickets: 4, test: (r) => !!r?.twist && r.milestones.includes('movedIn') },
  { id: 'handmade', name: 'Handmade', text: 'New Game+: land a job without AI writing', tickets: 5, test: (r) => !!r?.ai && r.apps.some((a) => a.status === 'hired') && !r.apps.some((a) => a.drafted) },
  { id: 'supervisor', name: 'It reports to you', text: 'New Game+: take charge of an AI rival', tickets: 4, test: (r) => !!r?.career?.rival?.bot && r.career.rival.ally },
  { id: 'human', name: 'Human resources', text: 'New Game+: reach executive', tickets: 15, test: (r) => !!r?.ai && r.end?.reason === 'executive' },
  { id: 'tenruns', name: 'Seasoned', text: 'Finish 10 runs', tickets: 5, test: (_, m) => m.runs >= 10 },
]
export const ACHIEVEMENT = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a])) as Record<string, Achievement>
