import { COMPANY, SKILLS } from '../../content'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { GOALS, RIVAL_STYLE, ROUTINES } from '../../content'
import { ActionCard, Meter, money, Why } from '../bits'
import { Avatar, BotAvatar } from '../scenes/Person'
import { dispatch } from '../store'
import { EveningCards } from './Life'
import { SkillList } from './You'
import { YourJobs } from './YourJobs'

const signed = (n: number) => `${n > 0 ? '+' : ''}${Math.round(n)}`
/** What team morale is, what it is doing to you, and where it is heading. */
function Team({ run: s }: { run: RunState }) {
  const c = s.career!
  const m = Math.round(c.teamMorale)
  const state = m >= E.TEAM.high ? 'high' : m <= E.TEAM.low ? 'low' : 'fine'
  return (
    <section className={`card team-card ${state}`}>
      <h2>Your team</h2>
      <Meter label="Team morale" unit="%" value={c.teamMorale} tone="violet" mark={E.TEAM.high} />
      <p><b>{m}%: {state === 'high' ? 'they have your back' : state === 'low' ? 'someone is updating a resume' : 'doing all right'}.</b> They work at {Math.round(E.teamPace(s) * 100)}% speed when you delegate. {state === 'high' ? `Every week they take ${E.TEAM.relief} stress off you and add ${E.TEAM.lift} standing.` : state === 'low' ? `Every week it costs you ${E.TEAM.drag} standing, and someone may quit.` : `At ${E.TEAM.high}% they lower your stress and raise your standing. At ${E.TEAM.low}% people start to quit.`}</p>
      <p className="fine">{signed(E.teamDrift(s))}% a week{c.delegating && c.project ? ' while you delegate' : ''}. Support your team to raise it.</p>
      <ul className="team">{c.members.map((p) => <li key={p.name} className={p.skill === c.project?.skill ? 'fit' : ''}><Avatar look={p.look} face={state === 'high' ? 'happy' : state === 'low' ? 'tired' : 'calm'} size={54} /><b>{p.name.split(' ')[0]}</b><small>{SKILLS[p.skill].name}</small></li>)}</ul>
      <p className="fine">People do twice as much on projects in their own field.</p>
    </section>
  )
}

