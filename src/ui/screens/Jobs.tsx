import { COMPANY, MOODS, SKILLS, TONES, TRAITS } from '../../content'
import * as E from '../../engine'
import type { Application, Listing, RunState } from '../../engine'
import { Logo, money, Why } from '../bits'
import { dispatch } from '../store'

const repWord = (n: number) => (n <= -15 ? 'They remember you, and not fondly' : n < 0 ? 'A little wary of you' : n >= 15 ? 'They like you here' : n > 0 ? 'They have heard of you' : '')

function ListingCard({ s, l }: { s: RunState; l: Listing }) {
  const m = E.resumeMatch(s, l)
  const chance = E.replyChance(s, l, m.score)
  const left = l.expires - s.day
  const friend = s.ai ? E.insider(s, l) : undefined
  const fake = E.knownFake(s, l)
  return (
    <article className="listing">
      <header><Logo id={l.company} /><div><h3>{l.title}</h3><p>{COMPANY[l.company].name}{l.referral && <mark>Referred</mark>}</p></div><b>{money(l.pay)}<small>/day</small></b></header>
      <p className="blurb">{l.blurb}</p>
      {friend && <p className={`insider${fake ? ' fake' : ''}`}><b>{friend.name}</b> works there: {fake ? '"That job is not real."' : '"Yes, we are really hiring."'}</p>}
      <ul className="reqs">
        {m.reqs.map((r) => <li key={r.skill} className={r.value >= 1 ? 'ok' : r.covered ? 'part' : ''}>{SKILLS[r.skill].name} {r.level}</li>)}
        <li className={m.trait ? 'ok' : ''}>{TRAITS[l.trait].name}</li><li className={m.tone ? 'ok' : ''}>{TONES[COMPANY[l.company].likes].name} tone</li>
      </ul>
      {!fake && <Why summary={<><b>{Math.round(chance * 100)}%</b> chance of a reply{s.ai && !friend && !l.referral ? ', if it is real' : ''}</>} unit="%" parts={E.replyParts(s, l, m.score).map((p) => ({ ...p, value: p.value * 100 }))} />}
      <footer><span><small>{left <= 0 ? 'Closes tonight' : `Closes in ${left} day${left > 1 ? 's' : ''}`}{repWord(s.rep[l.company] ?? 0) && `. ${repWord(s.rep[l.company] ?? 0)}`}</small></span>
        {!fake && <button className="corp-btn" aria-disabled={s.phase !== 'day' || (!s.applyCredit && s.slots <= 0)} disabled={s.phase !== 'day'} onClick={() => dispatch({ type: 'apply', listing: l.id })}>{s.phase === 'day' ? 'Quick Apply' : 'Apply by day'}{s.phase === 'day' && <small>{s.applyCredit ? 'Free' : '1 slot'}</small>}</button>}</footer>
    </article>
  )
}
const prepNote = (g: E.MiniGame) => `You did your homework. Expect ${g.kind === 'bot' ? `a bot. "${g.rounds[0].tell}", then an update` : g.kind === 'room' ? `three questions, and someone ${MOODS[g.rounds[0].mood].name.toLowerCase()} to begin with` : g.kind === 'star' ? `"${g.rounds[0].prompt}"` : 'three questions about the work itself'}.`
const STATUS: Record<Application['status'], string> = { sent: 'In review', interview: 'Interview', offer: 'Offer', rejected: 'Rejected', ghosted: 'No reply', declined: 'Closed', hired: 'Hired' }

const AppList = ({ apps }: { apps: Application[] }) => <ul className="applist">{apps.map((a) => <li key={a.listing.id}><span><b>{COMPANY[a.listing.company].name}</b><small>{a.note}</small></span><em className={a.status}>{STATUS[a.status]}</em></li>)}</ul>

