import type { ReactNode } from 'react'

export interface Look { skin: number; hair: number; style: number; outfit: number; glasses: number }
export const SKIN = ['#f9d7b5', '#f0bd94', '#dba273', '#b97a4d', '#8c5635', '#5f3c29']
export const HAIR = ['#2b2230', '#5a3322', '#a04a26', '#d9a441', '#9a9ca8', '#3f4a8c', '#a83e63', '#2f7a6a']
export const STYLES = ['Short', 'Long', 'Curls', 'Bun', 'Fade', 'Afro', 'Ponytail', 'Headscarf', 'Shaved']
export const OUTFITS: { name: string; color: string; kind: 'hoodie' | 'shirt' | 'sweater' }[] = [
  { name: 'Orange hoodie', color: '#e2703a', kind: 'hoodie' }, { name: 'Teal hoodie', color: '#2f8580', kind: 'hoodie' },
  { name: 'Mustard sweater', color: '#d99a2b', kind: 'sweater' }, { name: 'Plum sweater', color: '#8a4a80', kind: 'sweater' },
  { name: 'Denim shirt', color: '#4a6fa5', kind: 'shirt' }, { name: 'Red shirt', color: '#c2453d', kind: 'shirt' },
  { name: 'Green shirt', color: '#56804a', kind: 'shirt' }, { name: 'Gray hoodie', color: '#6d7488', kind: 'hoodie' },
]
export const GLASSES = ['None', 'Round', 'Square']
export const DEFAULT_LOOK: Look = { skin: 2, hair: 1, style: 0, outfit: 0, glasses: 0 }
const at = <T,>(list: T[], n: number) => list[((n % list.length) + list.length) % list.length]

/** Everyone else gets a look from a number, so saves only need to keep the number. */
export const lookFrom = (n: number): Look => ({
  skin: n % SKIN.length, hair: (n >> 2) % HAIR.length, style: (n * 7 + (n >> 3)) % STYLES.length, outfit: (n >> 1) % OUTFITS.length, glasses: n % 7 === 2 ? 1 : n % 11 === 4 ? 2 : 0,
})
export const FRIEND_LOOK: Record<string, Look> = {
  sam: { skin: 1, hair: 2, style: 2, outfit: 1, glasses: 1 }, marisol: { skin: 3, hair: 0, style: 6, outfit: 3, glasses: 0 },
  otis: { skin: 5, hair: 4, style: 4, outfit: 4, glasses: 0 }, june: { skin: 0, hair: 4, style: 3, outfit: 6, glasses: 2 }, theo: { skin: 4, hair: 0, style: 5, outfit: 2, glasses: 0 },
}

export type Face = 'calm' | 'happy' | 'skeptical' | 'rushed' | 'tired' | 'visionary' | 'sad' | 'surprised' | 'angry'
const INK = '#2b2230'
const MOUTH: Record<Face, string> = {
  calm: 'M-6 17q6 4 12 0', happy: 'M-9 15q9 12 18 0Z', skeptical: 'M-6 19q7-4 12-1', rushed: 'M-5 18h10', tired: 'M-5 19q5-3 10 0', visionary: 'M-9 15q9 9 18 0', sad: 'M-6 20q6-6 12 0', surprised: 'M-4 18a4 5 0 1 0 8 0a4 5 0 1 0-8 0Z', angry: 'M-7 20q7-5 14 0',
}
const BROW: Record<Face, [string, string]> = {
  calm: ['M-15-7q5-3 9-1', 'M6-8q5-2 9 1'], happy: ['M-15-9q5-4 9-1', 'M6-10q5-3 9 1'], skeptical: ['M-15-5l9 0', 'M6-12q5-4 10 1'], rushed: ['M-15-9l9 3', 'M15-9l-9 3'],
  tired: ['M-15-5l9-2', 'M15-5l-9-2'], visionary: ['M-16-12q5-4 10-1', 'M6-13q5-3 10 1'], sad: ['M-15-5l9-4', 'M15-5l-9-4'], surprised: ['M-15-12q5-4 9-1', 'M6-13q5-3 9 1'], angry: ['M-15-9l10 5', 'M15-9l-10 5'],
}
const BACK: Record<number, string> = {
  1: 'M-27 0C-33-38 33-38 27 0c4 16 3 30-1 38h-52c-4-8-5-22-1-38Z',
  5: 'M0-46a36 34 0 0 1 36 34c0 20-10 28-20 30h-32c-10-2-20-10-20-30a36 34 0 0 1 36-34Z',
  6: 'M14-24c20-8 32 8 24 28-4 10-2 16 2 20-16 2-22-10-18-24 2-10 0-16-8-24Z',
  7: 'M0-36c22 0 32 16 31 36 0 18 3 30 8 42h-78c5-12 8-24 8-42-1-20 9-36 31-36Z',
}
const FRONT: Record<number, string> = {
  0: 'M-25 1C-32-40 32-42 25 1c-1-8-4-14-9-17-11 5-21 4-31-2-6 4-9 11-10 19Z',
  1: 'M-25 4C-31-40 31-40 25 4 22-10 10-17-4-21-7-12-18-8-25 4Z',
  3: 'M-25 1C-29-38 29-38 25 1 22-12 12-18 0-18S-22-12-25 1Z',
  4: 'M-24-3C-26-22-24-35-16-36h32c8 1 10 14 8 33-2-5-3-9-5-12h-38c-2 3-3 7-5 12Z',
  5: 'M-25-2C-25-30 25-30 25-2 20-13 12-17 0-17S-20-13-25-2Z',
  6: 'M-25 1C-31-38 31-38 25 1 18-14 2-16-12-20-16-10-21-6-25 1Z',
  7: 'M0-33c20 0 29 14 27 34-1 16-6 26-12 32 6-10 7-22 6-30C19-12 12-19 0-19S-19-12-21 3c-1 8 0 20 6 30-6-6-11-16-12-32-2-20 7-34 27-34Z',
}