export function Work({ run: s, go }: { run: RunState; go: (t: 'life') => void }) {
  const c = s.career!
  const out = s.slots <= 0
  const blockers = E.promotionBlockers(s)
  const next = E.PROMOTION[c.level]
  const edge = next && E.promotionEdge(s)
  const hopReady = c.perf >= 60 && next && E.topSkill(s) >= next.skill
  const late = c.weekInLevel - E.PATIENT_WEEKS
  const promo = (
    <section className="card promo">
      <h2>Next: {E.jobTitle(s, Math.min(4, c.level + 1))}</h2>
      {blockers.length ? <><p>Before you can ask, you need:</p><ul>{blockers.map((b) => <li key={b}>{b}</li>)}</ul></> : <Why summary={<>You bring <b>{edge.total}</b> of {edge.need} points. The interview adds up to {E.PLAY_POINTS}.</>} parts={edge.parts} />}
      <p className="fine">{late > 0 ? 'You have been at this level too long. Standing fades faster every week.' : `The company expects a promotion within ${1 - late} week${late === 0 ? '' : 's'}.`}</p>
      {s.phase === 'day' && <button className="primary wide" disabled={!!blockers.length} aria-disabled={out} onClick={() => dispatch({ type: 'promotion' })}>Ask for the promotion (1 slot)</button>}
    </section>
  )
  const hop = c.hopOffer && (
    <section className="card promo">
      <h2>{COMPANY[c.hopOffer].name} is interested</h2>
      <p>Same step up, different company. They do not care about your standing here. They want performance of 60 and a career skill of {next.skill}.</p>
      {s.phase === 'day' && <button className="secondary wide" disabled={!hopReady} aria-disabled={out} onClick={() => dispatch({ type: 'takeHop' })}>Interview there (1 slot)</button>}
    </section>
  )
  const goal = E.goalProgress(c)
  const ready = E.nextRoutine(s)
  const risk = Math.round(E.layoffRisk(s) * 100)
  const quarter = (
    <>
      {E.layoffNear(c) && (
        <section className={`card warn${risk > 25 ? ' high' : ''}`}><h2>Layoffs {c.cuts === c.week ? 'this week' : `in ${c.cuts - c.week} week${c.cuts - c.week > 1 ? 's' : ''}`}</h2><p>Your risk is <b>{risk}%</b>. Raise your standing to lower it.</p></section>
      )}
      {c.goal && goal && (
        <section className={`card goal${goal.met ? ' met' : ''}`}><h2>{GOALS[c.goal.id].name}</h2><p>{GOALS[c.goal.id].text}. Now: {goal.have}{goal.met ? ', on track' : ''}.</p><p className="fine">Review {c.goal.due - c.week <= 0 ? 'at the end of this week' : `in ${c.goal.due - c.week + 1} weeks`}</p></section>
      )}
    </>
  )
  if (['night', 'drill', 'event'].includes(s.phase))
    return (
      <>
        <div className="actions">
          <ActionCard icon="moon" title="Switch off" text={`Stress -${E.restGain(s)}`} cost="1 slot" dim={out} onClick={() => dispatch({ type: 'rest' })} />
          <ActionCard icon="phone" title="Take a recruiter call" text={c.hopOffer ? 'You have an offer to answer' : 'Might lead to a bigger job elsewhere'} cost="1 slot" dim={out || !!c.hopOffer} onClick={() => dispatch({ type: 'recruiterCall' })} />
          <EveningCards run={s} go={() => go('life')} />
          {ready && <ActionCard hot icon="gear" title="Set up a routine" text={`${ROUTINES[ready].name} is ready. ${ROUTINES[ready].text}.`} cost={`1 slot${ROUTINES[ready].cost ? `, ${money(ROUTINES[ready].cost)}` : ''}`} dim={out} onClick={() => dispatch({ type: 'installRoutine', id: ready })} />}
        </div>
        <SkillList run={s} study />
        {c.members.length > 0 && <Team run={s} />}
        {quarter}{hop}{promo}
        <YourJobs run={s} />
      </>
    )
  return (
    <>
      {c.project ? (
        <section className="card project">
          <h2>{c.project.name}</h2>
          <Meter label={`Uses ${SKILLS[c.project.skill].name}`} value={c.project.done} max={c.project.size} tone="gold" />
          <p className="fine">Due in {c.project.due} week{c.project.due > 1 ? 's' : ''}. Worth {c.project.perf} performance.</p>
        </section>
      ) : (
        <section>
          <h2>Pick a project</h2>
          <div className="choices">{c.options.map((p, i) => <button key={p.name} onClick={() => dispatch({ type: 'pickProject', index: i })}><b>{p.name}</b><span>{SKILLS[p.skill].name} {s.skills[p.skill]}. About {Math.ceil(p.size / E.workOutput(s, p.skill))} work slots, {p.due} weeks. Performance +{p.perf}</span></button>)}</div>
        </section>
      )}
      <div className="actions">
        <ActionCard icon="case" title="Work on it" text={c.project ? `Progress +${E.workOutput(s)}` : 'Pick a project first'} cost={`1 slot, stress +${E.workStress(s)}`} dim={out || !c.project} onClick={() => dispatch({ type: 'work' })} />
        <ActionCard icon="coffee" title="Coffee with a boss" text={`Standing +${E.coffeeStanding(s)}`} cost="1 slot, stress +3" dim={out} onClick={() => dispatch({ type: 'politics' })} />
        {c.members.length > 0 && <ActionCard icon="people" title="Support your team" text={`Team morale ${Math.round(c.teamMorale)}%, +24`} cost="1 slot" dim={out} onClick={() => dispatch({ type: 'mentor' })} />}
        {c.members.length > 0 && <ActionCard hot={c.delegating} icon="gear" title={c.delegating ? 'Delegating: on' : 'Delegate'} text={`Your team adds ${E.teamOutput(s)} a week. Team morale ${signed(E.teamDrift({ ...s, career: { ...c, delegating: true, project: c.project ?? c.options[0] } }))}% a week.`} cost="Free" onClick={() => dispatch({ type: 'toggleDelegate' })} />}
      </div>
      {quarter}
      {c.rival && (
        <section className={`card rival${c.rival.ally ? ' ally' : c.rival.perf >= 75 ? ' close' : ''}`}>
          {c.rival.bot ? <BotAvatar face={c.rival.ally || c.rival.perf >= 75 ? 'happy' : 'calm'} size={64} /> : <Avatar look={c.rival.look} face={c.rival.ally ? 'happy' : c.rival.perf >= 75 ? 'skeptical' : 'calm'} suit={c.level >= 2} size={64} />}
          <div><h2>{c.rival.name}</h2><p>{c.rival.ally ? `${c.rival.bot ? 'Reports to you now' : 'On your side now'}. Your projects go faster.` : `${RIVAL_STYLE[c.rival.style].text}. Wants the same promotion.`}</p>
            {!c.rival.ally && <Meter label={c.rival.bot ? 'Its progress' : 'Their progress'} value={c.rival.perf} tone="rose" />}</div>
          {!c.rival.ally && <div className="pair"><button className="secondary" disabled={c.rival.asked} aria-disabled={out} onClick={() => dispatch({ type: 'rival', move: 'befriend' })}>{c.rival.bot ? (c.rival.asked ? 'Tried to manage it' : 'Take charge of it') : c.rival.asked ? 'Tried lunch' : 'Ask to lunch'}<small>{c.rival.bot ? (c.rival.asked ? 'It declined' : '1 slot, uses your best skill') : c.rival.asked ? 'They passed' : '1 slot, might win them over'}</small></button><button className="secondary" aria-disabled={out} onClick={() => dispatch({ type: 'rival', move: 'compete' })}>{c.rival.bot ? 'Outshine it' : 'Outshine them'}<small>1 slot, stress +6</small></button></div>}
        </section>
      )}
      {c.members.length > 0 && <Team run={s} />}
      {hop}{promo}
      <YourJobs run={s} />
    </>
  )
}
