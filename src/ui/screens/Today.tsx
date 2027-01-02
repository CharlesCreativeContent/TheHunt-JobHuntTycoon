import { FRIEND, pathSkills, ROUTINES, SHIFT, SKILLS } from '../../content'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { ActionCard, money } from '../bits'
import { Icon } from '../Icon'
import { YourJobs } from './YourJobs'
import { dispatch } from '../store'
import { EveningCards } from './Life'
import { SkillList } from './You'

const GOALS: Record<E.ChallengeGoal, string> = { apply: 'applications', study: 'study sessions', chat: 'new contacts', gig: 'gigs', interviewWin: 'interview passed' }

const WEATHER = { clear: 'sunny', cloud: 'cloudy', rain: 'rainy' } as const
/** What a shift gives besides money. */
function perkOf(s: RunState, id: string) {
  const x = SHIFT[id]
  const list = [
    x.study && `teaches ${SKILLS[x.study.skill === 'main' ? pathSkills(s.path)[0] : x.study.skill].name}`,
    x.meet && `${Math.round(x.meet * 100)}% chance to meet someone`, x.rep && 'a good name at a company hiring now',
    x.morale && `morale ${x.morale > 0 ? '+' : ''}${x.morale}`,
  ].filter(Boolean)
  const tip = E.shiftTerms(s, id).tip
  if (tip) list.push(`${WEATHER[E.weatherOn(s)]} day tips`)
  const text = list.join(', ')
  return text ? text[0].toUpperCase() + text.slice(1) : 'Just the money'
}
function Shifts({ run: s }: { run: RunState }) {
  if (!s.shifts.length) return null
  return (
    <section data-coach="gig" className="shifts">
      <h2>Gigs today <small>1 slot each</small></h2>
      {s.shifts.map((id) => {
        const t = E.shiftTerms(s, id)
        return (
          <button key={id} className={`shift${s.slots <= 0 || s.energy < t.energy ? ' dim' : ''}`} onClick={() => dispatch({ type: 'gig', shift: id })}>
            <span className="action-icon"><Icon name={SHIFT[id].icon} size={24} /></span><span className="shift-body"><b>{SHIFT[id].name}</b><span>{perkOf(s, id)}</span></span><span className="shift-pay"><b>{money(t.pay)}</b><small>{t.energy} energy</small></span>
          </button>
        )
      })}
      {s.ai && <p className="fine">A robot took the other one. It does not need the money.</p>}
    </section>
  )
}

/** What happens after day 30, while there is still time to do something about it. */
function NextCouch({ run: s }: { run: RunState }) {
  if (s.day < 10 || s.day > E.STAGE_DAY || s.job && s.cash > E.depositFor(s)) return null
  const { stay, friends } = E.couches(s)
  const best = [...s.contacts].sort((a, b) => b.talks - a.talks)[0]
  const ok = stay || friends.length > 0
  return (
    <section className={`card couch-plan${ok ? ' ok' : ''}`}>
      <h2>After day {E.STAGE_DAY} <small>{E.STAGE_DAY + 1 - s.day} days to go</small></h2>
      <ul>
        <li className={stay ? 'on' : ''}><Icon name={stay ? 'check' : 'home'} size={18} /><span><b>Stay with {FRIEND[s.friend].name}</b> Patience {Math.floor(s.patience)}, needs {E.STAY_PATIENCE}</span></li>
        <li className={friends.length ? 'on' : ''}><Icon name={friends.length ? 'check' : 'people'} size={18} /><span><b>{friends.length ? `${friends.map((c) => c.name).join(' or ')} would have you` : 'Or find another couch'}</b> {friends.length ? '' : best?.talks ? `${best.name}: ${best.talks} of ${E.FRIEND_TALKS} messages` : `Message one contact on ${E.FRIEND_TALKS} evenings`}</span></li>
      </ul>
    </section>
  )
}