/** A head, drawn around 0,0 with a radius of about 25. */
export function Head({ look, face = 'calm', asleep }: { look: Look; face?: Face; asleep?: boolean }) {
  const skin = at(SKIN, look.skin)
  const hair = at(HAIR, look.hair)
  const wide = face === 'visionary' || face === 'surprised'
  return (
    <g>
      {BACK[look.style] && <><path d={BACK[look.style]} fill={hair} />{look.style !== 5 && <path d={BACK[look.style]} fill="#000" opacity=".18" />}</>}
      {look.style === 2 && [[-24, -6], [24, -6], [-26, 6], [26, 6]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="9" fill={hair} />)}
      {look.style === 3 && <><circle cx="0" cy="-35" r="12" fill={hair} /><path d="M-8-38q8-7 15 0" stroke="#fff" opacity=".2" strokeWidth="3" fill="none" strokeLinecap="round" /></>}
      <ellipse cx="-24" cy="5" rx="5" ry="6" fill={skin} /><ellipse cx="24" cy="5" rx="5" ry="6" fill={skin} /><ellipse cx="24" cy="5" rx="5" ry="6" fill="#5a1f2b" opacity=".13" />
      <path data-face="" d="M-23-6C-23-31 23-31 23-6V7C23 22 11 30 0 30S-23 22-23 7Z" fill={skin} />
      <path d="M23-6V7C23 22 11 30 0 30 11 26 17 16 17 5S17-15 13-22C20-18 23-12 23-6Z" fill="#5a1f2b" opacity=".13" />
      <circle cx="-14" cy="12" r="5" fill="#e0565b" opacity={face === 'happy' ? 0.3 : 0.16} /><circle cx="13" cy="12" r="5" fill="#e0565b" opacity={face === 'happy' ? 0.3 : 0.16} />
      {FRONT[look.style] && <path d={FRONT[look.style]} fill={hair} />}
      {look.style === 2 && [[-20, -14, 9], [-11, -22, 10], [1, -25, 11], [13, -21, 10], [21, -13, 9]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={hair} />)}
      {look.style === 8 && <path d="M-23-6C-23-31 23-31 23-6 18-17 10-21 0-21S-18-17-23-6Z" fill={hair} opacity=".28" />}
      {look.style !== 8 && <path d={look.style === 2 ? 'M-14-28q5-4 10-2' : 'M-16-23q7-7 17-7'} stroke="#fff" opacity=".24" strokeWidth="3.4" strokeLinecap="round" fill="none" />}
      <path d="M1 5q4 5-1 6" stroke="#5a1f2b" opacity=".45" strokeWidth="2" strokeLinecap="round" fill="none" />
      <g stroke={INK} strokeWidth="2.400" strokeLinecap="round" fill="none"><path d={BROW[face][0]} /><path d={BROW[face][1]} /></g>
      {asleep ? <path d="M-14 3q4 3 8 0M6 3q4 3 8 0" stroke={INK} strokeWidth="2.400" strokeLinecap="round" fill="none" /> : (
        <g className="blink"><g className="glance-about">
          <ellipse cx="-10" cy="2.500" rx={wide ? 3.7 : 3} ry={face === 'tired' ? 2.2 : wide ? 4.7 : 3.9} fill={INK} /><ellipse cx="10" cy="2.500" rx={wide ? 3.7 : 3} ry={face === 'tired' ? 2.2 : wide ? 4.7 : 3.9} fill={INK} />
          <circle cx="-9" cy="1" r="1.100" fill="#fff" /><circle cx="11" cy="1" r="1.100" fill="#fff" />
          </g>{face === 'tired' && <path d="M-14-.5h8M6-.5h8" stroke={INK} strokeWidth="2.200" strokeLinecap="round" />}
        </g>
      )}
      {face === 'tired' && <path d="M-14 8q4 2 8 0M6 8q4 2 8 0" stroke="#5a1f2b" opacity=".3" strokeWidth="1.600" fill="none" strokeLinecap="round" />}
      <path d={MOUTH[face]} stroke={INK} strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" fill={face === 'happy' ? '#fff' : face === 'surprised' ? '#7a2f3a' : 'none'} />
      {look.glasses === 1 && <g fill="#fff3" stroke={INK} strokeWidth="2"><circle cx="-10" cy="3" r="7.800" /><circle cx="10" cy="3" r="7.800" /><path d="M-2.200 2q2.200-2 4.400 0" fill="none" /></g>}
      {look.glasses === 2 && <g fill="#fff3" stroke={INK} strokeWidth="2.200" strokeLinejoin="round"><path d="M-18-3h15v10a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3ZM3-3h15v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3ZM-3 1h6" /></g>}
    </g>
  )
}

