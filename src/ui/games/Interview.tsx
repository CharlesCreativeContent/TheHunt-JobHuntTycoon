import { useEffect, useRef, useState } from 'react'
import { COMPANY, MOODS, STAR_LABELS, STYLES } from '../../content'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { onVisibility } from '../../platform/lifecycle'
import { Avatar, type Face } from '../scenes/Person'
import { dispatch, useGame } from '../store'

const RULES = {
  room: { name: 'Read the room', text: 'Watch how the interviewer acts, then pick the reply that suits their mood. Rushed people want it short. Chatty people want a story. Skeptics want proof. Visionaries want the big picture.' },
  star: { name: 'Tell it straight', text: 'Put your story in order: Situation, Task, Action, Result. One card does not belong.' },
  skill: { name: 'Skill check', text: 'Three quick questions about the work itself.' },
}
const FACE: Record<string, Face> = { rushed: 'rushed', chatty: 'happy', skeptical: 'skeptical', visionary: 'visionary' }

/** Counts down while `running`. Stops when the app is hidden. Calls `onEnd` once. */
function Timer({ seconds, running, onEnd }: { seconds: number; running: boolean; onEnd: () => void }) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    if (!running) return
    let shown = true
    const off = onVisibility((v) => { shown = v })
    const t = setInterval(() => { if (shown) setLeft((n) => Math.max(0, n - 0.25)) }, 250)
    return () => { clearInterval(t); off() }
  }, [running])
  useEffect(() => { if (left === 0) end.current() }, [left === 0])
  return <div className={`timer${left < 8 ? ' low' : ''}`} role="timer" aria-label={`${Math.ceil(left)} seconds left`}><i style={{ width: `${(left / seconds) * 100}%` }} /></div>
}

export function Interview({ run: s }: { run: RunState }) {
  const iv = s.interview!
  const game = iv.game
  const { settings } = useGame()
  const [step, setStep] = useState<'intro' | 'play' | 'result'>('intro')
  const [round, setRound] = useState(0)
  const [points, setPoints] = useState<number[]>([])
  const score = points.length ? points.reduce((a, b) => a + b, 0) / game.rounds.length : 0
  const app = iv.target.type === 'job' ? s.apps.find((a) => a.listing.id === (iv.target as { listing: number }).listing) : undefined
  const edge = app ? E.interviewEdge(s, app) : E.promotionEdge(s, iv.target.type === 'hop')
  const played = Math.round(score * E.PLAY_POINTS)
  const look = iv.interviewer.length * 37 + iv.company.length * 5
  const next = (p: number) => {
    setPoints([...points, p])
    if (round + 1 < game.rounds.length) setRound(round + 1)
    else setStep('result')
  }
  const timed = !settings.untimed
  return (
    <main className="minigame corp interview">
      <header><span className="logo" style={{ background: COMPANY[iv.company].color }} aria-hidden="true">{COMPANY[iv.company].name[0]}</span><div><h1>{iv.title}</h1><p>{COMPANY[iv.company].name}</p></div>{step === 'play' && <span className="count">{round + 1}/{game.rounds.length}</span>}</header>
      {step === 'intro' && (
        <div className="iv-body">
          <div className="iv-face"><Avatar look={look} size={132} bg="#d5deea" /><p>{iv.interviewer}</p></div>
          <p className="pitch">"{COMPANY[iv.company].pitch}"</p>
          <h2>{RULES[game.kind].name}</h2><p>{RULES[game.kind].text}</p>
          {game.kind !== 'room' && <p className="fine">{timed ? 'Each round is timed. You can turn timers off in Settings.' : 'Timers are off.'}</p>}
          <button className="corp-btn wide" onClick={() => setStep('play')}>Sit down</button>
        </div>
      )}
      {step === 'play' && game.kind === 'room' && <Room key={round} r={game.rounds[round]} look={look} who={iv.interviewer} onDone={next} />}
      {step === 'play' && game.kind === 'star' && <Star key={round} r={game.rounds[round]} timed={timed} onDone={next} />}
      {step === 'play' && game.kind === 'skill' && <Quiz key={round} r={game.rounds[round]} timed={timed} onDone={next} />}
      {step === 'result' && (
        <div className="iv-body">
          <h2>How it adds up</h2>
          <ul className="tally"><li><span>How you did today</span><b>+{played}</b></li>{edge.parts.map((p) => <li key={p.label}><span>{p.label}</span><b>{p.value > 0 ? '+' : ''}{p.value}</b></li>)}
            <li className="total"><span>Total</span><b>{played + edge.total}</b></li><li><span>They are looking for</span><b>{edge.need}</b></li></ul>
          {!!app?.lies && <p className="fine">You stretched {app.lies} claim{app.lies > 1 ? 's' : ''}. They may still check.</p>}
          <button className="corp-btn wide" onClick={() => dispatch({ type: 'finishInterview', score })}>Hear the decision</button>
        </div>
      )}
    </main>
  )
}

