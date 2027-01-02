import { FRIEND } from '../../content'
import { FRIEND_LOOK, lookFrom, Lounging, Seated, Sleeping, Standing } from './Person'
import { Box, Frame, Lamp, Notes, Plant, Rug, Sofa, SofaArms, Window } from './parts'
import type { SceneProps, View } from './Scene'

/** Each friend's wall, between the window and the lamp. */
function FriendWall({ id }: { id: string }) {
  switch (id) {
    case 'marisol': return <g><path d="M172 26q80 14 148-2" stroke="#33293d" strokeWidth="2" fill="none" /><g className="sway-slow"><path d="M184 29h24l6 8-6 5-2-2v20h-20v-20l-2 2-6-5Z" fill="#8ec9d8" /><path d="M228 32h22v26h-9v-14h-4v14h-9Z" fill="#6a5fb0" /><path d="M268 31h8v20h10v8h-18ZM292 29h8v20h10v8h-18Z" fill="#f4efe2" /></g></g>
    case 'otis': return <g><rect x="176" y="18" width="130" height="50" fill="#b98a55" /><g fill="#8d6538">{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={184 + (i % 8) * 16} cy={26 + Math.floor(i / 8) * 17} r="1.500" />)}</g><g stroke="#4c5560" strokeWidth="5" strokeLinecap="round" fill="none"><path d="M192 28v28M186 28h12M222 30v26M218 26a6 6 0 0 0 9 0M250 28v18" /><path d="M250 46v12" stroke="#d9573f" strokeWidth="7" /></g><g className="hop"><ellipse cx="284" cy="49" rx="11" ry="8" fill="#63b3dc" /><circle cx="292" cy="41" r="6.500" fill="#63b3dc" /><path d="M298 41l6 2-6 2Z" fill="#e6a533" /><circle cx="294" cy="40" r="1.200" fill="#2b2230" /></g></g>
    case 'june': return <g><path d="M176 64h132" stroke="#7c4f35" strokeWidth="6" /><path d="M176 30h132" stroke="#7c4f35" strokeWidth="6" />{Array.from({ length: 15 }, (_, i) => <rect key={i} x={180 + i * 8.4} y={38 + (i % 3) * 2} width="7" height={23 - (i % 3) * 2} fill={['#c2453d', '#f4efe2', '#3f7f86'][i % 3]} />)}<path d="M190 27v-14h22v14ZM222 27v-10h30v10Z" fill="#f4efe2" /><circle cx="284" cy="17" r="10" fill="#fff" stroke="#33293d" strokeWidth="2.500" /><path d="M284 11v6h5" stroke="#33293d" strokeWidth="2" fill="none" /></g>
    case 'theo': return <g><rect x="178" y="14" width="58" height="52" fill="#2b2230" /><circle cx="207" cy="40" r="21" fill="#3d3350" /><circle className="spin" cx="207" cy="40" r="21" fill="none" stroke="#6a5f80" strokeDasharray="30 12" strokeWidth="1.500" /><circle cx="207" cy="40" r="7" fill="#e6a533" /><g fill="#4b3f66">{[0, 1, 2, 3].map((i) => <path key={i} d={`M${250 + (i % 2) * 28} ${14 + Math.floor(i / 2) * 27}h24v24h-24l12-12Z`} />)}</g></g>
    default: return <g><Frame x={182} y={14} w={42} h={52} c="#d9788b" /><Frame x={232} y={22} w={34} h={40} c="#63b3dc" /><path d="M278 62h34" stroke="var(--trim)" strokeWidth="6" /><Plant x={295} y={60} s={0.55} pot="#3f7f86" /></g>
  }
}
/** What sits above the picture rail, for tall screens. */
const High = ({ top, accent }: { top: number; accent: string }) => top > -46 ? null : (
  <g><path d="M200 -400V-44" stroke="#33293d" strokeWidth="3" /><path d="M166-14q4-32 34-32t34 32Z" fill={accent} /><path d="M200-46q30 0 34 32h-16q0-22-18-32Z" fill="#000" opacity=".1" /><ellipse cx="200" cy="-13" rx="15" ry="7" fill="#fff0b3" /></g>
)
export function Home(p: SceneProps & { view: View }) {
  const { theme, view: v, time, weather } = p
  const night = time === 'night'
  const f = p.host ? { ...FRIEND.sam, id: '', rug: p.host.rug, couch: p.host.couch } : FRIEND[p.friend ?? 'sam']
  const face = p.mood ?? 'calm'
  const couch = p.place === 'couch'
  const stripes = Math.ceil(v.w / 40) + 2
  const first = Math.floor(v.left / 40) * 40
  const sofa = couch ? { x: 90, w: 222, color: f.couch } : p.place === 'studio' ? null : { x: 112, w: 176, color: p.place === 'loft' ? '#c98a2b' : '#4a6fa5' }
  const alone = !couch || p.alone
  const seat = couch ? (alone ? 200 : 252) : 200
  return (
    <>
      <rect x={v.left} y={v.top} width={v.w} height={v.h} fill={theme.wall} />
      {Array.from({ length: stripes }, (_, i) => <rect key={i} x={first + i * 40} y={v.top} width="20" height={206 - v.top} fill={theme.wall2} />)}
      <rect x={v.left} y="206" width={v.w} height="64" fill={theme.floor} />
      {Array.from({ length: stripes }, (_, i) => <path key={i} d={`M${first + i * 40 + 10} 206l${((first + i * 40 - 190) * 0.22).toFixed(1)} 64`} stroke="#1b1030" opacity=".1" strokeWidth="2" />)}
      <path d={`M${v.left} 230h${v.w}`} stroke="#1b1030" opacity=".07" strokeWidth="2" />
      <rect x={v.left} y="197" width={v.w} height="10" fill="var(--trim)" /><rect x={v.left} y="207" width={v.w} height="4" fill="#1b1030" opacity=".15" />
      <High top={v.top} accent={theme.accent} />
      {!night && weather !== 'rain' && <path d="M60 130h90l70 140H110Z" fill="#fff3c4" opacity=".13" />}

      {couch && (
        <>
          <Window x={46} y={30} w={104} h={84} time={time} weather={weather} curtain={f.rug} />
          <FriendWall id={f.id} />
          <path d={`M${v.left} 2Q110 26 200 4T${v.left + v.w} 4`} stroke="#33293d" strokeWidth="1.500" fill="none" />
          {Array.from({ length: 11 }, (_, i) => { const x = 20 + i * 36; return <circle key={i} className="twinkle" cx={x} cy={x < 200 ? 4 + Math.sin((x / 200) * 3.14) * 11 + 3 : 7 - Math.sin(((x - 200) / 200) * 3.14) * 5} r="4.200" fill={['#ffd166', '#ef6f6c', '#7ee0c9'][i % 3]} /> })}
          <Rug x={201} y={246} w={158} color={f.rug} />
          <Lamp x={352} y={224} on={night} />
          <Plant x={44} y={228} s={1.05} pot="#3f7f86" />
          {!!p.notes && <Notes x={318} y={34} n={p.notes} />}
        </>
      )}
      {!couch && (
        <>
          {p.place === 'loft' ? <Window x={24} y={10} w={224} h={124} time={time} weather={weather} scale={0.8} /> : p.place === 'flat' ? <Window x={44} y={26} w={140} h={92} time={time} weather={weather} curtain={theme.accent} /> : <Window x={46} y={28} w={92} h={90} time={time} weather={weather} curtain={theme.accent} />}
          {p.place === 'studio' ? <><Frame x={176} y={22} w={40} h={50} c="#63b3dc" /><Frame x={226} y={30} w={32} h={38} c="#d9788b" />{!!p.notes && <Notes x={282} y={40} n={p.notes} />}</> : (
            <g><rect x="284" y="24" width="96" height="186" fill="#7c4f35" /><rect x="290" y="30" width="84" height="174" fill="#5d3925" />{[0, 1, 2, 3].map((r) => <g key={r}><path d={`M288 ${72 + r * 42}h88`} stroke="#7c4f35" strokeWidth="6" />{r !== 1 && Array.from({ length: r === 3 ? 4 : 7 }, (_, i) => <rect key={i} x={294 + i * 8} y={38 + r * 42 + (i % 3) * 3} width="7" height={31 - (i % 3) * 3} fill={['#d9573f', '#ffd166', '#3f7f86', '#d9788b', '#f4efe2'][(i + r) % 5]} />)}</g>)}
              {Array.from({ length: Math.min(4, p.trophies ?? 0) }, (_, i) => <path key={i} d={`M${298 + i * 19} 88h12v6q0 8-4 9v4h4v4h-12v-4h4v-4q-4-1-4-9Z`} fill={['#c98f5a', '#cfd6de', '#ffd166', '#ffe49a'][i]} />)}
              <Plant x={360} y={69} s={0.5} /></g>
          )}
          <Rug x={200} y={247} w={156} color="#c2564a" />
          <Lamp x={p.place === 'studio' ? 352 : 62} y={p.place === 'studio' ? 222 : 226} on={night} />
          {p.place === 'studio' && <g><ellipse cx="200" cy="228" rx="122" ry="6" fill="#1b1030" opacity=".2" /><path d="M96 226v-52M304 226v-30" stroke="#7c4f35" strokeWidth="8" strokeLinecap="round" /><rect x="96" y="184" width="208" height="36" rx="9" fill="#f4efe2" /><rect x="96" y="200" width="208" height="24" rx="7" fill="#6a5fb0" /><rect x="100" y="164" width="52" height="28" rx="11" fill="#fff" /></g>}
          {p.place === 'studio' ? <Plant x={42} y={232} s={1.05} pot="#e6a533" /> : <Plant x={26} y={240} s={1.15} pot="#e6a533" />}
        </>
      )}
      {sofa && <Sofa x={sofa.x} y={228} w={sofa.w} color={sofa.color} />}
      {couch && !alone && !p.asleep && (() => {
        const mood = p.friendFace ?? 'calm'
        return <g transform="translate(150 184)"><Seated look={p.host ? lookFrom(p.host.look) : FRIEND_LOOK[f.id]} face={mood} item={mood === 'angry' || mood === 'skeptical' ? 'crossed' : night ? 'popcorn' : 'mug'} /></g>
      })()}
      {p.asleep ? <g transform={`translate(${sofa ? sofa.x + 8 : 100} ${sofa ? 186 : 188})`}><Sleeping look={p.look} w={sofa ? sofa.w - 12 : 200} /></g>
        : p.lounging && sofa ? <g transform={`translate(${sofa.x + 8} 186)`}><Lounging look={p.look} face={face} item={p.item} /></g>
        : !p.standing && <g transform={`translate(${seat} 184)`}><Seated look={p.look} face={face} item={p.item} /></g>}
      {sofa && <SofaArms x={sofa.x} y={228} w={sofa.w} color={sofa.color} />}
      {p.standing && <g transform={`translate(${p.spot ?? (couch ? 262 : 226)} 256) rotate(${p.lean ?? 0})${p.flip ? ' scale(-1 1)' : ''}`}><Standing look={p.look} face={face} item={p.item} /></g>}
      {couch && <><Box x={330} y={258} w={50} h={34} label="MUGS" />{p.savings !== undefined && <g transform="translate(355 224)"><ellipse rx="13" ry="3.500" fill="#1b1030" opacity=".2" /><path d="M-11-26h22v23q0 3-3 3h-16q-3 0-3-3Z" fill="#dff2f4" opacity=".6" /><rect x="-9.500" y={-2 - 22 * Math.min(1, p.savings)} width="19" height={22 * Math.min(1, p.savings)} rx="2" fill="#5fae6e" /><path d="M-11-26h22v23q0 3-3 3h-16q-3 0-3-3Z" fill="none" stroke="#fff" opacity=".7" strokeWidth="1.500" /><rect x="-12" y="-30" width="24" height="5" rx="2" fill="#e6a533" /></g>}</>}
    </>
  )
}
