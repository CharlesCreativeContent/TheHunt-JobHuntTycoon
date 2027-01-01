import { useEffect, useRef, type ReactNode } from 'react'
import { onBack } from '../platform/lifecycle'
import { Icon } from './Icon'

export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

export function Meter({ label, value, max = 100, tone = 'teal', mark }: { label: string; value: number; max?: number; tone?: 'teal' | 'gold' | 'rose' | 'violet'; mark?: number }) {
  return (
    <div className={`meter ${tone}`} role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max}>
      <span className="meter-row"><span>{label}</span><b>{Math.round(value)}{max !== 100 ? `/${max}` : ''}</b></span>
      <span className="meter-track"><i style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />{mark !== undefined && <em style={{ left: `${mark}%` }} />}</span>
    </div>
  )
}

/** An action that costs a time slot. It stays clickable when dimmed, so the game can say why it won't work. */
export function ActionCard({ icon, title, cost, text, dim, hot, onClick }: { icon: string; title: string; cost?: string; text: string; dim?: boolean; hot?: boolean; onClick: () => void }) {
  return (
    <button className={`action${dim ? ' dim' : ''}${hot ? ' hot' : ''}`} onClick={onClick}>
      <span className="action-icon"><Icon name={icon} size={24} /></span>
      <span className="action-body"><b>{title}</b><span>{text}</span>{cost && <small>{cost}</small>}</span>
    </button>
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
export const Pips = ({ left, total }: { left: number; total: number }) => (
  <span className="pips" role="img" aria-label={`${left} of ${total} time slots left`}>{Array.from({ length: total }, (_, i) => <i key={i} className={i < left ? 'on' : ''} />)}</span>
)
