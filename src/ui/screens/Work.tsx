import { COMPANY, SKILLS } from '../../content'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { ActionCard, Meter } from '../bits'
import { dispatch } from '../store'
import { SkillList } from './You'

export function Work({ run: s }: { run: RunState }) {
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
      {blockers.length ? <><p>Before you can ask, you need:</p><ul>{blockers.map((b) => <li key={b}>{b}</li>)}</ul></> : <p>You bring {edge.total} points and need {edge.need}. A perfect interview adds {E.PLAY_POINTS}.</p>}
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
  if (s.phase === 'night')
    return (
      <>
        <div className="actions">
          <ActionCard icon="moon" title="Switch off" text="Stress -17" cost="1 slot" dim={out} onClick={() => dispatch({ type: 'rest' })} />
          <ActionCard icon="phone" title="Take a recruiter call" text={c.hopOffer ? 'You have an offer to answer' : 'Might lead to a bigger job elsewhere'} cost="1 slot" dim={out || !!c.hopOffer} onClick={() => dispatch({ type: 'recruiterCall' })} />
        </div>
        <SkillList run={s} study />
        {hop}{promo}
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
        <ActionCard icon="coffee" title="Coffee with a boss" text={`Standing +${9 + Math.round(s.skills.talk * 1.2)}`} cost="1 slot, stress +3" dim={out} onClick={() => dispatch({ type: 'politics' })} />
        {c.team > 0 && <ActionCard icon="people" title="Support your team" text={`Team morale ${Math.round(c.teamMorale)}, +24`} cost="1 slot" dim={out} onClick={() => dispatch({ type: 'mentor' })} />}
        {c.team > 0 && <ActionCard hot={c.delegating} icon="gear" title={c.delegating ? 'Delegating: on' : 'Delegate'} text={`Team of ${c.team} adds ${E.teamOutput(s)} a week, costs 9 morale`} cost="Free" onClick={() => dispatch({ type: 'toggleDelegate' })} />}
      </div>
      {hop}{promo}
    </>
  )
}
