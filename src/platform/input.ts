import { unlock } from './audio'
import { goBack } from './lifecycle'

/**
 * Keyboard and controller play. Nothing here knows the screens: it moves focus between the controls that are
 * visible, and presses them. Arrow keys or the stick move, and the closest control in that direction wins.
 */
type Way = 'up' | 'down' | 'left' | 'right'
const CONTROLS = 'button:not(:disabled), summary, input:not(:disabled), textarea, a[href]'
const SCROLLERS = '.panel, .sheet, .ending'
let last: DOMRect | null = null

const layer = (): ParentNode => [...document.querySelectorAll('dialog[open]')].at(-1) ?? document
const shown = (e: Element) => {
  const r = e.getBoundingClientRect()
  return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('details:not([open]) > :not(summary)')
}
const controls = () => [...layer().querySelectorAll<HTMLElement>(CONTROLS)].filter(shown)
/** The control focus is on, or null when it is on a heading or nothing at all. */
const current = () => {
  const e = document.activeElement as HTMLElement | null
  return e && e !== document.body && layer().contains(e) ? e : null
}
/** False for a control that has scrolled out of its own panel. */
function inView(e: Element) {
  const box = e.closest(SCROLLERS)?.getBoundingClientRect()
  const r = e.getBoundingClientRect()
  const y = (r.top + r.bottom) / 2
  return !box || (y > box.top && y < box.bottom)
}
function focus(e: HTMLElement) {
  e.focus({ preventScroll: true })
  e.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  last = e.getBoundingClientRect()
}
/** Where to begin when nothing has focus: near the last control, or else the main button. */
function begin() {
  const list = controls().filter(inView)
  if (!list.length) return
  const middle = (r: DOMRect) => [(r.left + r.right) / 2, (r.top + r.bottom) / 2]
  if (!last) return focus(list.find((e) => e.matches('.primary')) ?? list.find((e) => e.closest('.panel')) ?? list[0])
  const [x, y] = middle(last)
  const far = (e: Element) => { const [a, b] = middle(e.getBoundingClientRect()); return Math.hypot(a - x, b - y) }
  focus(list.reduce((a, b) => (far(b) < far(a) ? b : a)))
}
function nearest(from: DOMRect, list: HTMLElement[], way: Way) {
  const across = way === 'left' || way === 'right'
  const sign = way === 'down' || way === 'right' ? 1 : -1
  let best: HTMLElement | null = null
  let low = Infinity
  for (const e of list) {
    const r = e.getBoundingClientRect()
    const [a0, a1, b0, b1] = across ? [from.left, from.right, r.left, r.right] : [from.top, from.bottom, r.top, r.bottom]
    const [c0, c1, d0, d1] = across ? [from.top, from.bottom, r.top, r.bottom] : [from.left, from.right, r.left, r.right]
    if ((b0 + b1 - a0 - a1) * sign <= 2) continue
    const ahead = Math.max(0, sign > 0 ? b0 - a1 : a0 - b1)
    const aside = Math.max(0, d0 - c1, c0 - d1)
    // Sideways moves must stay in the same row, or focus jumps around the screen.
    if (across && aside > 0) continue
    const score = ahead + aside * 2.5 + Math.abs(d0 + d1 - c0 - c1) * 0.05 + Math.abs(b0 + b1 - a0 - a1) * 0.01
    if (score < low) { low = score; best = e }
  }
  return best
}
export function move(way: Way) {
  const e = current()
  if (!e) return begin()
  const from = e.getBoundingClientRect()
  const list = controls().filter((x) => x !== e)
  const home = e.closest(SCROLLERS)
  // Inside a list that scrolls, stay in it until its end, even if something outside is closer.
  const to = (home && nearest(from, list.filter((x) => x.closest(SCROLLERS) === home), way)) ?? nearest(from, list.filter(inView), way)
  if (to) focus(to)
  else if (way === 'up' || way === 'down') home?.scrollBy({ top: way === 'up' ? -140 : 140 })
}
/** Presses the focused control. From a heading, it presses the only button or moves to the first. */
function press() {
  const e = current()
  if (e?.matches(CONTROLS)) return e.click()
  const list = controls()
  if (list.length === 1) list[0].click()
  else begin()
}
function back() {
  const top = layer()
  if (top instanceof HTMLDialogElement) top.dispatchEvent(new Event('cancel', { cancelable: true }))
  else if (!goBack()) document.querySelector<HTMLElement>('.dock nav button')?.click()
}
const open = () => layer() !== document
function tab(by: 1 | -1) {
  if (open()) return
  const list = [...document.querySelectorAll<HTMLElement>('.dock nav button')]
  const at = list.findIndex((b) => b.hasAttribute('aria-current'))
  const to = list[(at + by + list.length) % list.length]
  if (to) { to.click(); focus(to) }
}
const finish = () => { if (!open()) document.querySelector<HTMLElement>('.dock .next')?.click() }
const options = () => { if (!open()) document.querySelector<HTMLElement>('[aria-label="Settings"], .to-settings')?.click() }
const using = (kind: 'touch' | 'keys' | 'pad') => { document.documentElement.dataset.input = kind }

