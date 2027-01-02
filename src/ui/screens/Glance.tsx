import { useSyncExternalStore } from 'react'
import { COMPANY, pathSkills, SKILLS } from '../../content'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { money } from '../bits'

const ROOMY = '(min-width: 1100px) and (min-height: 700px)'
const watch = (tell: () => void) => { const q = matchMedia(ROOMY); q.addEventListener('change', tell); return () => q.removeEventListener('change', tell) }

const Bar = ({ part }: { part: number }) => <span className="meter-track"><i style={{ width: `${Math.min(100, part * 100)}%` }} /></span>

/** The things you would otherwise switch tabs to check. Only on screens with room to spare. */
export function Glance({ run: s }: { run: RunState }) {
  const roomy = useSyncExternalStore(watch, () => matchMedia(ROOMY).matches)
  if (!roomy) return null
  const c = s.career
  const open = s.apps.filter((a) => a.status === 'offer' || a.status === 'interview' || a.status === 'sent').sort((a, b) => Number(a.status === 'sent') - Number(b.status === 'sent'))
  const deposit = s.apartments.length ? Math.min(...s.apartments.map((a) => a.deposit)) : Math.round((E.DEPOSIT * 0.86 * (1 - E.mod(s, 'depositOff')) * (1 + s.heat * 0.1)) / 100) * 100
  const blockers = c ? E.promotionBlockers(s) : []
  return (
    <aside className="glance" aria-label="At a glance">
      <section><h2>Skills</h2><ul>{pathSkills(s.path).map((k) => <li key={k}><span>{SKILLS[k].name}</span><Bar part={s.skills[k] / 10} /><b>{s.skills[k]}</b></li>)}</ul></section>
      {c ? (
        <section><h2>{E.PROMOTION[c.level] ? `Next: ${E.jobTitle(s, c.level + 1)}` : 'At the top'}</h2>{blockers.length ? <ul className="need">{blockers.slice(0, 4).map((b) => <li key={b}>{b}</li>)}</ul> : <p>You are ready to ask.</p>}</section>
      ) : s.job ? (
        <section><h2>{s.sideJobs.length ? 'Your jobs' : 'Your job'}</h2>{E.jobsOf(s).map((j) => <p key={j.listing.id}>{j.listing.title}, {COMPANY[j.listing.company].name}</p>)}<p>{money(E.totalPay(s))} a day</p></section>
      ) : (
        <section><h2>Applications</h2>{open.length ? <ul className="need">{open.slice(0, 4).map((a) => <li key={a.listing.id}><span>{COMPANY[a.listing.company].name}</span><b>{a.status === 'sent' ? 'Waiting' : a.status === 'offer' ? 'Offer' : a.day > s.day ? 'Interview' : 'Last day'}</b></li>)}</ul> : <p>Nothing out yet.</p>}</section>
      )}
      <section><h2>{c ? 'Money' : 'A place of your own'}</h2>
        {c ? <><p>{money(E.payNow(s) + E.sidePay(s))} a week in</p><p>{money(c.rent)} rent out</p></> : <><p>{money(s.cash)} of {s.apartments.length ? '' : 'about '}{money(deposit)}</p><Bar part={s.cash / deposit} /><p className="fine">{s.job ? 'Your job counts as proof.' : 'You also need a job.'}</p></>}
      </section>
    </aside>
  )
}
