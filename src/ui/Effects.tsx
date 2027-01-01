import { useEffect, useRef, useState } from 'react'
import { endMoment, nextBadge, useFx } from './fx'
import { Avatar } from './scenes/Person'
import { useGame } from './store'

/** Everything that floats above the screens: gains, achievements, and big moments. */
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
    const a = setTimeout(() => setReady(true), 500)
    const b = setTimeout(endMoment, 5200)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [m?.id])
  // Achievements wait for a big moment to finish, then show one at a time.
  const badge = m ? undefined : fx.badges[0]
  useEffect(() => {
    if (!badge) return
    const t = setTimeout(nextBadge, 3400)
    return () => clearTimeout(t)
  }, [badge])
  return (
    <>
      <div className="floats" aria-hidden="true">{fx.floats.map((f) => <b key={f.id} className={f.tone} style={{ left: f.x, top: f.y }}>{f.text}</b>)}</div>
      {badge && <p className="badge-pop" role="status" key={badge}><span>Achievement</span>{badge}</p>}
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