const KEYS: Record<string, () => void> = {
  ArrowUp: () => move('up'), ArrowDown: () => move('down'), ArrowLeft: () => move('left'), ArrowRight: () => move('right'),
  q: () => tab(-1), e: () => tab(1), n: finish, o: options,
}
function onKey(ev: KeyboardEvent) {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing) return
  const at = document.activeElement as HTMLInputElement | null
  if (at?.matches('textarea')) { if (ev.key === 'Escape') at.blur(); return }
  using('keys')
  const side = ev.key === 'ArrowLeft' || ev.key === 'ArrowRight'
  // Sliders and choices within a group already use left and right.
  if (side && at?.matches('[type=range], [type=radio]')) return
  if (ev.key === 'Escape') { if (!open()) { ev.preventDefault(); back() } return }
  if (ev.key === 'Enter' && !current()?.matches(CONTROLS)) { ev.preventDefault(); return press() }
  if (/^[1-9]$/.test(ev.key)) {
    const answer = [...layer().querySelectorAll<HTMLElement>('.choices button, .replies button')].filter(shown)[Number(ev.key) - 1]
    if (answer && !ev.repeat) answer.click()
    return
  }
  const act = KEYS[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key]
  if (!act || (ev.repeat && ev.key.length === 1)) return
  ev.preventDefault()
  act()
}

/** Standard controller layout: what each button does. */
const PAD: Record<number, () => void> = { 0: press, 1: back, 3: finish, 4: () => tab(-1), 5: () => tab(1), 9: options }
const WAYS: [Way, number, number, number][] = [['up', 12, 1, -1], ['down', 13, 1, 1], ['left', 14, 0, -1], ['right', 15, 0, 1]]
const held = new Map<string, number>()
let polling = false
/** True on the first frame of a press, then again while it is held if it repeats. */
function fires(key: string, on: boolean, t: number, repeat = false) {
  if (!on) { held.delete(key); return false }
  const next = held.get(key)
  if (next === undefined) { held.set(key, t + 380); return true }
  if (!repeat || t < next) return false
  held.set(key, t + 130)
  return true
}
function steer(way: Way) {
  const e = document.activeElement
  if (e instanceof HTMLInputElement && e.type === 'range' && (way === 'left' || way === 'right')) {
    if (way === 'right') e.stepUp()
    else e.stepDown()
    e.dispatchEvent(new Event('input', { bubbles: true }))
  } else move(way)
}
function poll(t: number) {
  const pads = navigator.getGamepads().filter((p) => p?.connected) as Gamepad[]
  if (!pads.length) { polling = false; held.clear(); return }
  for (const p of pads) {
    const wake = () => { using('pad'); unlock() }
    for (const b in PAD) if (fires(`${p.index}b${b}`, !!p.buttons[b]?.pressed, t)) { wake(); PAD[b]() }
    for (const [way, button, axis, sign] of WAYS)
      if (fires(`${p.index}${way}`, !!p.buttons[button]?.pressed || (p.axes[axis] ?? 0) * sign > 0.55, t, true)) { wake(); steer(way) }
    const y = p.axes[3] ?? 0
    if (Math.abs(y) > 0.25) ([...layer().querySelectorAll(SCROLLERS)].at(-1) ?? (layer() === document ? document.scrollingElement : layer() as Element))?.scrollBy(0, y * 14)
  }
  requestAnimationFrame(poll)
}
export function startInput() {
  using('touch')
  addEventListener('keydown', onKey)
  // After the tap, because the key hints that go away with it would move buttons from under the finger.
  addEventListener('pointerup', () => setTimeout(() => using('touch')), { passive: true })
  addEventListener('focusin', (e) => { const el = e.target as HTMLElement; if (el.matches(CONTROLS)) last = el.getBoundingClientRect() })
  addEventListener('gamepadconnected', () => { if (!polling) { polling = true; requestAnimationFrame(poll) } })
}
