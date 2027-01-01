import { useId } from 'react'
import { FRIEND } from '../../content'
import type { ThemeColors } from '../../economy/catalog'
import { Head, type Face } from './Person'

export type Place = 'couch' | 'studio' | 'flat' | 'loft' | 'cubicle' | 'office' | 'corner'
export type Time = 'morning' | 'day' | 'night'
export interface SceneProps {
  place: Place
  time: Time
  theme: ThemeColors
  friend?: string
  mood?: Face
  /** Things you have collected, which show up in the room. */
  laptop?: boolean
  notes?: number
  plants?: number
  boxes?: number
  asleep?: boolean
}
const SKY: Record<Time, [string, string]> = { morning: ['#8fc7d9', '#ffd9a0'], day: ['#63b3dc', '#c9ecf0'], night: ['#17204a', '#3d3f7d'] }
const HERO = 0 // look id for the player
const HOODIE = '#e2703a'

function Window({ x, y, w, h, time, id, city = 1 }: { x: number; y: number; w: number; h: number; time: Time; id: string; city?: number }) {
  const towers = [[0, 0.45, 0.2], [0.17, 0.62, 0.16], [0.31, 0.38, 0.2], [0.5, 0.7, 0.14], [0.62, 0.48, 0.2], [0.81, 0.6, 0.2]]
  const night = time === 'night'
  return (
    <g>
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="4" fill="var(--trim)" />
      <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <rect width={w} height={h} fill={`url(#${id}-sky)`} />
        {night ? (
          <>
            <circle cx={w * 0.74} cy={h * 0.24} r="11" fill="#fdf0c4" />
            <circle cx={w * 0.74 - 5} cy={h * 0.24 - 3} r="9" fill="#232b5c" />
            {[[0.12, 0.15], [0.3, 0.28], [0.45, 0.1], [0.58, 0.3], [0.9, 0.42]].map(([a, b]) => <circle key={a} cx={w * a} cy={h * b} r="1.300" fill="#fff" />)}
          </>
        ) : (
          <>
            <circle cx={w * (time === 'morning' ? 0.22 : 0.76)} cy={h * (time === 'morning' ? 0.52 : 0.2)} r="13" fill="#fff0b3" />
            <g className="drift" fill="#fff" opacity="0.850">
              <path d={`M${w * 0.35} ${h * 0.3}a8 8 0 0 1 15-4 7 7 0 0 1 12 4Z`} />
            </g>
          </>
        )}
        {towers.map(([a, t, b], i) => {
          const th = h * t * city
          return (
            <g key={i}>
              <rect x={w * a} y={h - th} width={w * b} height={th} fill={night ? ['#232a57', '#2d3366'][i % 2] : ['#7fa5b8', '#97b8c5'][i % 2]} />
              {[0, 1, 2, 3].map((n) => (
                <rect key={n} x={w * a + 4 + (n % 2) * 8} y={h - th + 7 + Math.floor(n / 2) * 11} width="4" height="5" fill={night ? (n + i) % 3 ? '#ffd877' : '#3b4279' : '#dcecf0'} />
              ))}
            </g>
          )
        })}
      </svg>
      <path d={`M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.5}h${w}`} stroke="var(--trim)" strokeWidth="4" />
      <rect x={x - 11} y={y + h + 4} width={w + 22} height="7" rx="2" fill="var(--trim)" />
    </g>
  )
}
const Plant = ({ x, y, s = 1, pot = '#d9573f' }: { x: number; y: number; s?: number; pot?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="sway" fill="none" stroke="#2f7a4f" strokeWidth="6" strokeLinecap="round">
      <path d="M0-16Q-4-40-22-44M0-16Q2-46-4-60M0-16Q6-40 24-46" /><path d="M0-16Q-10-28-26-26M0-16Q12-26 26-24" stroke="#45975f" />
    </g>
    <path d="M-13-18h26l-4 18H-9Z" fill={pot} /><rect x="-15" y="-21" width="30" height="6" rx="2" fill={pot} /><rect x="-15" y="-16" width="30" height="2" fill="#0002" />
  </g>
)
const Box = ({ x, y, w = 44, h = 32, label }: { x: number; y: number; w?: number; h?: number; label: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect y={-h} width={w} height={h} fill="#c8935a" /><rect y={-h} width={w} height="8" fill="#b57f48" /><rect x={w / 2 - 4} y={-h} width="8" height={h} fill="#e2b981" opacity="0.600" />
    <text x={w / 2} y={-7} textAnchor="middle" fontSize="8" fill="#5c3b1e" fontFamily="'Grandstander Variable'" fontWeight="700">{label}</text>
  </g>
)
const Lamp = ({ x, y, on }: { x: number; y: number; on: boolean }) => (
  <g>
    <path d={`M${x} ${y}v-112`} stroke="#33293d" strokeWidth="4" /><ellipse cx={x} cy={y} rx="16" ry="4" fill="#33293d" />
    <path d={`M${x - 20} ${y - 102}l8-30h24l8 30Z`} fill={on ? '#ffe08a' : 'var(--accent)'} />
  </g>
)

/** The player, sitting. Origin is the seat. */
function Sitter({ face, laptop, asleep, suit }: { face: Face; laptop: boolean; asleep?: boolean; suit?: boolean }) {
  const top = suit ? '#2f3c5c' : HOODIE
  if (asleep)
    return (
      <g>
        <g transform="translate(-62 -16) rotate(-78)"><Head look={HERO} face="tired" /></g>
        <g className="breathe"><path d="M-40 0q-4-38 30-34l80 6q22 4 22 28Z" fill="#7d6bb5" /><path d="M-40 0q-3-36 24-34-10 12-8 34ZM30-31q-8 14-4 31h16q-4-16 2-29Z" fill="#9585cc" /></g>
        <text className="zzz" x="-44" y="-52" fontSize="17" fill="#fff" fontFamily="'Grandstander Variable'" fontWeight="800">z z</text>
      </g>
    )
  return (
    <g>
      <path d="M-20-2q-8 26-2 44M20-2q8 26 2 44" stroke="#34406a" strokeWidth="17" strokeLinecap="round" fill="none" />
      <path d="M-30 46h18M12 46h18" stroke="#f4efe2" strokeWidth="9" strokeLinecap="round" />
      <g className="breathe">
        <path d="M-28 6c-4-40 4-58 28-58S32-34 28 6Z" fill={top} />
        {suit ? <path d="M-9-52 0-34 9-52ZM-3-36h6l2 22-5 6-5-6Z" fill="#fff" /> : <path d="M-12-51q12 15 24 0l-3 12q-9 7-18 0Z" fill="#c75a29" />}
        {suit && <path d="M-3-36h6l2 22-5 6-5-6Z" fill="#d9573f" />}
        <g transform="translate(0 -74)"><Head look={HERO} face={face} /></g>
      </g>
      {laptop ? (
        <g>
          <path d="M-26-30Q-38-6-16-2M26-30Q38-6 16-2" stroke={top} strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M-22-28h44l4 27h-52Z" fill="#dfe5ea" /><path d="M-30-2h60v6h-60Z" fill="#aab4bf" /><circle cx="0" cy="-14" r="3.500" fill="#8a97a5" />
        </g>
      ) : (
        <path d="M-26-30Q-36-4-10 0M26-30Q36-4 10 0" stroke={top} strokeWidth="12" strokeLinecap="round" fill="none" />
      )}
    </g>
  )
}
const Sofa = ({ x, y, w, color }: { x: number; y: number; w: number; color: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="0" y="-78" width={w} height="62" rx="16" fill={color} /><rect x="0" y="-78" width={w} height="62" rx="16" fill="#0002" />
    <rect x="12" y="-42" width={w / 2 - 14} height="28" rx="8" fill={color} /><rect x={w / 2 + 2} y="-42" width={w / 2 - 14} height="28" rx="8" fill={color} />
    <rect x="-12" y="-54" width="28" height="48" rx="12" fill={color} /><rect x={w - 16} y="-54" width="28" height="48" rx="12" fill={color} />
    <rect x="-6" y="-16" width={w + 12} height="12" rx="5" fill={color} /><rect x="-6" y="-9" width={w + 12} height="5" fill="#0002" />
    <path d={`M6-4v8M${w - 6}-4v8`} stroke="#33293d" strokeWidth="6" strokeLinecap="round" />
  </g>
)
const Frame = ({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) => (
  <g><rect x={x} y={y} width={w} height={h} fill="var(--trim)" /><rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill={c} /><circle cx={x + w * 0.62} cy={y + h * 0.4} r={w * 0.14} fill="var(--accent)" /><path d={`M${x + 4} ${y + h - 4}l${w * 0.3}-${h * 0.35} ${w * 0.25} ${h * 0.2} ${w * 0.3}-${h * 0.1}V${y + h - 4}Z`} fill="#fff5" /></g>
)

export function Scene(p: SceneProps) {
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const work = p.place === 'cubicle' || p.place === 'office' || p.place === 'corner'
  const night = p.time === 'night'
  const wall = work ? '#aebfcc' : p.theme.wall
  const wall2 = work ? '#a2b4c2' : p.theme.wall2
  const floor = work ? (p.place === 'corner' ? '#7d5a45' : '#73839a') : p.theme.floor
  const friend = FRIEND[p.friend ?? 'sam']
  const face = p.mood ?? 'calm'
  const notes = Math.min(6, p.notes ?? 0)
  return (
    <svg
      className="scene"
      viewBox="0 0 400 270"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label={work ? 'Your desk at the office' : p.place === 'couch' ? `${friend.name}'s living room, with you on the couch` : 'Your own home'}
      style={{ ['--trim' as string]: work ? '#eef3f6' : p.theme.trim, ['--accent' as string]: p.theme.accent }}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SKY[p.time][0]} /><stop offset="1" stopColor={SKY[p.time][1]} /></linearGradient>
        <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#ffdf8f" stopOpacity="0.620" /><stop offset="1" stopColor="#ffdf8f" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="-200" width="800" height="206" fill={wall} />
      {!work && Array.from({ length: 20 }, (_, i) => <rect key={i} x={-200 + i * 40} width="20" height="206" fill={wall2} />)}
      <rect x="-200" y="206" width="800" height="70" fill={floor} />
      <rect x="-200" y="200" width="800" height="8" fill={work ? '#8799a8' : 'var(--trim)'} />

      {p.place === 'couch' && (
        <>
          <Window x={38} y={34} w={96} h={84} time={p.time} id={id} />
          <path d="M150 20q30 20 60 2t60 4 60-4 90 4" stroke="#33293d" strokeWidth="1.500" fill="none" />
          {[162, 186, 214, 240, 266, 296, 322, 350].map((x, i) => <circle key={x} cx={x} cy={[26, 30, 21, 20, 25, 27, 22, 20][i]} r="4" fill={['#ffd166', '#ef6f6c', '#7ee0c9'][i % 3]} opacity={night ? 1 : 0.75} />)}
          <Frame x={172} y={46} w={44} h={54} c="#d9788b" />
          <ellipse cx="225" cy="246" rx="150" ry="17" fill={friend.rug} /><ellipse cx="225" cy="246" rx="126" ry="12" fill="none" stroke="#fff6" strokeWidth="3" />
          <Lamp x={356} y={222} on={night} />
          <Sofa x={142} y={226} w={186} color={friend.couch} />
          <g transform="translate(236 184)">{p.asleep ? <Sitter face={face} laptop={false} asleep /> : <Sitter face={face} laptop={!!p.laptop} />}</g>
          <Plant x={112} y={226} s={0.9} />
          {(p.boxes ?? 2) > 0 && <Box x={26} y={246} label="MUGS" />}
          {(p.boxes ?? 2) > 1 && <Box x={34} y={214} w={34} h={24} label="MISC" />}
        </>
      )}

      {(p.place === 'studio' || p.place === 'flat' || p.place === 'loft') && (
        <>
          {p.place === 'loft' ? <Window x={20} y={18} w={220} h={120} time={p.time} id={id} city={0.85} /> : <Window x={42} y={32} w={p.place === 'flat' ? 130 : 84} h={88} time={p.time} id={id} />}
          {p.place === 'studio' && <><Frame x={172} y={50} w={36} h={44} c="#63b3dc" /><Box x={22} y={246} label="BOOKS" /></>}
          {p.place !== 'studio' && (
            <g>
              <rect x="278" y="52" width="92" height="160" fill="#7c4f35" /><path d="M284 92h80M284 132h80M284 172h80" stroke="#5d3925" strokeWidth="5" />
              {[0, 1, 2].map((r) => Array.from({ length: 6 }, (_, i) => <rect key={`${r}${i}`} x={288 + i * 9} y={60 + r * 40 + (i % 3) * 3} width="7" height={29 - (i % 3) * 3} fill={['#d9573f', '#ffd166', '#3f7f86', '#d9788b', '#f4efe2'][(i + r) % 5]} />))}
              <Plant x={353} y={90} s={0.42} />
            </g>
          )}
          {p.place === 'loft' && <><path d="M250 0v28" stroke="#33293d" strokeWidth="2" /><path d="M232 46q18-34 36 0Z" fill="var(--accent)" /></>}
          <ellipse cx="200" cy="247" rx="150" ry="16" fill="#d9573f" /><ellipse cx="200" cy="247" rx="128" ry="11" fill="none" stroke="#fff6" strokeWidth="3" />
          {p.place === 'studio' ? (
            <g><rect x="112" y="186" width="200" height="34" rx="10" fill="#f4efe2" /><rect x="112" y="202" width="200" height="22" rx="6" fill="#6a5fb0" /><rect x="284" y="172" width="46" height="24" rx="9" fill="#fff" /></g>
          ) : <Sofa x={110} y={228} w={164} color={p.place === 'loft' ? '#c98a2b' : '#4a6fa5'} />}
          <g transform={`translate(${p.place === 'studio' ? 196 : 192} 186)`}>{p.asleep ? <Sitter face={face} laptop={false} asleep /> : <Sitter face={face} laptop={!!p.laptop} />}</g>
          <Lamp x={p.place === 'studio' ? 360 : 68} y={p.place === 'studio' ? 224 : 226} on={night} />
          <Plant x={p.place === 'studio' ? 78 : 30} y={238} s={1.05} pot="#e6a533" />
        </>
      )}

      {work && (
        <>
          {p.place === 'cubicle' && (
            <>
              <g fill="#f3f8fa"><rect x="40" y="10" width="110" height="9" rx="3" /><rect x="250" y="10" width="110" height="9" rx="3" /></g>
              <rect x="30" y="66" width="340" height="142" fill="#8796a8" /><rect x="30" y="66" width="340" height="9" fill="#67768a" />
              <rect x="52" y="90" width="66" height="44" fill="#fff" /><path d="M60 126l12-12 10 6 24-20" stroke="#d9573f" strokeWidth="3" fill="none" />
              <text x="314" y="112" textAnchor="middle" fontSize="12" fill="#eef3f6" fontWeight="700" fontFamily="'Figtree Variable'">HANG IN</text><text x="314" y="126" textAnchor="middle" fontSize="12" fill="#eef3f6" fontWeight="700" fontFamily="'Figtree Variable'">THERE-ISH</text>
            </>
          )}
          {p.place === 'office' && <><Window x={36} y={30} w={130} h={92} time={p.time} id={id} /><g><rect x="276" y="44" width="84" height="164" fill="#c4d4de" stroke="#eef3f6" strokeWidth="6" /><circle cx="288" cy="130" r="4" fill="#67768a" /><rect x="292" y="66" width="52" height="16" fill="#fff" /><text x="318" y="77.500" textAnchor="middle" fontSize="8.500" fill="#33475f" fontWeight="700" fontFamily="'Figtree Variable'">YOU, PROBABLY</text></g></>}
          {p.place === 'corner' && <><Window x={14} y={16} w={176} h={150} time={p.time} id={id} city={0.55} /><Window x={212} y={16} w={176} h={150} time={p.time} id={id} city={0.5} /></>}
          <g transform="translate(200 182)"><rect x="-46" y="-58" width="92" height="66" rx="18" fill={p.place === 'corner' ? '#a5482f' : '#4a6fa5'} /><Sitter face={face} laptop={false} suit={p.place !== 'cubicle'} /></g>
          <rect x="92" y="184" width="216" height="11" rx="3" fill={p.place === 'corner' ? '#5d3925' : '#e9dcc3'} /><rect x="102" y="195" width="196" height="58" fill={p.place === 'corner' ? '#6f4630' : '#d6c6a8'} />
          <g><rect x="232" y="146" width="52" height="34" rx="3" fill="#33293d" /><rect x="236" y="150" width="44" height="26" fill="#7ee0c9" /><path d="M254 180h8v4h-8Z" fill="#33293d" /></g>
          <g fill="#fff"><path d="M112 172h12v12h-12Z" /><path d="M124 175q6 3 0 6" stroke="#fff" strokeWidth="2" fill="none" /></g>
          <Plant x={p.place === 'cubicle' ? 148 : 44} y={p.place === 'cubicle' ? 184 : 246} s={p.place === 'cubicle' ? 0.4 : 1.1} />
        </>
      )}

      {Array.from({ length: notes }, (_, i) => (
        <rect key={i} x={(work ? 132 : 226) + (i % 3) * 17} y={(work ? 90 : 52) + Math.floor(i / 3) * 18} width="13" height="13" fill={['#ffe08a', '#f7a6b5', '#a8e0c8'][i % 3]} transform={`rotate(${(i % 3) * 5 - 5} ${(work ? 138 : 232) + (i % 3) * 17} 60)`} />
      ))}
      {night && <><rect x="-200" width="800" height="276" fill="#1b1a4a" opacity="0.340" style={{ mixBlendMode: 'multiply' }} /><circle cx={p.place === 'flat' || p.place === 'loft' ? 68 : 356} cy="110" r="130" fill={`url(#${id}-glow)`} /></>}
      {p.time === 'morning' && <rect x="-200" width="800" height="276" fill="#ffc27a" opacity="0.120" />}
    </svg>
  )
}