export function Today({ run: s, go }: { run: RunState; go: (t: 'jobs' | 'resume' | 'people' | 'life' | 'you') => void }) {
  const day = !['night', 'drill', 'event'].includes(s.phase)
  const out = s.slots <= 0
  const interview = s.apps.find((a) => E.interviewOpen(s, a))
  const ahead = s.apps.find((a) => a.status === 'interview' && !a.prep)
  const ch = s.challenge
  const routines = E.routinesFor(s).filter((id) => !s.routines.owned.includes(id) && E.routineUnlocked(s, id))
  const wait = s.networkingDay - s.day
  const looking = s.listings.length || !s.job
  return (
    <>
      {ch && (
        <section className="challenge">
          <h2>{ch.recruiter}</h2>
          {ch.state === 'offered' ? (
            <><p>"{ch.text}"</p><p className="reward">Pays {money(ch.cash)} and {ch.tickets} Golden Ticket</p>{day && <p className="fine">Answer before you head home, or it goes to someone else.</p>}
              <div className="row"><button className="quiet" onClick={() => dispatch({ type: 'answerChallenge', accept: false })}>Pass</button><button className="secondary" onClick={() => dispatch({ type: 'answerChallenge', accept: true })}>Take it on</button></div></>
          ) : <p>{ch.progress} of {ch.target} {GOALS[ch.goal]}, due by day {ch.due}. Pays {money(ch.cash)}.</p>}
        </section>
      )}
      {day ? (
        <div className="actions">
          {interview && <ActionCard hot icon="chat" title="Go to your interview" text={`${interview.listing.title}, ${interview.round === 1 ? 'first round' : 'final round'}`} cost="1 slot, 10 energy" dim={out} onClick={() => go('jobs')} />}
          <ActionCard icon="search" title={s.job ? 'Look for another job' : 'Search the board'} text={s.job ? (E.roomForJob(s) ? 'You can hold several' : 'You can switch any time') : 'Find new listings'} cost={E.freeSearch(s) ? 'Free' : `1 slot, ${E.COST.browse} energy`} dim={out && !E.freeSearch(s)} onClick={() => dispatch({ type: 'browse' })} />
          {!!looking && <ActionCard icon="send" title="Apply to jobs" text={s.applyCredit ? `${s.applyCredit} free application${s.applyCredit > 1 ? 's' : ''} left` : `${s.listings.length} listing${s.listings.length === 1 ? '' : 's'}, ${E.applyBatch(s)} per slot`} cost={s.applyCredit ? 'Free' : `1 slot, ${E.COST.apply} energy`} dim={!s.applyCredit && out} onClick={() => go('jobs')} />}
          {wait === 0 ? <ActionCard icon="people" title="Networking event" text="Today only. Meet four people." cost={`1 slot, ${E.COST.network} energy, $${E.COST.networkCash}`} dim={out} onClick={() => dispatch({ type: 'network' })} />
            : <ActionCard icon="people" title="Networking event" text={wait > 0 ? `Next one in ${wait} day${wait > 1 ? 's' : ''}` : 'Date to be announced'} dim onClick={() => {}} />}
          <ActionCard icon="key" title="View apartments" text={s.apartments.length ? 'See three different places' : 'See what a deposit costs'} cost={`1 slot, ${E.COST.view} energy`} dim={out} onClick={() => dispatch({ type: 'viewApartments' })} />
        </div>
      ) : (
        <>
          <p className="fine">Going to sleep costs about {E.moraleWear(s)} morale and {Math.round(E.patienceWear(s))} patience. The higher your morale, the faster it drops.</p>
          <div className="actions">
            {ahead && <ActionCard hot icon="search" title={`Prepare for ${E.companyName(ahead.listing.company)}`} text="Learn how they interview" cost={`1 slot, ${E.COST.prep} energy`} dim={out} onClick={() => dispatch({ type: 'prep', listing: ahead.listing.id })} />}
            <ActionCard icon="moon" title="Rest" text={`Energy +${E.restGain(s)}, morale +7`} cost="1 slot" dim={out} onClick={() => dispatch({ type: 'rest' })} />
            <ActionCard coach="chores" icon="broom" title="Do chores" text={E.chorePay(s) ? `${money(E.chorePay(s))} and patience +15` : 'Patience +15. Already paid tonight'} cost={`1 slot, ${E.COST.chores} energy`} dim={out} onClick={() => dispatch({ type: 'chores' })} />
            <ActionCard icon="doc" title="Edit your resume" text={`${s.bullets.length} of 4 lines used`} cost={`1 slot, ${E.COST.resume} energy`} dim={out} onClick={() => go('resume')} />
            <ActionCard icon="chat" title="Message someone" text={s.contacts.length ? `${s.contacts.length} contact${s.contacts.length > 1 ? 's' : ''}` : 'Meet people at events first'} cost={`1 slot, ${E.COST.message} energy`} dim={out || !s.contacts.length} onClick={() => go('people')} />
            <EveningCards run={s} go={() => go('life')} />
            {routines.length > 0 && <ActionCard hot icon="gear" title="Set up a routine" text={`${ROUTINES[routines[0]].name} is ready to build`} cost={`1 slot, ${E.COST.routine} energy`} dim={out} onClick={() => go('you')} />}
          </div>
          <NextCouch run={s} />
          <SkillList run={s} study />
        </>
      )}
      {day && <NextCouch run={s} />}
      {day && <Shifts run={s} />}
      <YourJobs run={s} />
      {s.apartments.length > 0 && (
        <section>
          <h2>Apartments you saw</h2>
          {s.apartments.map((a) => (
            <article key={a.id} className="card apt"><div><h3>{a.name}</h3><p>{a.quirk}</p><p className="fine">Rent {money(a.rent)} a week. {a.calm > 0 ? `Calm: recover ${a.calm} extra stress a week.` : a.calm < 0 ? 'Noisy: recover less stress.' : ''}</p></div>
              <button className="secondary" aria-disabled={!s.job || s.cash < a.deposit} onClick={() => dispatch({ type: 'signLease', apartment: a.id })}>{s.job ? 'Sign' : 'Needs a job'}<small>{money(a.deposit)} deposit</small></button></article>
          ))}
        </section>
      )}
    </>
  )
}
