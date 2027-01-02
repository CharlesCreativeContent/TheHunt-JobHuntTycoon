import { useState } from 'react'
import { BULLET_LEVELS, BULLETS, bulletText, bulletTier, pathSkills, SKILLS, TONES, TRAITS } from '../../content'
import * as E from '../../engine'
import type { RunState, Tone } from '../../engine'
import { dispatch } from '../store'

export function Resume({ run: s }: { run: RunState }) {
  const [bullets, setBullets] = useState(s.bullets)
  const [tone, setTone] = useState<Tone>(s.tone)
  const changed = JSON.stringify([bullets, tone]) !== JSON.stringify([s.bullets, s.tone])
  const night = s.phase === 'night'
  const draft = { ...s, bullets, tone }
  const fits = s.listings.map((l) => E.resumeMatch(draft, l).score)
  const good = fits.filter((f) => f >= 0.6).length
  const options = BULLETS.filter((b) => pathSkills(s.path).includes(b.skill))
  const toggle = (id: string) => setBullets(bullets.some((b) => b.id === id) ? bullets.filter((b) => b.id !== id) : bullets.length < 4 ? [...bullets, { id, stretch: false }] : bullets)
  const lies = bullets.filter((b) => b.stretch).length
  return (
    <div className="resume">
      <div className="paper">
        <h2>Your Name Here</h2>
        <p className="contact">A couch, temporarily</p>
        {bullets.length ? <ul>{bullets.map((b) => { const x = BULLETS.find((o) => o.id === b.id)!; return <li key={b.id}><span>{b.stretch ? x.stretch : bulletText(x, s.skills[x.skill])}</span><label><input type="checkbox" checked={b.stretch} disabled={!night} onChange={(e) => setBullets(bullets.map((o) => (o.id === b.id ? { ...o, stretch: e.target.checked } : o)))} /> Stretch it</label></li> })}</ul> : <p>Bold. Blank. Mysterious.</p>}
        <p className="signoff">{TONES[tone].sample}</p>
      </div>
      <p className="fit">{s.listings.length ? `A good fit for ${good} of ${s.listings.length} open roles.` : 'Search the board to see how well this fits.'}{lies > 0 && ` ${lies} stretched claim${lies > 1 ? 's' : ''}: counts as 2 more skill, with a ${lies * 20}% chance of being caught in each interview.`}</p>
      <fieldset disabled={!night}>
        <legend>Tone</legend>
        <div className="seg">{(Object.keys(TONES) as Tone[]).map((t) => <label key={t} className={tone === t ? 'on' : ''}><input type="radio" name="tone" checked={tone === t} onChange={() => setTone(t)} />{TONES[t].name}</label>)}</div>
      </fieldset>
      <h2>Lines <small>{bullets.length} of 4 used</small></h2>
      <p className="fine">Lines rewrite themselves when their skill reaches level 3, 6, and 10. Better lines get more replies and help in interviews.</p>
      <div className="lines">
        {options.map((b) => { const on = bullets.some((x) => x.id === b.id); return (
          <button key={b.id} aria-pressed={on} className={on ? 'on' : ''} disabled={!night || (!on && bullets.length >= 4)} onClick={() => toggle(b.id)}><span>{bulletText(b, s.skills[b.skill])}</span><small>{SKILLS[b.skill].name} {s.skills[b.skill]} · {TRAITS[b.trait].name} · {bulletTier(s.skills[b.skill]) < 3 ? `better at level ${BULLET_LEVELS[bulletTier(s.skills[b.skill])]}` : 'as good as it gets'}</small></button>
        ) })}
      </div>
      <button className="primary wide sticky" disabled={!night || !changed} aria-disabled={s.slots <= 0} onClick={() => dispatch({ type: 'saveResume', bullets, tone })}>{!night ? 'You can edit this at night' : changed ? 'Save changes (1 slot)' : 'Saved'}</button>
    </div>
  )
}