/** Torso from the hips (0,0) up to the shoulders (y -56), with the head on top. Arms are drawn by the pose. */
function Torso({ look, face, suit, asleep }: { look: Look; face: Face; suit?: boolean; asleep?: boolean }) {
  const o = at(OUTFITS, look.outfit)
  const top = suit ? '#2f3c5c' : o.color
  const skin = at(SKIN, look.skin)
  return (
    <>
      <path d="M-27 4C-31-30-29-55-11-58h22C29-55 31-30 27 4Z" fill={top} />
      <path d="M27 4C31-30 29-55 11-58c9 12 10 40 5 62Z" fill="#1b1030" opacity=".15" />
      <path d="M-7-66H7v10q-7 8-14 0Z" fill={skin} /><path d="M-7-62H7v5q-6 2-14 0Z" fill="#5a1f2b" opacity=".2" />
      {suit ? <><path d="M-10-58 0-36 10-58 6-61 0-52-6-61Z" fill="#fff" /><path d="M-3-51h6l3 24-6 8-6-8Z" fill={o.color} /><path d="M-10-58-15-40 0-20 15-40 10-58 0-34Z" fill="#253050" opacity=".5" /></>
        : o.kind === 'hoodie' ? <><path d="M-14-59q14 20 28 0l1 7q-15 16-30 0Z" fill="#000" opacity=".16" /><path d="M-6-46v13M6-46v11" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".85" /><path d="M-15-4l4-16h22l4 16Z" fill="#000" opacity=".1" /></>
          : o.kind === 'shirt' ? <><path d="M-10-60 0-48-8-42-15-55ZM10-60 0-48 8-42 15-55Z" fill="#fff" opacity=".35" /><path d="M0-47V4" stroke="#000" opacity=".2" strokeWidth="1.500" /><g fill="#fff" opacity=".7"><circle cy="-36" r="1.400" /><circle cy="-22" r="1.400" /><circle cy="-8" r="1.400" /></g></>
            : <><path d="M-10-62h20v7q-10 5-20 0Z" fill={top} /><path d="M-10-62h20v7q-10 5-20 0Z" fill="#fff" opacity=".2" /><path d="M-28-24q28 6 56 0M-29-15q29 6 58 0" stroke="#fff" opacity=".3" strokeWidth="3" fill="none" /></>}
      <g className="nod"><g transform="translate(0 -84)"><Head look={look} face={face} asleep={asleep} /></g></g>
    </>
  )
}
export type Item = 'laptop' | 'book' | 'mug' | 'phone' | 'box' | 'broom' | 'folder' | 'crossed' | 'popcorn' | 'keys' | 'cheer' | 'can' | 'record' | null
const Arm = ({ d, color, hand, skin }: { d: string; color: string; hand: [number, number]; skin: string }) => (
  <g><path d={d} stroke={color} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={hand[0]} cy={hand[1]} r="6" fill={skin} /></g>
)
function Arms({ look, suit, item }: { look: Look; suit?: boolean; item: Item }) {
  const color = suit ? '#37466b' : at(OUTFITS, look.outfit).color
  const skin = at(SKIN, look.skin)
  const a = (l: string, lh: [number, number], r: string, rh: [number, number]) => <><Arm d={l} hand={lh} color={color} skin={skin} /><Arm d={r} hand={rh} color={color} skin={skin} /></>
  const both = (y: number) => a(`M-25-44Q-38-22-20 ${y}`, [-17, y + 1], `M25-44Q38-22 20 ${y}`, [17, y + 1])
  switch (item) {
    case 'laptop': return <><path d="M-24-28h48l5 30h-58Z" fill="#dfe5ea" /><path d="M-29 2h58v5h-58Z" fill="#98a4b1" /><circle cy="-13" r="4" fill="#98a4b1" /><g className="typing">{a('M-25-44Q-40-20-25-2', [-22, 0], 'M25-44Q40-20 25-2', [22, 0])}</g></>
    case 'book': return <>{both(-12)}<path d="M0-26Q-12-33-24-28V-4Q-12-9 0-2 12-9 24-4V-28Q12-33 0-26Z" fill="#fff" /><path d="M0-26V-2" stroke="#c4b9a0" strokeWidth="2" /><path d="M-24-28V-4Q-12-9 0-2 12-9 24-4V-28" stroke="#6a5fb0" strokeWidth="4" fill="none" strokeLinejoin="round" /><path d="M-18-21q7-2 13 1M-18-14q7-2 13 1M18-21q-7-2-13 1" stroke="#b9ad96" strokeWidth="1.600" fill="none" /></>
    case 'mug': return <>{a('M-25-44Q-37-20-14-10', [-9, -10], 'M25-44Q38-26 21-29', [17, -30])}<g className="steam" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" fill="none" opacity=".7"><path d="M10-46q-3-4 0-8M16-46q-3-4 0-8" /></g><path d="M5-42h15v13a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" fill="#ffd166" /></>
    case 'popcorn': return <>{a('M-25-44Q-37-20-16-14', [-12, -14], 'M25-44Q38-26 18-30', [14, -31])}<path d="M-14-26h28l-4 24h-20Z" fill="#fff" /><path d="M-8-26l2 24M2-26v24M9-26l-2 24" stroke="#d9573f" strokeWidth="4" /><g fill="#fff3c4">{[-11, -4, 3, 10].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? -31 : -28} r="5" />)}</g></>
    case 'phone': return <>{a('M-25-44Q-37-18-12-8', [-7, -7], 'M25-44Q40-20 16-32', [13, -34])}<rect x="4" y="-50" width="11" height="19" rx="2.500" fill={INK} /><rect x="5.500" y="-48" width="8" height="14" fill="#7ee0c9" /></>
    case 'box': return <><path d="M-26-36h52v36h-52Z" fill="#c8935a" /><path d="M-26-36h52v9h-52Z" fill="#b57f48" /><path d="M-4-36h8v36h-8Z" fill="#e8c594" />{a('M-25-44Q-40-22-27-6', [-25, -5], 'M25-44Q40-22 27-6', [25, -5])}</>
    case 'broom': return <g className="sweep"><path d="M24-70 44 48" stroke="#b57f48" strokeWidth="5" strokeLinecap="round" /><path d="M36 42l16-3 6 22-28 5Z" fill="#e6a533" />{a('M-25-44Q-14-26 20-38', [27, -40], 'M25-44Q44-34 32-18', [32, -17])}</g>
    case 'folder': return <><path d="M-16-36h34v34h-34Z" fill="#e6b455" /><path d="M-16-36h14l3-4h17v7h-34Z" fill="#cf9b3c" />{both(-14)}</>
    case 'keys': return <>{a('M-25-44Q-36-22-28 0', [-28, 3], 'M25-44Q46-50 42-70', [42, -74])}<g className="jingle"><circle cx="42" cy="-84" r="6" fill="none" stroke="#ffd166" strokeWidth="3.500" /><path d="M42-78v-2M46-84l12 2-1 5" stroke="#ffd166" strokeWidth="3.500" fill="none" strokeLinecap="round" /></g></>
    case 'cheer': return a('M-25-44Q-46-56-44-86', [-45, -92], 'M25-44Q46-56 44-86', [45, -92])
    case 'can': return <>{a('M-25-44Q-42-34-28-16', [-24, -14], 'M25-44Q46-44 50-36', [54, -35])}<path d="M46-32h30l-3 26H49Z" fill="#3f9c8f" /><path d="M76-26l20-16 5 5-26 24Z" fill="#3f9c8f" /><path d="M93-45l11 9" stroke="#2c7268" strokeWidth="5" strokeLinecap="round" /><path d="M49-32q12-14 24 0" fill="none" stroke="#2c7268" strokeWidth="5" /><g fill="#9fd8f0"><circle cx="105" cy="-26" r="2.500" /><circle cx="110" cy="-16" r="2.500" /><circle cx="107" cy="-5" r="2.500" /></g></>
    case 'record': return <>{a('M-25-44Q-46-30-38-10', [-36, -5], 'M25-44Q48-54 50-74', [51, -78])}<circle cx="54" cy="-96" r="21" fill="#1d1826" /><circle cx="54" cy="-96" r="15" fill="none" stroke="#fff" opacity=".2" strokeWidth="1.500" /><circle cx="54" cy="-96" r="7" fill="#ffd166" /><circle cx="54" cy="-96" r="1.600" fill="#1d1826" /><path d="M-26-88a26 27 0 0 1 52 0" stroke="#1d1826" strokeWidth="5" fill="none" /><rect x="-32" y="-91" width="10" height="18" rx="5" fill="#ffd166" /><rect x="22" y="-91" width="10" height="18" rx="5" fill="#ffd166" /></>
    case 'crossed': return <><Arm d="M25-44Q36-22-10-22" hand={[-15, -22]} color={color} skin={skin} /><Arm d="M-25-44Q-36-18 10-16" hand={[16, -18]} color={color} skin={skin} /><path d="M25-44Q36-22-10-22" stroke="#000" opacity=".08" strokeWidth="13" fill="none" /></>
    default: return both(-2)
  }
}
const PANTS = '#3a4773'
export interface PersonProps { look: Look; face?: Face; suit?: boolean; item?: Item }

