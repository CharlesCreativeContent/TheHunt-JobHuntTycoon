import { useLayoutEffect, useRef, useState, useId, memo } from 'react'
import { FRIEND } from '../../content'
import type { ThemeColors } from '../../economy/catalog'
import { Corporate } from './Corporate'
import { Home } from './Home'
import type { Face, Item, Look } from './Person'
import type { Time, Weather } from './parts'
import { Street } from './Street'

export type { Time, Weather } from './parts'
export type Place = 'couch' | 'studio' | 'flat' | 'loft' | 'cubicle' | 'office' | 'corner' | 'street'
export interface SceneProps {
  place: Place
  time: Time
  theme: ThemeColors
  look: Look
  friend?: string
  friendFace?: Face
  /** Someone else whose couch it is now, with the colors of their place. */
  host?: { name: string; look: number; rug: string; couch: string } | null
  /** Hides the friend, for example when you are alone in the room. */
  alone?: boolean
  mood?: Face
  item?: Item
  /** You are up and about instead of sitting. */
  standing?: boolean
  asleep?: boolean
  /** Stretched out on the couch. */
  lounging?: boolean
  /** Where you stand, if not in the usual spot, and how far you lean. */
  spot?: number
  lean?: number
  /** Faces the other way. */
  flip?: boolean
  weather?: Weather
  /** Things the room has collected. */
  notes?: number
  trophies?: number
  savings?: number
  rival?: { look: number; face: Face; bot?: boolean } | null
  team?: number[]
  /** Pixels covered at the top, kept clear of faces. */
  cover?: number
  /** Which part of the room to keep in view when it can't all fit. */
  still?: boolean
}
/** World units: the floor line is at y 206 and the picture always ends at y 270. Faces start at about y 62. */
const FACE_TOP = 62

/** Draws a place to fit its box exactly: nothing stretched, faces always below `cover`, extra wall and floor when there is room. */
export const Scene = memo(function Scene(p: SceneProps) {
  const box = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState({ w: 390, h: 260 })
  const id = useId().replace(/\W/g, '')
  useLayoutEffect(() => {
    const el = box.current!
    const read = () => { const r = el.getBoundingClientRect(); if (r.width && r.height) setSize((o) => (Math.abs(o.w - r.width) + Math.abs(o.h - r.height) < 1 ? o : { w: r.width, h: r.height })) }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const work = p.place === 'cubicle' || p.place === 'office' || p.place === 'corner'
  const unit = Math.max((270 - FACE_TOP) / Math.max(60, size.h - (p.cover ?? 0) - 6), 356 / size.w)
  const w = size.w * unit
  const h = size.h * unit
  const view = { left: 200 - w / 2, top: 270 - h, w, h }
  const night = p.time === 'night'
  const Place = p.place === 'street' ? Street : work ? Corporate : Home
  const glow = p.place === 'flat' || p.place === 'loft' ? 62 : 352
  return (
    <svg ref={box} className={`scene${p.still ? ' still' : ''}`} viewBox={`${view.left} ${view.top} ${w} ${h}`} role="img"
      aria-label={p.place === 'street' ? 'You, out in the city' : work ? 'Your desk at the office' : p.place === 'couch' ? `${p.host?.name ?? FRIEND[p.friend ?? 'sam'].name}'s living room` : 'Your own home'}
      style={{ ['--trim' as string]: work ? '#eef3f6' : p.theme.trim, ['--accent' as string]: p.theme.accent }}>
      <defs><radialGradient id={`${id}g`}><stop offset="0" stopColor="#ffdf8f" stopOpacity=".55" /><stop offset="1" stopColor="#ffdf8f" stopOpacity="0" /></radialGradient></defs>
      <Place {...p} view={view} />
      {night && p.place !== 'street' && <><rect x={view.left} y={view.top} width={w} height={h} fill="#15133f" opacity=".36" /><circle className="flicker" cx={glow} cy="96" r="150" fill={`url(#${id}g)`} /></>}
      {p.time === 'morning' && <rect x={view.left} y={view.top} width={w} height={h} fill="#ffb867" opacity=".13" />}
    </svg>
  )
})
export interface View { left: number; top: number; w: number; h: number }
