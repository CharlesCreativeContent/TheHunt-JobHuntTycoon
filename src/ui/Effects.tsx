import { useEffect, useRef, useState } from 'react'
import { onUpdate } from '../platform/lifecycle'
import { pace } from './comfort'
import { endMessage, endMoment, nextBadge, useFx } from './fx'
import { Icon } from './Icon'
import { Avatar } from './scenes/Person'
import { useGame } from './store'

/**
 * The one place for messages. It sits over the floor of the scene, where it can't cover a button, an answer, or a face.
 * Results of an action show at once. Achievements queue, and wait while a big moment or a mini-game is on screen.
 */
export function Messages({ calm = true }: { /** False in the middle of a day, when an update must not interrupt. */ calm?: boolean }) {
  const fx = useFx()
  const [update, setUpdate] = useState(false)
  useEffect(() => onUpdate(() => setUpdate(true)), [])
  const m = fx.moment ? null : fx.message
  const badge = fx.moment || m ? undefined : fx.badges[0]
  useEffect(() => {
    if (!m) return
    const t = setTimeout(() => endMessage(m.id), Math.max(3800, m.text.length * 65))
    return () => clearTimeout(t)
  }, [m])
  useEffect(() => {
    if (!badge) return
    const t = setTimeout(nextBadge, 3400)
    return () => clearTimeout(t)
  }, [badge])
  return (
    <div className="messages" role="status" aria-live="polite">
      {m ? <p key={m.id} className={`message ${m.tone}`}>{m.text}</p>
        : badge ? <p key={badge} className="message badge"><Icon name="star" /><span><span>Achievement: </span>{badge}</span></p>
          : update && calm ? <p className="message">New version ready. <button onClick={() => location.reload()}>Update</button></p> : null}
    </div>
  )
}
/** Full-screen moments: an offer, a job, a promotion. */
export function Effects() {
  const fx = useFx()
  const g = useGame()
  const m = fx.moment
  const [ready, setReady] = useState(false)
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!m) return
    setReady(false)
    // A modal dialog, so it opens above any sheet that appeared at the same time.
    if (!box.current?.open) box.current?.showModal()
    // A short pause, so the tap that caused it can't also dismiss it.
    const a = setTimeout(() => setReady(true), pace(500))
    const b = setTimeout(endMoment, pace(5200))
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [m?.id])
  return (
    <>
      {m && (
        <dialog ref={box} className={`moment ${m.kind}`} key={m.id} aria-label={m.title} onClick={() => ready && endMoment()} onCancel={(e) => { e.preventDefault(); endMoment() }}>
          <span className="rays" aria-hidden="true" />
          <span className="confetti" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i % 7) * 0.12}s`, background: ['#ffd166', '#ef6f6c', '#7ee0c9', '#fff'][i % 4] }} />)}</span>
          <span className="moment-body"><Avatar look={g.settings.look} face="happy" size={150} bg="#fff4d6" suit={m.kind === 'promotion'} /><strong>{m.title}</strong><span>{m.text}</span><button onClick={() => ready && endMoment()}>Continue</button></span>
        </dialog>
      )}
    </>
  )
}
