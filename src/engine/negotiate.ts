import { COMPANY } from '../content'
import { toast } from './helpers'
import { rand } from './rng'
import { talkPatience } from './social'
import type { Application, NegotiationMove, RunState } from './types'

const ASK: Partial<Record<NegotiationMove, number>> = { ask10: 0.1, ask20: 0.2, ask30: 0.3 }

/** Opens salary talks on an offer. How they act hints at how much room there is. */
export function openNegotiation(s: RunState, app: Application) {
  const room = 0.07 + rand(s) * 0.25 + s.skills.talk * 0.008 + s.skills.grit * 0.006
  const base = app.listing.pay
  app.haggled = true
  s.negotiation = {
    listing: app.listing.id, base, offer: base, ceiling: Math.round(base * (1 + room)),
    patience: talkPatience(s), used: [], over: false, back: s.phase === 'night' ? 'night' : 'day',
    mood: room > 0.24 ? 'They say "we are flexible" before you ask. Twice.' : room > 0.15 ? 'They keep glancing at a second, longer sheet of paper.' : 'They open with "the budget is the budget".',
    log: [{ who: 'them', text: `We are thrilled to offer you $${base} a day.` }],
  }
  s.phase = 'negotiate'
}

export function negotiate(s: RunState, move: NegotiationMove): boolean {
  const n = s.negotiation!
  const app = s.apps.find((x) => x.listing.id === n.listing)!
  const say = (you: string, them: string) => n.log.push({ who: 'you', text: you }, { who: 'them', text: them })
  if (move === 'done') {
    app.listing.pay = n.offer
    s.phase = n.back
    s.negotiation = null
    toast(s, n.offer > n.base ? `You talked ${COMPANY[app.listing.company].name} up to $${n.offer} a day.` : `The offer stands at $${n.offer} a day.`, n.offer > n.base ? 'good' : 'plain')
    return true
  }
  if (n.over || n.used.includes(move)) return false
  n.used.push(move)
  if (move === 'quiet') {
    const up = Math.min(n.ceiling, n.offer + Math.max(1, Math.round(n.base * 0.04)))
    say('(You say nothing, and sip your water.)', up > n.offer ? `...We could also do $${up}. I do not know why I said that.` : '...So. That is the number. This silence is very long.')
    n.offer = up
  } else if (move === 'evidence') {
    const fit = app.listing.reqs.reduce((t, r) => t + Math.min(1, s.skills[r.skill] / r.level), 0) / app.listing.reqs.length
    if (fit >= 0.7) say('Here is what this role pays elsewhere, and here is my work.', `That is fair. Between us, $${n.ceiling} is the most I could ever get approved.`)
    else {
      n.patience--
      say('Here is what this role pays elsewhere, and here is my work.', 'This is a screenshot of a forum.')
    }
  } else {
    const want = Math.round(n.base * (1 + ASK[move]!))
    if (want <= n.offer) return false
    if (want <= n.ceiling) {
      n.offer = want
      n.patience--
      say(`I was thinking $${want}.`, `I will have to move some things around. Fine. $${want}.`)
    } else {
      n.patience -= 2
      say(`I was thinking $${want}.`, `$${want}? I would have to sell a chair.`)
    }
  }
  if (n.patience <= 0) {
    n.over = true
    n.offer = n.base
    n.log.push({ who: 'them', text: `Let us just go with the first number. $${n.base}. Final.` })
  }
  return true
}
