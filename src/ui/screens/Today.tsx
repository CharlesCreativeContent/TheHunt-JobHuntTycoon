import { ROUTINES } from '../../content'
import * as E from '../../engine'
import type { AutomationId, RunState } from '../../engine'
import { ActionCard, money } from '../bits'
import { dispatch } from '../store'
import { SkillList } from './You'

const GOALS: Record<E.ChallengeGoal, string> = { apply: 'applications', study: 'study sessions', chat: 'new contacts', gig: 'gigs', interviewWin: 'interview passed' }

export function Today({ run: s, go }: { run: RunState; go: (t: 'jobs' | 'resume' | 'people' | 'you') => void }) {
  const day = s.phase !== 'night'
  const out = s.slots <= 0
  const interview = s.apps.find((a) => E.interviewOpen(s, a))
  const ch = s.challenge
  const routines = (Object.keys(ROUTINES) as AutomationId[]).filter((id) => !s.routines.owned.includes(id) && E.routineUnlocked(s, id))
  const wait = s.networkingDay - s.day
  return (
    <>
      {ch && (
        <section className="challenge">
          <h2>{ch.recruiter}</h2>
          {ch.state === 'offered' ? (
            <><p>"{ch.text}"</p><p className="reward">Pays {money(ch.cash)} and {ch.tickets} Golden Ticket</p>
              <div className="row"><button className="quiet" onClick={() => dispatch({ type: 'answerChallenge', accept: false })}>Pass</button><button className="secondary" onClick={() => dispatch({ type: 'answerChallenge', accept: true })}>Take it on</button></div></>
          ) : <p>{ch.progress} of {ch.target} {GOALS[ch.goal]}, due by day {ch.due}. Pays {money(ch.cash)}.</p>}
        </section>
      )}
      {day ? (
        <div className="actions">
          {interview && !s.job && <ActionCard hot icon="chat" title="Go to your interview" text={`${interview.listing.title}, ${interview.round === 1 ? 'first round' : 'final round'}`} cost="1 slot, 10 energy" dim={out} onClick={() => go('jobs')} />}
          {!s.job && <ActionCard icon="search" title="Search the board" text="Find new listings" cost={`1 slot, ${E.COST.browse} energy`} dim={out} onClick={() => dispatch({ type: 'browse' })} />}
          {!s.job && <ActionCard icon="send" title="Apply to jobs" text={s.applyCredit ? `${s.applyCredit} more this slot` : `${s.listings.length} listings, ${E.applyBatch(s)} per slot`} cost={s.applyCredit ? 'Free' : `1 slot, ${E.COST.apply} energy`} dim={!s.applyCredit && out} onClick={() => go('jobs')} />}
          <ActionCard coach="gig" icon="box" title="Work a gig" text={`Earn ${money(E.gigPay(s))} today`} cost={`1 slot, ${E.gigEnergy(s)} energy`} dim={out || s.energy < E.gigEnergy(s)} onClick={() => dispatch({ type: 'gig' })} />
          {wait === 0 ? <ActionCard icon="people" title="Networking event" text="Today only. Meet four people." cost={`1 slot, ${E.COST.network} energy, $${E.COST.networkCash}`} dim={out} onClick={() => dispatch({ type: 'network' })} />
            : <ActionCard icon="people" title="Networking event" text={wait > 0 ? `Next one in ${wait} day${wait > 1 ? 's' : ''}` : 'Date to be announced'} dim onClick={() => {}} />}
          <ActionCard icon="key" title="View apartments" text={s.apartments.length ? 'See three different places' : 'See what a deposit costs'} cost={`1 slot, ${E.COST.view} energy`} dim={out} onClick={() => dispatch({ type: 'viewApartments' })} />
        </div>
      ) : (
        <>
          <div className="actions">
            <ActionCard icon="moon" title="Rest" text="Energy +24, morale +7" cost="1 slot" dim={out} onClick={() => dispatch({ type: 'rest' })} />
            <ActionCard coach="chores" icon="broom" title="Do chores" text="Patience +15" cost={`1 slot, ${E.COST.chores} energy`} dim={out} onClick={() => dispatch({ type: 'chores' })} />
            <ActionCard icon="doc" title="Edit your resume" text={`${s.bullets.length} of 4 lines used`} cost={`1 slot, ${E.COST.resume} energy`} dim={out} onClick={() => go('resume')} />
            <ActionCard icon="chat" title="Message someone" text={s.contacts.length ? `${s.contacts.length} contact${s.contacts.length > 1 ? 's' : ''}` : 'Meet people at events first'} cost={`1 slot, ${E.COST.message} energy`} dim={out || !s.contacts.length} onClick={() => go('people')} />
            {routines.length > 0 && <ActionCard hot icon="gear" title="Set up a routine" text={`${ROUTINES[routines[0]].name} is ready to build`} cost={`1 slot, ${E.COST.routine} energy`} dim={out} onClick={() => go('you')} />}
          </div>
          <SkillList run={s} study />
        </>
      )}
      {s.job && <section className="card"><h2>Your job</h2><p>{s.job.listing.title} at {E.companyName(s.job.listing.company)}. {money(s.job.listing.pay)} a day, paid every four days. Work fills two day slots.</p></section>}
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
