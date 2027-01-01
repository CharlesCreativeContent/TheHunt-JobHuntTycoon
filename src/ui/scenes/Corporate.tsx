import { BotHead, Head, lookFrom, Seated, Standing } from './Person'
import { Notes, Plant, Window } from './parts'
import type { SceneProps, View } from './Scene'

const T = ({ x, y, size, children, fill = '#33475f' }: { x: number; y: number; size: number; children: string; fill?: string }) => <text x={x} y={y} textAnchor="middle" fontSize={size} fill={fill} fontWeight="750" fontFamily="'Figtree Variable'">{children}</text>
/** Someone peeking over a partition. */
const Peek = ({ x, y, look, face, tall }: { x: number; y: number; look: number; face?: 'calm' | 'tired' | 'skeptical' | 'happy' | 'angry' | 'rushed' | 'sad' | 'surprised' | 'visionary'; tall?: boolean }) => <g className={tall ? 'peek' : undefined}><g transform={`translate(${x} ${y}) scale(.72)`}><Head look={lookFrom(look)} face={face} /></g></g>

export function Corporate(p: SceneProps & { view: View }) {
  const v = p.view
  const { time, weather } = p
  const corner = p.place === 'corner'
  const face = p.mood ?? 'calm'
  const team = p.team ?? []
  return (
    <>
      <rect x={v.left} y={v.top} width={v.w} height={206 - v.top} fill={corner ? '#93a7b6' : '#b4c4d0'} />
      <rect x={v.left} y="206" width={v.w} height="64" fill={corner ? '#7d5a45' : '#697a92'} />
      {Array.from({ length: Math.ceil(v.w / 50) + 1 }, (_, i) => <path key={i} d={`M${v.left + i * 50} 206l${(v.left + i * 50 - 200) * 0.25} 64`} stroke="#1b1030" opacity=".1" strokeWidth="2" />)}
      <rect x={v.left} y="200" width={v.w} height="7" fill={corner ? '#5d3925' : '#8799a8'} />
      {v.top < -40 && (
        <g><rect x={v.left} y={v.top} width={v.w} height={-34 - v.top} fill="#dbe5eb" /><rect x={v.left} y="-36" width={v.w} height="7" fill="#eef3f6" />
          {Array.from({ length: Math.ceil((-34 - v.top) / 44) }, (_, i) => <path key={i} d={`M${v.left} ${-36 - 30 * (i + 1) - i * i * 7}h${v.w}`} stroke="#b9c8d2" strokeWidth="2" />)}
          {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${200 + i * 60} -36L${200 + i * 60 * (1 - (v.top + 36) / 150)} ${v.top}`} stroke="#b9c8d2" strokeWidth="2" />)}
          {v.top < -90 && <path d="M146-72h108l22-28H124Z" fill="#fff" />}</g>
      )}
      {!corner && v.top >= -40 && <g>{[-1, 0, 1].map((i) => <g key={i}><path d={`M${200 + i * 150 - 50} ${Math.min(-2, v.top + 14)}h100l8 9h-116Z`} fill="#fff" /><path d={`M${200 + i * 150 - 58} ${Math.min(7, v.top + 23)}h116l34 220h-184Z`} fill="#fff" opacity=".07" /></g>)}</g>}

      {p.place === 'cubicle' && (
        <>
          <Peek x={70} y={85} look={41} face="tired" /><Peek x={128} y={87} look={87} face="rushed" />
          {p.rival?.bot && <g className="peek"><g transform="translate(318 81) scale(.72)"><BotHead face={p.rival.face} /></g></g>}
          {p.rival && !p.rival.bot && <Peek x={318} y={81} look={p.rival.look} face={p.rival.face} tall />}
          <rect x={v.left} y="98" width={v.w} height="110" fill="#8595a8" /><rect x={v.left} y="98" width={v.w} height="9" fill="#64748a" /><path d="M200 107v100M28 107v100M372 107v100" stroke="#74849a" strokeWidth="5" />
          {Array.from({ length: Math.ceil(v.w / 14) }, (_, i) => <path key={i} d={`M${v.left + i * 14} 107v100`} stroke="#fff" opacity=".05" strokeWidth="5" />)}
          <g transform="translate(-4 24)"><rect x="48" y="92" width="70" height="48" fill="#fff" /><path d="M56 130l14-13 11 7 26-22" stroke="#d9573f" strokeWidth="3.500" fill="none" /><path d="M100 101h8v8" stroke="#d9573f" strokeWidth="3.500" fill="none" /></g>
          <rect x="280" y="116" width="74" height="40" fill="#3f7f86" /><T x={317} y={133} size={12} fill="#fff">HANG IN</T><T x={317} y={147} size={12} fill="#fff">THERE-ISH</T>
          <Notes x={46} y={170} n={Math.min(4, p.notes ?? 0)} />
        </>
      )}
      {p.place === 'office' && (
        <>
          <Window x={-4} y={22} w={116} h={100} time={time} weather={weather} />
          <rect x="252" y="20" width="152" height="188" fill="#d8e6ed" />
          {team.slice(0, 4).map((l, i) => <g key={i} transform={`translate(${272 + i * 32} ${214 - (i % 2) * 6}) scale(.68)`}><Standing look={lookFrom(l)} face={i % 2 ? 'calm' : 'happy'} item={(['mug', 'folder', 'phone', null] as const)[i % 4]} /></g>)}
          {p.rival?.bot && <g transform="translate(284 112) scale(.6)"><path d="M0 20v46M-22 68h44" stroke="#7d8aa0" strokeWidth="9" strokeLinecap="round" /><BotHead face={p.rival.face} /></g>}
          {!team.length && p.rival && !p.rival.bot && <g transform="translate(330 214) scale(.72)"><Standing look={lookFrom(p.rival.look)} face={p.rival.face} item="folder" /></g>}
          <rect x="252" y="20" width="152" height="188" fill="#bfe0ec" opacity=".28" /><path d="M262 190 330 24h20L282 190Z" fill="#fff" opacity=".22" /><path d="M252 20h152M252 208V20M328 20v188" stroke="#eef3f6" strokeWidth="6" /><rect x="260" y="30" width="62" height="17" fill="#fff" /><T x={291} y={42} size={9.5}>YOUR TEAM</T>
          <Notes x={122} y={84} n={p.notes ?? 0} />
        </>
      )}
      {corner && (
        <>
          <Window x={6} y={6} w={180} h={156} time={time} weather={weather} scale={0.6} /><Window x={214} y={6} w={180} h={156} time={time} weather={weather} scale={0.55} />
          <g transform="translate(60 246) scale(.95)"><Plant x={0} y={0} s={1.3} pot="#33293d" /></g>
        </>
      )}
      <g transform="translate(200 184)"><ellipse cy="62" rx="44" ry="6" fill="#1b1030" opacity=".2" /><rect x="-42" y="-64" width="84" height="74" rx="20" fill={corner ? '#a5482f' : '#3f5f90'} /><rect x="-42" y="-64" width="84" height="74" rx="20" fill="#1b1030" opacity=".12" /><Seated look={p.look} face={face} suit={p.place !== 'cubicle'} item={p.item} legs={false} /></g>
      <rect x="84" y="186" width="232" height="12" rx="3" fill={corner ? '#5d3925' : '#efe3cc'} /><rect x="94" y="198" width="212" height="62" fill={corner ? '#6f4630' : '#d9c9ab'} /><rect x="94" y="198" width="212" height="6" fill="#1b1030" opacity=".15" />{[0, 1].map((i) => <rect key={i} x={232} y={212 + i * 23} width="62" height="18" rx="2" fill="#1b1030" opacity=".09" />)}
      <ellipse cx="200" cy="262" rx="126" ry="5" fill="#1b1030" opacity=".15" />
      {p.item !== 'mug' && <g><rect x="246" y="146" width="56" height="37" rx="3" fill="#33293d" /><rect x="250" y="150" width="48" height="28" fill="#7ee0c9" /><path d="M255 157h20M255 163h32M255 169h14" stroke="#fff" strokeWidth="2.500" opacity=".8" /><path d="M269 183h10v4h-10Z" fill="#33293d" /></g>}
      <g fill="#fff"><path d="M104 172h15v14h-15Z" /><path d="M119 175q8 4 0 8" stroke="#fff" strokeWidth="2.500" fill="none" /></g><g className="steam" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".6" fill="none"><path d="M109 167q-3-4 0-8M114 167q-3-4 0-8" /></g>
      <Plant x={p.place === 'cubicle' ? 148 : corner ? 142 : 40} y={p.place === 'office' ? 250 : 186} s={p.place === 'office' ? 1.15 : 0.42} />
      {corner && <g><rect x="134" y="206" width="84" height="20" rx="2" fill="#ffd166" /><T x={176} y={220} size={11}>EXECUTIVE</T></g>}
    </>
  )
}