function Room({ r, look, who, onDone }: { r: E.RoomRound; look: number; who: string; onDone: (p: number) => void }) {
  const [pick, setPick] = useState<E.Style | null>(null)
  const p = pick ? E.scoreReply(r.mood, pick) : 0
  return (
    <div className="iv-body">
      <div className="iv-face"><Avatar look={look} face={pick && p === 1 ? 'happy' : FACE[r.mood]} size={132} bg="#d5deea" /><p>{who.split(',')[0]} {r.tell}.</p></div>
      <p className="bubble">{r.question}</p>
      <div className="replies">
        {r.replies.map((x) => <button key={x.style} disabled={!!pick} className={pick ? (E.scoreReply(r.mood, x.style) === 1 ? 'right' : x.style === pick ? (p ? 'okay' : 'wrong') : '') : ''} onClick={() => setPick(x.style)}><small>{STYLES[x.style]}</small>{x.text}</button>)}
      </div>
      {pick && <div className="after" role="status"><p>{p === 1 ? 'Perfect read.' : p ? 'Close enough.' : 'That did not land.'} The mood was {MOODS[r.mood].name.toLowerCase()}.</p><button className="corp-btn" autoFocus onClick={() => onDone(p)}>Next</button></div>}
    </div>
  )
}
function Star({ r, timed, onDone }: { r: E.StarRound; timed: boolean; onDone: (p: number) => void }) {
  const [order, setOrder] = useState<string[]>([])
  const [over, setOver] = useState(false)
  const keys = ['S', 'T', 'A', 'R']
  const p = E.scoreStar(order)
  const text = (part: string) => r.cards.find((c) => c.part === part)!.text
  return (
    <div className="iv-body">
      {timed && <Timer seconds={45} running={!over} onEnd={() => setOver(true)} />}
      <p className="bubble">{r.prompt}</p>
      <ol className="slots">{keys.map((k, i) => <li key={k} className={over ? (order[i] === k ? 'right' : 'wrong') : ''}><b>{STAR_LABELS[k]}</b>{order[i] ? <button disabled={over} onClick={() => setOrder(order.filter((_, j) => j !== i))} aria-label={`Remove: ${text(order[i])}`}>{text(order[i])}</button> : <span>{over ? text(k) : 'Tap a card below'}</span>}</li>)}</ol>
      {!over && <div className="replies">{r.cards.filter((c) => !order.includes(c.part)).map((c) => <button key={c.part} disabled={order.length >= 4} onClick={() => setOrder([...order, c.part])}>{c.text}</button>)}</div>}
      {over ? <div className="after" role="status"><p>{p === 1 ? 'A clean story, start to finish.' : `${p * 4} of 4 in the right place.`}</p><button className="corp-btn" autoFocus onClick={() => onDone(p)}>Next</button></div>
        : <button className="corp-btn wide" disabled={order.length < 4} onClick={() => setOver(true)}>Tell the story</button>}
    </div>
  )
}
function Quiz({ r, timed, onDone }: { r: E.QuizRound; timed: boolean; onDone: (p: number) => void }) {
  const [pick, setPick] = useState<number | null>(null)
  const over = pick !== null
  return (
    <div className="iv-body">
      {timed && <Timer seconds={35} running={!over} onEnd={() => setPick((x) => x ?? -1)} />}
      <p className="bubble">{r.prompt}</p>
      {r.code && <pre>{r.code}</pre>}
      <div className="replies">{r.options.map((o, i) => <button key={o} disabled={over} className={over ? (i === r.answer ? 'right' : i === pick ? 'wrong' : '') : ''} onClick={() => setPick(i)}>{o}</button>)}</div>
      {over && <div className="after" role="status"><p>{pick === r.answer ? 'Right.' : pick === -1 ? 'Out of time.' : 'Not quite.'} {r.why}</p><button className="corp-btn" autoFocus onClick={() => onDone(pick === r.answer ? 1 : 0)}>Next</button></div>}
    </div>
  )
}
