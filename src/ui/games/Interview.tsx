import { useEffect, useRef, useState } from 'react'
import { COMPANY, MOODS, STAR_LABELS, STYLES } from '../../content'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { onVisibility } from '../../platform/lifecycle'
import { Logo } from '../bits'
import { Icon } from '../Icon'
import { play } from '../../platform/audio'
import { Avatar, BotAvatar, type Face } from '../scenes/Person'
import { dispatch, useGame } from '../store'

const RULES = {
  bot: { name: 'Talk to the machine', text: 'The bot likes one kind of answer, and its label tells you what it was trained on. Court records? Give it proof. Watch for updates: they change what it wants.' },
  room: { name: 'Read the room', text: 'Watch how the interviewer acts, then pick the reply that suits their mood. Rushed or tired people want it short. Chatty or curious people want a story. Skeptics and worriers want proof. Visionaries and proud founders want the big picture.' },
  star: { name: 'Tell it straight', text: 'Put your story in order: Situation, Task, Action, Result. One card does not belong.' },
  group: { name: 'Group exercise', text: 'Four strangers, one whiteboard. They watch how you treat people, not who wins. Include others, build on ideas, and keep things moving.' },
  skill: { name: 'Skill check', text: 'Quick questions about the work itself.' },
}
const FACE: Record<string, Face> = { rushed: 'rushed', chatty: 'happy', skeptical: 'skeptical', visionary: 'visionary', tired: 'tired', curious: 'surprised', worried: 'sad', proud: 'happy' }

/** Counts down while `running`. Stops when the app is hidden. Calls `onEnd` once. */
function Timer({ seconds, running, onEnd }: { seconds: number; running: boolean; onEnd: () => void }) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    if (!running) return
    let shown = true
    const off = onVisibility((v) => { shown = v })
    const t = setInterval(() => { if (shown) setLeft((n) => { if (n <= 5.1 && n > 0.2 && n % 1 === 0) play('tick'); return Math.max(0, n - 0.25) }) }, 250)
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
  useEffect(() => { document.querySelector<HTMLElement>('.interview h1')?.focus() }, [])
  const next = (p: number) => {
    setPoints([...points, p])
    if (round + 1 < game.rounds.length) setRound(round + 1)
    else setStep('result')
  }
  const timed = !settings.untimed
  const [hints, setHints] = useState(iv.hints ?? 0)
  const [retry, setRetry] = useState(!!iv.retry)
  const help: Help = { hints, use: () => setHints(hints - 1), saves: !!iv.saves?.[round], retry, spend: () => setRetry(false) }
  const calm = Math.round(E.retryChance(s) * 100)
  const luck = Math.round(E.saveChance(s) * 100)
  const tough = s.difficulty === 'tough'
  return (
    <main className="minigame corp interview">
      <header><Logo id={iv.company} /><div><h1 tabIndex={-1}>{iv.title}</h1><p>{COMPANY[iv.company].name}</p></div>{step === 'play' && <span className="count">{round + 1}/{game.rounds.length}</span>}</header>
      {step === 'intro' && (
        <div className="iv-body">
          <div className="iv-face">{game.kind === 'bot' ? <BotAvatar size={132} bg="#d5deea" /> : <Avatar suit look={look} size={132} bg="#d5deea" />}<p>{iv.interviewer}</p></div>
          <p className="pitch">"{COMPANY[iv.company].pitch}"</p>
          <h2>{RULES[game.kind].name}</h2><p>{RULES[game.kind].text}</p>
          {(game.kind === 'room' || game.kind === 'bot') && 'blind' in game.rounds[0] && <p className="fine">{tough ? 'On Tough, nothing tells you what kind of answer each one is.' : 'You have done this before, so the answers are no longer labeled.'}</p>}
          {(game.kind === 'star' || game.kind === 'skill' || tough) && <p className="fine">{timed ? 'Each round is timed. You can turn timers off in Settings.' : 'Timers are off.'}</p>}
          {(hints > 0 || luck > 0 || calm > 0) && <p className="fine">{[hints > 0 && `People skill: ${hints} hint${hints > 1 ? 's' : ''} to use in there.`, luck > 0 && `Charm: ${luck}% chance to save a wrong answer.`, calm > 0 && `Composure: ${calm}% chance of one second try.`].filter(Boolean).join(' ')}</p>}
          <p className="stake">{edge.total + E.PLAY_POINTS < edge.need ? `You bring ${edge.total} points and they want ${edge.need}. Even a perfect interview falls short, but a near miss still teaches you something.` : edge.total >= edge.need ? `You bring ${edge.total} points and they want ${edge.need}. Just show up and be yourself.` : `You bring ${edge.total} points and they want ${edge.need}. Earn ${edge.need - edge.total} of ${E.PLAY_POINTS} in the room.`}</p>
          <button className="corp-btn wide" onClick={() => setStep('play')}>Sit down</button>
        </div>
      )}
      {step === 'play' && game.kind === 'bot' && <Bot key={round} help={help} r={game.rounds[round]} seconds={timed && tough ? 22 : 0} onDone={next} />}
      {step === 'play' && game.kind === 'room' && <Room key={round} help={help} r={game.rounds[round]} tough={tough} seconds={timed && tough ? 22 : 0} look={look} who={iv.interviewer} onDone={next} />}
      {step === 'play' && game.kind === 'group' && <Group key={round} help={help} r={game.rounds[round]} onDone={next} />}
      {step === 'play' && game.kind === 'star' && <Star key={round} help={help} r={game.rounds[round]} seconds={timed ? (tough ? 32 : 45) : 0} onDone={next} />}
      {step === 'play' && game.kind === 'skill' && <Quiz key={round} help={help} r={game.rounds[round]} seconds={timed ? (tough ? 24 : 35) : 0} onDone={next} />}
      {step === 'result' && (
        <div className="iv-body">
          <h2>How it adds up</h2>
          <ul className="tally"><li><span>How you did today</span><b>+{played}</b></li>{edge.parts.map((p) => <li key={p.label}><span>{p.label}{p.tip && played + edge.total < edge.need && <small>{p.tip}</small>}</span><b>{p.value > 0 ? '+' : ''}{p.value}</b></li>)}
            <li className="total"><span>Total</span><b>{played + edge.total}</b></li><li><span>They are looking for</span><b>{edge.need}</b></li></ul>
          {!!app?.lies && <p className="fine">You stretched {app.lies} claim{app.lies > 1 ? 's' : ''}. They may still check.</p>}
          <button className="corp-btn wide" onClick={() => dispatch({ type: 'finishInterview', score })}>Hear the decision</button>
        </div>
      )}
    </main>
  )
}

