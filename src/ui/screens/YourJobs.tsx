import { useState } from 'react'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { money } from '../bits'
import { dispatch } from '../store'

/** Every job you hold, what it pays, and a way out. In Act 2 this lists only the side jobs. */
export function YourJobs({ run: s }: { run: RunState }) {
  const [sure, setSure] = useState<number | null>(null)
  const climb = s.act === 2
  const jobs = climb ? s.sideJobs : E.jobsOf(s)
  if (!jobs.length) return null
  const many = jobs.length > 1
  const extra = climb ? jobs.length : jobs.length - 1
  return (
    <section className="card your-jobs">
      <h2>{climb ? 'On the side' : many ? 'Your jobs' : 'Your job'} {many && <small>{money(climb ? E.sidePay(s) : E.totalPay(s))} a {climb ? 'week' : 'day'}</small>}</h2>
      <ul>
        {jobs.map((j) => {
          const id = j.listing.id
          const name = E.companyName(j.listing.company)
          return (
            <li key={id}>
              <div><b>{j.listing.title}</b><p>{name}. {climb ? `${money(E.dayPay(s, j.listing) * 5)} a week` : `${money(E.dayPay(s, j.listing))} a day${j.startDay > s.day ? ', from tomorrow' : ''}`}</p></div>
              <button className="secondary" aria-label={sure === id ? `Yes, quit ${name}` : `Quit ${name}`} onBlur={() => setSure(null)} onClick={() => { if (sure === id) { dispatch({ type: 'quitJob', listing: id }); setSure(null) } else setSure(id) }}>{sure === id ? 'Sure?' : 'Quit'}</button>
            </li>
          )
        })}
      </ul>
      <p className="fine">{climb ? `Each one takes a slot every week and adds ${E.JUGGLE.stress} stress.` : `Paid every four days. Each job takes one day slot.${extra ? ` Juggling costs ${extra * E.JUGGLE.energy} energy a night.` : ''} ${E.roomForJob(s) ? `You can hold up to ${E.maxJobs(s)}.` : 'Your days are full.'}`}</p>
    </section>
  )
}
