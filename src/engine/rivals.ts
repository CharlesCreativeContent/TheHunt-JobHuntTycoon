import { BOT_RIVALS, GOALS, NAMES, RIVAL_STYLES } from '../content'
import { AI_LAYOFF, AI_PACE } from './ai'
import { clamp, mod, news, toast } from './helpers'
import { int, pick, roll, sample } from './rng'
import type { Career, Member, RunState, SkillId } from './types'
import { PATHS } from '../content'

/** Weeks between quarterly reviews. */
export const QUARTER = 6

export function makeRival(s: RunState, level: number) {
  const used = new Set([s.career?.rival?.name, ...(s.career?.members ?? []).map((m) => m.name)])
  // The first rival of New Game+ is always a machine. After that, most are.
  if (s.ai && (level === 0 || roll(s, 0.6))) return { name: pick(s, BOT_RIVALS.filter((n) => !used.has(n))), look: 0, style: 'agent', perf: int(s, 10, 25) + level * 3, ally: false, asked: false, bot: true }
  return { name: pick(s, NAMES.filter((n) => !used.has(n))), look: int(s, 0, 999), style: pick(s, RIVAL_STYLES.filter((x) => x.id !== 'agent')).id, perf: int(s, 5, 20) + level * 3, ally: false, asked: false }
}
export function makeMembers(s: RunState, count: number, keep: Member[] = []): Member[] {
  const out = keep.slice(0, count)
  const used = new Set([...out.map((m) => m.name), s.career?.rival?.name])
  for (const name of sample(s, NAMES.filter((n) => !used.has(n)), count - out.length)) {
    out.push({ name, look: int(s, 0, 999), skill: pick(s, PATHS[s.path].skills) as SkillId })
  }
  return out
}

/** Weeks of warning before a round of layoffs. */
export const LAYOFF_NOTICE = 3
/** The chance of losing your job in the coming round. Good standing makes you safe. */
export const layoffRisk = (s: RunState) => {
  const c = s.career!
  return clamp((SAFE_STANDING + c.level * 2 - c.standing) * 0.012 + s.heat * 0.03 + (s.ai ? AI_LAYOFF : 0) + 0.02, 0.02, 0.75)
}
const SAFE_STANDING = 72
export const layoffNear = (c: Career) => c.level < 4 && c.cuts - c.week <= LAYOFF_NOTICE && c.cuts >= c.week
/** Returns true if the cut reaches you. */
export function layoffs(s: RunState, c: Career): boolean {
  if (c.level >= 4) return false
  if (c.week < c.cuts) {
    if (c.cuts - c.week === LAYOFF_NOTICE) news(s, `The company is "rightsizing" in ${LAYOFF_NOTICE} weeks. Good standing keeps you safe.`)
    return false
  }
  const hit = roll(s, layoffRisk(s))
  c.cuts = c.week + int(s, 11, 15)
  if (!hit) {
    c.stress = clamp(c.stress + 5)
    news(s, 'The layoffs came. Your badge still works. Nine desks are empty, and the plants are yours now. Stress +5.')
  }
  return hit
}

/** The rival's week. If they fill their bar first, they take the opening you were after. */
export function rivalWeek(s: RunState, c: Career) {
  const r = c.rival
  if (!r || r.ally || c.level >= 4) return
  r.perf = clamp(r.perf + Math.max(2, int(s, 8, 15) + c.level * 1.5 + s.heat + (r.bot ? AI_PACE : 0) + mod(s, 'rivalPace')))
  if (r.perf < 100) {
    if (r.perf >= 75 && !r.warned) {
      r.warned = true
      news(s, `${r.name} is close to the promotion you want. Move faster, or deal with them.`)
    }
    return
  }
  c.standing = clamp(c.standing - 16)
  c.stress = clamp(c.stress + 12)
  c.perf = clamp(c.perf - 20)
  news(s, `${r.name} got the promotion. There was a cake with their name on it. Standing -16, stress +12, performance -20.`)
  c.rival = makeRival(s, c.level)
  c.lostTo++
  news(s, `${c.rival.name} has already moved into the empty desk, smiling.`)
}

export function faceRival(s: RunState, move: 'befriend' | 'compete') {
  const c = s.career!
  const r = c.rival!
  // Charm does not work on a machine. Knowing the work does.
  const edge = r.bot ? Math.max(...PATHS[s.path].skills.map((k) => s.skills[k])) : s.skills.talk
  if (move === 'compete') {
    const hit = 14 + Math.round(edge * 0.8)
    r.perf = clamp(r.perf - hit)
    c.stress = clamp(c.stress + 6)
    toast(s, r.bot ? `You found the number ${r.name} made up, out loud, in the big meeting. Its lead drops ${hit}.` : `You presented right after ${r.name}, with better charts. Their lead drops ${hit}.`, 'good')
    return
  }
  r.asked = true
  if (roll(s, clamp(0.3 + edge * 0.06, 0, 0.85))) {
    r.ally = true
    c.standing = clamp(c.standing + 4)
    toast(s, r.bot ? `${r.name} reports to you now. It calls you "a fantastic point".` : `You asked ${r.name} to lunch, and meant it. They are on your side now.`, 'good')
  } else {
    r.perf = clamp(r.perf + 6)
    toast(s, r.bot ? `${r.name} has read your plan to manage it, and improved the plan.` : `${r.name} thanks you for lunch, then pitches your idea at 2 p.m.`, 'bad')
  }
}

export function chooseGoal(s: RunState, index: number): boolean {
  const c = s.career!
  const g = GOALS[c.goalChoices[index]]
  if (!g) return false
  c.goal = { id: c.goalChoices[index], due: c.week + QUARTER - 1, done: 0 }
  c.goalChoices = []
  c.reviewDue = false
  s.phase = 'day'
  return true
}
export function goalProgress(c: Career): { have: number; need: number; met: boolean } | null {
  if (!c.goal) return null
  const g = GOALS[c.goal.id]
  const have = g.kind === 'standing' ? c.standing : g.kind === 'calm' ? c.stress : c.goal.done
  return { have: Math.round(have), need: g.need, met: g.kind === 'calm' ? have <= g.need : have >= g.need }
}
export const countGoal = (c: Career, kind: 'projects' | 'study' | 'support') => {
  if (c.goal && GOALS[c.goal.id].kind === kind) c.goal.done++
}
/** Settles the last quarter and sets up the next review. Runs at the start of a week. */
export function quarter(s: RunState, c: Career) {
  if (c.goal && c.week > c.goal.due) {
    const p = goalProgress(c)!
    const g = GOALS[c.goal.id]
    if (p.met) {
      const cash = 150 + c.level * 150
      s.cash += cash
      c.perf = clamp(c.perf + 12)
      c.standing = clamp(c.standing + 10)
      c.goalsMet++
      news(s, `Quarterly review: "${g.name}" met. Bonus $${cash}, performance +12, standing +10.`)
    } else {
      c.standing = clamp(c.standing - 14)
      news(s, `Quarterly review: "${g.name}" missed. A long pause, then a form. Standing -14.`)
    }
    c.goal = null
  }
  if (!c.goal && c.level < 4 && c.week >= 2) {
    c.goalChoices = sample(s, Object.keys(GOALS).filter((k) => GOALS[k].kind !== 'support' || c.members.length), 3)
    c.reviewDue = true
  }
}