/** What People skill, charm, and composure do for you in a round. */
interface Help { hints: number; use: () => void; saves: boolean; retry: boolean; spend: () => void }
/** Answers ruled out so far, and the button that rules out another. */
function useHints(help: Help, values: number[], over: boolean) {
  const [out, setOut] = useState<number[]>([])
  const at = E.ruleOut(values, out)
  const button = help.hints > 0 && !over && at >= 0 && <HintButton n={help.hints} text="Rule one out" onUse={() => { help.use(); setOut([...out, at]); play('page') }} />
  const [calm, setCalm] = useState(false)
  /** Takes back a wrong answer, once an interview. */
  const again = (i: number) => {
    if (values[i] || help.saves || !help.retry) return false
    help.spend()
    setOut([...out, i])
    setCalm(true)
    play('bad')
    return true
  }
  const note = calm && !over && <p className="again" role="status">{AGAIN}</p>
  return { out, button, again, note }
}
const AGAIN = 'Not that. But you stayed calm, so you get one more try.'
const HintButton = ({ n, text, onUse }: { n: number; text: string; onUse: () => void }) => <button className="hint" onClick={onUse}><Icon name="search" size={18} /> {text} ({n} hint{n > 1 ? 's' : ''} left)</button>
const SAVED = 'Wrong answer, but your charm carried it. It counts as right.'