/** Sitting. The origin is the seat. */
export const Seated = ({ look, face = 'calm', suit, item = null, legs = true }: PersonProps & { legs?: boolean }) => (
  <g>
    {legs && <><path d="M-17 2q-9 18-4 42M17 2q9 18 4 42" stroke={suit ? '#27314d' : PANTS} strokeWidth="18" strokeLinecap="round" fill="none" /><path className="foot" d="M33 50q-2-10-14-8v8Z" fill="#f4efe2" stroke="#f4efe2" strokeWidth="3" strokeLinejoin="round" /><path d="M-33 50q2-10 14-8v8Z" fill="#f4efe2" stroke="#f4efe2" strokeWidth="3" strokeLinejoin="round" /></>}
    <g className="breathe"><Torso look={look} face={face} suit={suit} /><g className="pose" key={item}><Arms look={look} suit={suit} item={item} /></g></g>
  </g>
)
/** Standing. The origin is between the feet. */
export const Standing = ({ look, face = 'calm', suit, item = null, walk }: PersonProps & { walk?: boolean }) => (
  <g className={walk ? 'walk' : undefined}>
    <g stroke={suit ? '#27314d' : PANTS} strokeWidth="18" strokeLinecap="round"><path className="leg-a" d="M-11-62v52" /><path className="leg-b" d="M11-62v52" /></g>
    <g className="leg-a" ><path d="M-24 0q0-10 12-10h9V0Z" fill="#f4efe2" /></g><g className="leg-b"><path d="M24 0q0-10-12-10H3V0Z" fill="#f4efe2" /></g>
    <g transform="translate(0 -62)"><g className="breathe"><Torso look={look} face={face} suit={suit} /><g className="pose" key={item}><Arms look={look} suit={suit} item={item} /></g></g></g>
  </g>
)
/** Stretched out along a couch. The origin is the seat, at the left arm. */
export const Lounging = ({ look, face = 'calm', item = null }: PersonProps) => (
  <g>
    <path d="M10-22q20-16 38-4l6 24H4Z" fill="#fff" /><path d="M10-22q20-16 38-4l1 5q-20-10-39 4Z" fill="#000" opacity=".07" />
    <g stroke={PANTS} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M76-8h66" /><path d="M76-10 110-42 134-10" /><path d="M76-10 110-42 134-10" stroke="#000" opacity=".1" /></g>
    <path d="M141-17q13-4 15 2v17h-15ZM128-16q14-4 19 3l-2 11h-17Z" fill="#f4efe2" />
    <g transform="translate(74 -8) rotate(-44)"><g className="breathe"><Torso look={look} face={face} /><Arms look={look} item={item} /></g></g>
  </g>
)
/** Asleep along a couch that is `w` wide. The origin is the seat, at the left arm. */
export const Sleeping = ({ look, w = 190 }: { look: Look; w?: number }) => (
  <g>
    <path d="M10-18q22-14 44-2l4 18H6Z" fill="#fff" /><path d="M10-18q22-14 44-2l1 4q-22-10-46 2Z" fill="#000" opacity=".07" />
    <g transform="translate(36 -26) rotate(-74)"><Head look={look} asleep /></g>
    <g className="breathe"><path d={`M56 0q-4-40 32-38L${w - 24}-26q20 4 20 26Z`} fill="#7d6bb5" /><path d="M56 0q-4-40 32-38-14 12-12 38Z" fill="#a597d8" /><g fill="#a597d8" opacity=".7">{[0.5, 0.64, 0.78].map((f, i) => <circle key={f} cx={w * f} cy={-16 + (i % 2) * 6} r="5" />)}</g></g>
    <g className="zzz" fill="#fff" fontFamily="'Grandstander Variable'" fontWeight="800"><text x="44" y="-62" fontSize="17">z</text><text x="56" y="-76" fontSize="22">z</text></g>
  </g>
)