export function Jobs({ run: s }: { run: RunState }) {
  const live = s.apps.filter((a) => a.status === 'offer' || a.status === 'interview')
  const waiting = s.apps.filter((a) => a.status === 'sent' || a.status === 'hired')
  // Anything that is over sinks to the bottom.
  const over = s.apps.filter((a) => ['rejected', 'ghosted', 'declined'].includes(a.status))
  const batch = E.applyBatch(s)
  const open = E.sendable(s).length
  const sorted = s.listings.map((l) => ({ l, score: E.resumeMatch(s, l).score })).sort((a, b) => E.replyChance(s, b.l, b.score) - E.replyChance(s, a.l, a.score))
  return (
    <div className="corp">
      <div className="corp-brand"><b>jobbly</b><span>Where careers go to load.</span></div>
      {live.map((a) => {
        const edge = E.interviewEdge(s, a)
        const open = E.interviewOpen(s, a)
        return (
          <article key={a.listing.id} className={`listing live ${a.status}`}>
            <header><Logo id={a.listing.company} /><div><h3>{a.listing.title}</h3><p>{COMPANY[a.listing.company].name}</p></div><b>{money(a.listing.pay)}<small>/day</small></b></header>
            {a.status === 'interview' ? (
              <>
                <p>{a.note}. {open ? (a.day === s.day ? 'Today is the last day to go.' : 'Go today or tomorrow.') : 'It opens tomorrow.'}</p>
                <Why summary={<>You bring <b>{edge.total}</b> of {edge.need} points. The interview adds up to {E.PLAY_POINTS}.</>} parts={edge.parts} />
                {a.prep ? <p className="stake">{prepNote(a.prep)}</p> : s.phase === 'night' && <button className="corp-btn ghost wide" aria-disabled={s.slots <= 0} onClick={() => dispatch({ type: 'prep', listing: a.listing.id })}>Prepare tonight (1 slot, +{E.PREP_POINTS} points)</button>}
                <button className="corp-btn wide" disabled={s.phase !== 'day' || !open} aria-disabled={s.slots <= 0} onClick={() => dispatch({ type: 'startInterview', listing: a.listing.id })}>{s.phase === 'day' ? 'Go to the interview (1 slot)' : 'Interviews are by day'}</button>
              </>
            ) : (
              <Offer run={s} app={a} />
            )}
          </article>
        )
      })}
      <h2>Open roles <small>{s.applyCredit ? `${s.applyCredit} free left` : `${batch} per slot`}</small></h2>
      {s.phase === 'day' && <p className="fine">{s.applyCredit ? `Your next ${s.applyCredit === 1 ? 'application is' : `${s.applyCredit} applications are`} free, today only.${E.freeSearch(s) ? ' Need more listings? Searching is free too.' : ''}` : `The next application costs 1 slot, and the ${batch === 2 ? 'one' : batch - 1} after it ${batch === 2 ? 'is' : 'are'} free.`}</p>}
      {s.ai && <button className="corp-btn ghost wide drafting" aria-pressed={s.drafting} aria-disabled={s.applyCredit > 0} onClick={() => dispatch({ type: 'toggleDrafting' })}><b>AI writing: {s.drafting ? 'on' : 'off'}</b><small>{s.applyCredit ? 'Finish this batch first' : `${E.DRAFT.batch} more per slot. Reply chance ${E.DRAFT.reply * 100}%, interviews ${E.DRAFT.interview}`}</small></button>}
      {s.phase === 'day' && open > 0 && E.freeSearch(s) && <button className="corp-btn ghost wide" onClick={() => dispatch({ type: 'browse' })}>Find more listings (free)</button>}
      {s.phase === 'day' && open > 1 && <button className="corp-btn wide" aria-disabled={!s.applyCredit && s.slots <= 0} onClick={() => dispatch({ type: 'applyBest' })}>Send the best {Math.min(open, s.applyCredit || batch)} {s.applyCredit ? '(free)' : open < batch ? `(1 slot, then ${batch - open} more free)` : '(1 slot)'}</button>}
      {sorted.length ? sorted.map(({ l }) => <ListingCard key={l.id} s={s} l={l} />) : (
        <div className="empty"><p>No listings left. 4,000 people got here first.</p>{s.phase === 'day' && <button className="corp-btn" onClick={() => dispatch({ type: 'browse' })}>Search again ({E.freeSearch(s) ? 'free' : '1 slot'})</button>}</div>
      )}
      {waiting.length > 0 && <><h2>Your applications</h2><AppList apps={waiting} /></>}
      {over.length > 0 && <><h2>Closed <small>{over.length}</small></h2><AppList apps={over.slice(0, 12)} /></>}
    </div>
  )
}

/** An offer: take it, take it as well, or swap the worst-paid job for it. */
function Offer({ run: s, app: a }: { run: RunState; app: Application }) {
  const jobs = E.jobsOf(s)
  const room = E.roomForJob(s)
  const worst = [...jobs].sort((x, y) => x.listing.pay - y.listing.pay)[0]
  const gap = worst ? a.listing.pay - worst.listing.pay : 0
  const accept = (quit?: number) => dispatch({ type: 'acceptOffer', listing: a.listing.id, quit })
  return (
    <>
      <p>They want you. The offer lasts until day {a.day}.{worst && (room
        ? ` You can work here too: it takes one more day slot, and ${E.JUGGLE.energy} energy a night.`
        : ` ${jobs.length} jobs is all your day can hold, so something has to go.`)}</p>
      {worst && <p className="fine">{E.companyName(worst.listing.company)} pays {money(worst.listing.pay)} a day, so this is {gap ? `${money(Math.abs(gap))} ${gap > 0 ? 'more' : 'less'}` : 'the same'}.</p>}
      <div className="row">
        {worst && <button className="corp-btn ghost" onClick={() => dispatch({ type: 'declineOffer', listing: a.listing.id })}>Turn down</button>}
        <button className="corp-btn ghost" disabled={a.haggled} onClick={() => dispatch({ type: 'haggle', listing: a.listing.id })}>{a.haggled ? 'You negotiated' : 'Negotiate'}</button>
        {room && <button className="corp-btn" onClick={() => accept()}>{worst ? 'Take this job too' : 'Accept'}</button>}
      </div>
      {worst && <button className={`corp-btn wide${room ? ' ghost' : ''}`} onClick={() => accept(worst.listing.id)}>Quit {E.companyName(worst.listing.company)} and switch</button>}
    </>
  )
}