function Room({ help, r, tough, seconds, look, who, onDone }: { help: Help; r: E.RoomRound; tough: boolean; seconds: number; look: number; who: string; onDone: (p: number) => void }) {
  const [pick, setPick] = useState<E.Style | 'late' | null>(null)
  const over = !!pick
  const values = r.replies.map((x) => E.scoreReply(r.mood, x.style))
  const { out, button, again, note } = useHints(help, values, over)
  const raw = pick && pick !== 'late' ? E.scoreReply(r.mood, pick) : 0
  const saved = over && pick !== 'late' && !raw && help.saves
  const p = saved ? 1 : raw
  return (
    <div className="iv-body">
      {seconds > 0 && <Timer seconds={seconds} running={!over} onEnd={() => setPick((x) => x ?? 'late')} />}
      <div className="iv-face"><Avatar suit look={look} face={over && p === 1 ? 'happy' : tough && !over ? 'calm' : FACE[r.mood]} size={132} bg="#d5deea" /><p>{who.split(',')[0]} {r.tell}.</p></div>
      <p className="bubble">{r.question}</p>
      <div className="replies">
        {r.replies.map((x, i) => <button key={x.style} disabled={over || out.includes(i)} className={over ? (values[i] === 1 ? 'right' : x.style === pick ? (saved ? 'saved' : p ? 'okay' : 'wrong') : '') : out.includes(i) ? 'out' : ''} onClick={() => { if (again(i)) return; const v = values[i] || (help.saves ? 1 : 0); setPick(x.style); play(v === 1 ? 'good' : v ? 'tap' : 'bad') }}>{(!r.blind || over) && <small>{STYLES[x.style]}</small>}{x.text}</button>)}
      </div>
      {note}
      {button}
      {over && <div className="after" role="status"><p>{pick === 'late' ? 'You ran out of time.' : saved ? SAVED : p === 1 ? 'Perfect read.' : p ? 'Close enough.' : 'That did not land.'} The mood was {MOODS[r.mood].name.toLowerCase()}.</p><button className="corp-btn" autoFocus onClick={() => onDone(p)}>Next</button></div>}
    </div>
  )
}
function Bot({ help, r, seconds, onDone }: { help: Help; r: E.BotRound; seconds: number; onDone: (p: number) => void }) {
  const [pick, setPick] = useState<E.Style | 'late' | null>(null)
  const over = !!pick
  const values = r.replies.map((x) => E.scoreReply(r.mood, x.style))
  const { out, button, again, note } = useHints(help, values, over)
  const raw = pick && pick !== 'late' ? E.scoreReply(r.mood, pick) : 0
  const saved = over && pick !== 'late' && !raw && help.saves
  const p = saved ? 1 : raw
  return (
    <div className="iv-body">
      {seconds > 0 && <Timer seconds={seconds} running={!over} onEnd={() => setPick((x) => x ?? 'late')} />}
      <div className="iv-face"><BotAvatar face={!pick ? 'calm' : p === 1 ? 'happy' : p ? 'calm' : 'skeptical'} size={120} bg="#d5deea" /></div>
      <p className={`bot-label${r.updated ? ' new' : ''}`}><b>{r.updated ? 'Just updated to' : 'Version'} {r.version}</b><span>{r.tell}</span></p>
      <p className="bubble">{r.question}</p>
      <div className="replies">
        {r.replies.map((x, i) => <button key={x.style} disabled={over || out.includes(i)} className={over ? (values[i] === 1 ? 'right' : x.style === pick ? (saved ? 'saved' : p ? 'okay' : 'wrong') : '') : out.includes(i) ? 'out' : ''} onClick={() => { if (again(i)) return; const v = values[i] || (help.saves ? 1 : 0); setPick(x.style); play(v === 1 ? 'good' : v ? 'tap' : 'bad') }}>{(!r.blind || over) && <small>{STYLES[x.style]}</small>}{x.text}</button>)}
      </div>
      {note}
      {button}
      {over && <div className="after" role="status"><p>{pick === 'late' ? 'Timed out. It sent a survey.' : saved ? SAVED : p === 1 ? 'Human match: 98%.' : p ? 'Human match: 54%.' : 'Human match: 3%. It thinks you are a lamp.'} This version likes: {STYLES[MOODS[r.mood].best].toLowerCase()}.</p><button className="corp-btn" autoFocus onClick={() => onDone(p)}>Next</button></div>}
    </div>
  )
}
function Group({ help, r, onDone }: { help: Help; r: E.GroupRound; onDone: (p: number) => void }) {
  const [pick, setPick] = useState<number | null>(null)
  const values = r.replies.map((x) => x.value)
  const { out, button, again, note } = useHints(help, values, pick !== null)
  const saved = pick !== null && !values[pick] && help.saves
  const p = pick === null ? 0 : saved ? 1 : values[pick]
  return (
    <div className="iv-body">
      <div className="iv-crowd" aria-hidden="true">{[r.look + 31, r.look, r.look + 74].map((l, i) => <Avatar key={l} look={l} suit={i !== 1} face={i !== 1 ? (pick === null ? 'calm' : p === 1 ? 'happy' : 'skeptical') : pick === null ? 'rushed' : p === 1 ? 'happy' : p ? 'calm' : 'angry'} size={i === 1 ? 118 : 78} bg="#d5deea" />)}</div>
      <p className="speaker">{r.speaker}</p><p className="bubble">{r.line}</p>
      <div className="replies">{r.replies.map((x, i) => <button key={x.text} disabled={pick !== null || out.includes(i)} className={pick === null ? (out.includes(i) ? 'out' : '') : x.value === 1 ? 'right' : i === pick ? (saved ? 'saved' : p ? 'okay' : 'wrong') : ''} onClick={() => { if (again(i)) return; setPick(i); const v = x.value || (help.saves ? 1 : 0); play(v === 1 ? 'good' : v ? 'tap' : 'bad') }}>{x.text}</button>)}</div>
      {note}
      {button}
      {pick !== null && <div className="after" role="status"><p>{saved ? SAVED : p === 1 ? 'The room relaxes.' : p ? 'Polite nods.' : 'Somebody writes something down.'} {r.why}</p><button className="corp-btn" autoFocus onClick={() => onDone(p)}>Next</button></div>}
    </div>
  )
}
function Star({ help, r, seconds, onDone }: { help: Help; r: E.StarRound; seconds: number; onDone: (p: number) => void }) {
  const [order, setOrder] = useState<string[]>([])
  const [over, setOver] = useState(false)
  const keys = ['S', 'T', 'A', 'R']
  const [late, setLate] = useState(false)
  const [calm, setCalm] = useState(false)
  const raw = E.scoreStar(order)
  const saved = over && !late && raw < 1 && help.saves
  const p = saved ? 1 : raw
  // A hint keeps what is right so far, and puts the next card where it goes.
  const good = keys.findIndex((k, i) => order[i] !== k)
  const text = (part: string) => r.cards.find((c) => c.part === part)!.text
  return (
    <div className="iv-body">
      {seconds > 0 && <Timer seconds={seconds} running={!over} onEnd={() => { setLate(true); setOver(true) }} />}
      <p className="bubble">{r.prompt}</p>
      <ol className="slots">{keys.map((k, i) => <li key={k} className={over ? (order[i] === k ? 'right' : 'wrong') : ''}><b>{STAR_LABELS[k]}</b>{order[i] ? <button disabled={over} onClick={() => setOrder(order.filter((_, j) => j !== i))} aria-label={`Remove: ${text(order[i])}`}>{text(order[i])}</button> : <span>{over ? text(k) : 'Tap a card below'}</span>}</li>)}</ol>
      {!over && <div className="replies">{r.cards.filter((c) => !order.includes(c.part)).map((c) => <button key={c.part} disabled={order.length >= 4} onClick={() => setOrder([...order, c.part])}>{c.text}</button>)}</div>}
      {calm && !over && <p className="again" role="status">Out of order. But you stayed calm, so you get one more try.</p>}
      {!over && help.hints > 0 && good >= 0 && <HintButton n={help.hints} text="Place the next card" onUse={() => { help.use(); setOrder([...keys.slice(0, good + 1)]); play('page') }} />}
      {over ? <div className="after" role="status"><p>{saved ? 'Out of order, but your charm carried it. It counts as right.' : p === 1 ? 'A clean story, start to finish.' : `${p * 4} of 4 in the right place.`}</p><button className="corp-btn" autoFocus onClick={() => onDone(p)}>Next</button></div>
        : <button className="corp-btn wide" disabled={order.length < 4} onClick={() => { if (raw < 1 && !help.saves && help.retry) { help.spend(); setCalm(true); setOrder(keys.slice(0, good)); play('bad'); return } setOver(true); play(raw === 1 || help.saves ? 'good' : 'tap') }}>Tell the story</button>}
    </div>
  )
}
function Quiz({ help, r, seconds, onDone }: { help: Help; r: E.QuizRound; seconds: number; onDone: (p: number) => void }) {
  const [pick, setPick] = useState<number | null>(null)
  const over = pick !== null
  const { out, button, again, note } = useHints(help, r.options.map((_, i) => (i === r.answer ? 1 : 0)), over)
  const saved = over && pick !== -1 && pick !== r.answer && help.saves
  return (
    <div className="iv-body">
      {seconds > 0 && <Timer seconds={seconds} running={!over} onEnd={() => setPick((x) => x ?? -1)} />}
      <p className="bubble">{r.prompt}</p>
      {r.code && <pre>{r.code}</pre>}
      <div className="replies">{r.options.map((o, i) => <button key={o} disabled={over || out.includes(i)} className={over ? (i === r.answer ? 'right' : i === pick ? (saved ? 'saved' : 'wrong') : '') : out.includes(i) ? 'out' : ''} onClick={() => { if (again(i)) return; setPick(i); play(i === r.answer || help.saves ? 'good' : 'bad') }}>{o}</button>)}</div>
      {note}
      {button}
      {over && <div className="after" role="status"><p>{saved ? SAVED : pick === r.answer ? 'Right.' : pick === -1 ? 'Out of time.' : 'Not quite.'} {r.why}</p><button className="corp-btn" autoFocus onClick={() => onDone(pick === r.answer || saved ? 1 : 0)}>Next</button></div>}
    </div>
  )
}