/** A machine's head, drawn to the same size as a person's. */
export function BotHead({ face = 'calm' }: { face?: Face }) {
  const glow = face === 'happy' ? '#7ee0c9' : face === 'angry' || face === 'skeptical' ? '#ff9d8a' : '#9fd0ff'
  return (
    <g>
      <path d="M0-34v-10" stroke="#7d8aa0" strokeWidth="4" /><circle className="bot-light" cx="0" cy="-47" r="5" fill={glow} />
      <rect x="-34" y="-10" width="8" height="20" rx="3" fill="#7d8aa0" /><rect x="26" y="-10" width="8" height="20" rx="3" fill="#7d8aa0" />
      <rect data-face="" x="-29" y="-34" width="58" height="60" rx="14" fill="#dfe6ef" /><path d="M15-34a14 14 0 0 1 14 14v32a14 14 0 0 1-14 14h-6c8-16 10-42 2-60Z" fill="#1b1030" opacity=".1" />
      <rect x="-22" y="-22" width="44" height="36" rx="8" fill="#1b2433" />
      <g className="blink"><g className="glance-about" fill={glow}><rect x="-14" y={face === 'happy' ? -11 : -13} width="8" height={face === 'happy' ? 5 : 10} rx="3" /><rect x="6" y={face === 'happy' ? -11 : -13} width="8" height={face === 'happy' ? 5 : 10} rx="3" /></g></g>
      <path d={face === 'happy' ? 'M-9 2q9 9 18 0' : face === 'angry' || face === 'skeptical' ? 'M-8 7q8-6 16 0' : 'M-7 5h14'} stroke={glow} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  )
}
export const BotAvatar = ({ face, size = 52, bg = '#cfe3e6' }: { face?: Face; size?: number; bg?: string }) => (
  <svg className="avatar" width={size} height={size} viewBox="-42 -130 84 84" aria-hidden="true">
    <rect x="-42" y="-130" width="84" height="84" fill={bg} /><path d="M-24-46C-24-62-14-64 0-64S24-62 24-46Z" fill="#7d8aa0" /><g transform="translate(0 -84) scale(.86)"><BotHead face={face} /></g>
  </svg>
)

/** Head and shoulders in a frame, for contacts and interviewers. */
export function Avatar({ look, face, size = 52, bg = '#cfe3e6', suit, children }: { look: number | Look; face?: Face; size?: number; bg?: string; suit?: boolean; children?: ReactNode }) {
  const l = typeof look === 'number' ? lookFrom(look) : look
  return (
    <svg className="avatar" width={size} height={size} viewBox="-42 -130 84 84" aria-hidden="true">
      <rect x="-42" y="-130" width="84" height="84" fill={bg} /><circle cx="0" cy="-72" r="44" fill="#fff" opacity=".28" />
      <Torso look={l} face={face ?? 'calm'} suit={suit} />
      {children}
    </svg>
  )
}
