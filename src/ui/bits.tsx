import { useEffect, useRef, useState, type ReactNode } from 'react'
import { COMPANY } from '../content'
import { onBack } from '../platform/lifecycle'
import { calm, pace } from './comfort'
import { Icon } from './Icon'

export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

/** How much a value just changed by, for about a second. Changes close together add up. */
export function useChange(value: number): number {
  const before = useRef(value)
  const [by, setBy] = useState(0)
  useEffect(() => {
    const d = Math.round(value) - Math.round(before.current)
    before.current = value
    if (d) setBy((x) => x + d)
  }, [value])
  useEffect(() => {
    if (!by) return
    const t = setTimeout(() => setBy(0), 1300)
    return () => clearTimeout(t)
  }, [by])
  return by
}
/** A number that counts to its new value. Screen readers get the final value only. */
export function Count({ value, format = (n) => String(Math.round(n)), gain }: { value: number; format?: (n: number) => string; /** Shows each change for a moment before the new total. */ gain?: (by: number) => string }) {
  const change = useChange(value)
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const a = from.current
    if (a === value) return
    if (calm()) { from.current = value; setShown(value); return }
    const t0 = performance.now()
    let id = 0
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / pace(550))
      from.current = a + (value - a) * (1 - (1 - k) ** 3)
      if (k === 1) from.current = value
      setShown(from.current)
      if (k < 1) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [value])
  return <><span aria-hidden="true" className={gain && change ? `gain ${change > 0 ? 'up' : 'down'}` : undefined}>{gain && change ? gain(change) : format(shown)}</span><span className="sr">{format(value)}</span></>
}
const MARKS = ['M10 30V10h9v20ZM21 30V18h9v12Z', 'M20 8l12 22H8Z', 'M20 9a11 11 0 1 0 11 11h-6a5 5 0 1 1-5-5Z', 'M9 10h22v6H23v15h-6V16H9Z', 'M20 8l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z', 'M8 22q6-14 12 0t12 0v6H8Z', 'M10 10h9v9h-9ZM21 21h9v9h-9ZM21 10h9v9h-9Z', 'M20 31C4 20 12 6 20 15c8-9 16 5 0 16Z']
export function Logo({ id }: { id: string }) {
  const n = [...id].reduce((t, c) => t + c.charCodeAt(0), 0)
  return <svg className="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill={COMPANY[id].color} /><path d="M0 40 40 0v40Z" fill="#000" opacity=".13" /><path d={MARKS[n % MARKS.length]} fill="#fff" /></svg>
}

export function Meter({ label, value, max = 100, tone = 'teal', mark, unit, lowIsGood }: { label: string; value: number; unit?: string; max?: number; tone?: 'teal' | 'gold' | 'rose' | 'violet'; mark?: number; lowIsGood?: boolean }) {
  const by = useChange(value)
  return (
    <div className={`meter ${tone}`} role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max}>
      <span className="meter-row"><span className={by ? `gain ${by > 0 === !lowIsGood ? 'up' : 'down'}` : undefined}>{by ? `${by > 0 ? '+' : ''}${by}` : label}</span><b><Count value={value} />{unit ?? (max !== 100 ? `/${max}` : '')}</b></span>
      <span className="meter-track"><i style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />{mark !== undefined && <em style={{ left: `${mark}%` }} />}</span>
    </div>
  )
}

/** An action that costs a time slot. It stays clickable when dimmed, so the game can say why it won't work. */
export function ActionCard({ icon, title, cost, text, dim, hot, coach, onClick }: { coach?: string; icon: string; title: string; cost?: string; text: string; dim?: boolean; hot?: boolean; onClick: () => void }) {
  return (
    <button data-coach={coach} className={`action${dim ? ' dim' : ''}${hot ? ' hot' : ''}`} onClick={onClick}>
      <span className="action-icon"><Icon name={icon} size={24} /></span>
      <span className="action-body"><b>{title}</b><span>{text}</span>{cost && <small>{cost}</small>}</span>
    </button>
  )
}

/** A number with its reasons behind it. Tap to open. */
export function Why({ summary, parts, unit = '' }: { summary: ReactNode; parts: { label: string; value: number; tip?: string }[]; unit?: string }) {
  return (
    <details className="why">
      <summary><span>{summary}</span></summary>
      <ul>{parts.map((p) => <li key={p.label}><span>{p.label}{p.tip && <small>{p.tip}</small>}</span><b>{p.value > 0 ? '+' : ''}{Math.round(p.value)}{unit}</b></li>)}</ul>
    </details>
  )
}
export function Sheet({ title, children, onClose, tone = '' }: { title: string; children: ReactNode; onClose?: () => void; tone?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
    d.querySelector('h2')?.focus()
    return onBack(() => (close.current?.(), true))
  }, [])
  return (
    <dialog ref={ref} className={`sheet ${tone}`} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose?.() }}>
      <h2 tabIndex={-1}>{title}</h2>
      {children}
    </dialog>
  )
}

export function Page({ title, onBack: back, children, aside }: { title: string; onBack: () => void; children: ReactNode; aside?: ReactNode }) {
  const fn = useRef(back)
  fn.current = back
  useEffect(() => onBack(() => (fn.current(), true)), [])
  return (
    <main className="page">
      <header className="page-head"><button className="icon-btn" onClick={back} aria-label="Back"><Icon name="back" /></button><h1>{title}</h1>{aside}</header>
      <div className="page-body">{children}</div>
    </main>
  )
}
export const Pips = ({ left, total, what = 'time slots' }: { left: number; total: number; what?: string }) => (
  <span className="pips" role="img" aria-label={`${left} of ${total} ${what} left`}>{Array.from({ length: total }, (_, i) => <i key={i} className={i < left ? 'on' : ''} />)}</span>
)
