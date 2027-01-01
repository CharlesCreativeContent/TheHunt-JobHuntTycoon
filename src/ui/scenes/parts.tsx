import { useId } from 'react'

export type Time = 'morning' | 'day' | 'night'
export type Weather = 'clear' | 'cloud' | 'rain'
export const SKY: Record<Time, [string, string]> = { morning: ['#8fc7d9', '#ffd3a0'], day: ['#63b3dc', '#c9ecf0'], night: ['#141b42', '#454384'] }

const TOWERS = [[0, 0.45, 0.18], [0.16, 0.62, 0.15], [0.29, 0.38, 0.19], [0.46, 0.7, 0.14], [0.58, 0.48, 0.2], [0.76, 0.6, 0.13], [0.87, 0.4, 0.14]]
export function City({ w, h, time, scale = 1, weather = 'clear' }: { w: number; h: number; time: Time; scale?: number; weather?: Weather }) {
  const id = useId().replace(/\W/g, '')
  const night = time === 'night'
  const gray = weather === 'rain'
  return (
    <g>
      <defs><linearGradient id={id} x2="0" y2="1"><stop offset="0" stopColor={gray && !night ? '#7d94a6' : SKY[time][0]} /><stop offset="1" stopColor={gray && !night ? '#b9c8cf' : SKY[time][1]} /></linearGradient></defs>
      <rect width={w} height={h} fill={`url(#${id})`} />
      {night && !gray && <><circle cx={w * 0.76} cy={h * 0.24} r="12" fill="#fdf0c4" /><circle cx={w * 0.76 - 5} cy={h * 0.24 - 3} r="10" fill="#1b2350" />{[[0.12, 0.15], [0.3, 0.28], [0.45, 0.1], [0.58, 0.3], [0.9, 0.42], [0.22, 0.4]].map(([a, b]) => <circle key={a} className="twinkle" cx={w * a} cy={h * b} r="1.400" fill="#fff" />)}</>}
      {!night && !gray && <><circle cx={w * (time === 'morning' ? 0.24 : 0.78)} cy={h * (time === 'morning' ? 0.5 : 0.2)} r="22" fill="#fff3c4" opacity=".4" /><circle cx={w * (time === 'morning' ? 0.24 : 0.78)} cy={h * (time === 'morning' ? 0.5 : 0.2)} r="13" fill="#fff0b3" /></>}
      {(!night || gray) && <g className="drift" fill={gray ? '#dbe3e8' : '#fff'} opacity={night ? 0.25 : 0.88}><path d={`M${w * 0.35} ${h * 0.28}a8 8 0 0 1 15-4 7 7 0 0 1 12 4Z`} />{weather !== 'clear' && <path d={`M${w * 0.08} ${h * 0.18}a10 10 0 0 1 19-5 9 9 0 0 1 15 5ZM${w * 0.62} ${h * 0.14}a9 9 0 0 1 17-5 8 8 0 0 1 13 5Z`} />}</g>}
      {TOWERS.map(([a, t, b], i) => <rect key={`far${i}`} x={w * ((a + 0.09) % 1)} y={h - h * t * scale * 1.15} width={w * b * 0.8} height={h} fill={night ? '#343a78' : '#a9c6d1'} />)}
      {TOWERS.map(([a, t, b], i) => {
        const th = h * t * scale
        const cols = Math.max(2, Math.floor((w * b) / 9))
        return <g key={i}><rect x={w * a} y={h - th} width={w * b} height={th} fill={night ? ['#1f2550', '#282e5e'][i % 2] : ['#7098ad', '#86abba'][i % 2]} />
          {Array.from({ length: cols * 3 }, (_, n) => <rect key={n} x={w * a + 3.5 + (n % cols) * 8} y={h - th + 7 + Math.floor(n / cols) * 11} width="4" height="5.500" fill={night ? ((n * 7 + i * 3) % 5 < 3 ? '#ffd877' : '#343b72') : '#cfe2e8'} />)}</g>
      })}
      {gray && <g className="rain" stroke="#e9f4fb" strokeWidth="1.300" opacity=".6">{Array.from({ length: Math.round(w / 9) }, (_, i) => <path key={i} d={`M${(i * 23) % w} ${((i * 37) % h) - 10}l-3 12`} />)}</g>}
    </g>
  )
}
export function Window({ x, y, w, h, curtain, ...rest }: { x: number; y: number; w: number; h: number; time: Time; weather?: Weather; scale?: number; curtain?: string }) {
  return (
    <g>
      <rect x={x - 7} y={y - 7} width={w + 14} height={h + 14} rx="4" fill="var(--trim)" />
      <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`}><City w={w} h={h} {...rest} /><path d={`M${w * 0.1} ${h}L${w * 0.55} 0h${w * 0.16}L${w * 0.26} ${h}Z`} fill="#fff" opacity=".1" /></svg>
      <path d={`M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.5}h${w}`} stroke="var(--trim)" strokeWidth="4" />
      <rect x={x - 12} y={y + h + 5} width={w + 24} height="8" rx="2" fill="var(--trim)" /><rect x={x - 9} y={y + h + 13} width={w + 18} height="4" fill="#1b1030" opacity=".14" />
      {curtain && <><path d={`M${x - 20} ${y - 14}h${w + 40}`} stroke="#33293d" strokeWidth="4" strokeLinecap="round" /><path className="sway-slow" d={`M${x - 16} ${y - 12}h22q4 50-8 ${h + 18}h-14Z`} fill={curtain} /><path className="sway-slow" d={`M${x + w + 16} ${y - 12}h-22q-4 50 8 ${h + 18}h14Z`} fill={curtain} /><path d={`M${x - 8} ${y - 10}v${h + 12}M${x + w + 8} ${y - 10}v${h + 12}`} stroke="#000" opacity=".12" strokeWidth="3" /></>}
    </g>
  )
}
export const Plant = ({ x, y, s = 1, pot = '#d9573f' }: { x: number; y: number; s?: number; pot?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx="17" ry="4" fill="#1b1030" opacity=".2" />
    <g className="sway" fill="none" strokeLinecap="round"><path d="M0-16Q-4-40-22-46M0-16Q2-48-4-64M0-16Q6-42 24-50" stroke="#2c6f49" strokeWidth="7" /><path d="M0-16Q-10-28-27-27M0-16Q12-26 27-26M0-16Q-2-36-14-58" stroke="#48a066" strokeWidth="6" /></g>
    <path d="M-13-18h26l-4 18H-9Z" fill={pot} /><path d="M3-18h10l-4 18H1Z" fill="#000" opacity=".12" /><rect x="-15" y="-21" width="30" height="6" rx="2" fill={pot} /><rect x="-15" y="-15" width="30" height="2" fill="#0003" />
  </g>
)
export const Box = ({ x, y, w = 46, h = 34, label }: { x: number; y: number; w?: number; h?: number; label: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={w / 2} rx={w * 0.56} ry="4" fill="#1b1030" opacity=".2" /><rect y={-h} width={w} height={h} fill="#c8935a" /><rect x={w - 9} y={-h} width="9" height={h} fill="#000" opacity=".1" /><rect y={-h} width={w} height="8" fill="#b57f48" /><rect x={w / 2 - 4} y={-h} width="8" height={h * 0.55} fill="#e8c594" />
    <text x={w / 2} y={-6} textAnchor="middle" fontSize="9.500" fill="#4f3117" fontFamily="'Grandstander Variable'" fontWeight="800">{label}</text>
  </g>
)
export const Lamp = ({ x, y, on }: { x: number; y: number; on: boolean }) => (
  <g><ellipse cx={x} cy={y} rx="17" ry="4.500" fill="#33293d" /><path d={`M${x} ${y}v-124`} stroke="#33293d" strokeWidth="4" />{on && <path d={`M${x - 20} ${y - 112}l-34 96h108l-34-96Z`} fill="#ffdf8f" opacity=".13" />}<path d={`M${x - 21} ${y - 112}l8-32h26l8 32Z`} fill={on ? '#ffe49a' : 'var(--accent)'} /><path d={`M${x + 6} ${y - 144}h7l8 32h-9Z`} fill="#000" opacity=".1" /></g>
)
export const Sofa = ({ x, y, w, color }: { x: number; y: number; w: number; color: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={w / 2} cy="3" rx={w * 0.56} ry="6" fill="#1b1030" opacity=".22" /><path d={`M8-6V5M${w - 8}-6V5`} stroke="#33293d" strokeWidth="7" strokeLinecap="round" />
    <rect y="-86" width={w} height="70" rx="18" fill={color} /><rect y="-86" width={w} height="70" rx="18" fill="#1b1030" opacity=".16" /><path d={`M16-81h${w - 32}`} stroke="#fff" opacity=".2" strokeWidth="4" strokeLinecap="round" />
    <rect x="12" y="-46" width={w / 2 - 14} height="32" rx="9" fill={color} /><rect x={w / 2 + 2} y="-46" width={w / 2 - 14} height="32" rx="9" fill={color} /><path d={`M22-41h${w / 2 - 34}M${w / 2 + 12}-41h${w / 2 - 34}`} stroke="#fff" opacity=".22" strokeWidth="4" strokeLinecap="round" />
    <rect x="-8" y="-18" width={w + 16} height="15" rx="6" fill={color} /><rect x="-8" y="-10" width={w + 16} height="7" rx="3" fill="#1b1030" opacity=".16" />
  </g>
)
export const SofaArms = ({ x, y, w, color }: { x: number; y: number; w: number; color: string }) => (
  <g transform={`translate(${x} ${y})`}>{[-14, w - 16].map((a) => <g key={a}><rect x={a} y="-60" width="30" height="56" rx="13" fill={color} /><path d={`M${a + 9}-54q6-4 12 0`} stroke="#fff" opacity=".28" strokeWidth="4" fill="none" strokeLinecap="round" /><rect x={a + 20} y="-52" width="10" height="46" rx="5" fill="#1b1030" opacity=".12" /></g>)}</g>
)
export const Frame = ({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) => (
  <g><rect x={x + 3} y={y + 4} width={w} height={h} fill="#1b1030" opacity=".16" /><rect x={x} y={y} width={w} height={h} fill="var(--trim)" /><rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill={c} /><circle cx={x + w * 0.64} cy={y + h * 0.36} r={w * 0.13} fill="var(--accent)" /><path d={`M${x + 4} ${y + h - 4}l${w * 0.3}-${h * 0.35} ${w * 0.25} ${h * 0.2} ${w * 0.3}-${h * 0.1}V${y + h - 4}Z`} fill="#fff6" /></g>
)
export const Rug = ({ x, y, w, color }: { x: number; y: number; w: number; color: string }) => <g><ellipse cx={x} cy={y} rx={w} ry="18" fill={color} /><ellipse cx={x} cy={y} rx={w * 0.85} ry="13" fill="none" stroke="#fff6" strokeWidth="3" strokeDasharray="12 7" /></g>
export const Notes = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g>{Array.from({ length: Math.min(8, n) }, (_, i) => { const nx = x + (i % 4) * 16; const ny = y + Math.floor(i / 4) * 17; return <g key={i} transform={`rotate(${((i * 37) % 11) - 5} ${nx + 6} ${ny + 6})`}><rect x={nx} y={ny} width="13" height="13" fill={['#ffe08a', '#f7a6b5', '#a8e0c8'][i % 3]} /><path d={`M${nx + 3} ${ny + 5}h7M${nx + 3} ${ny + 8.5}h5`} stroke="#0004" strokeWidth="1.300" /></g> })}</g>
)
