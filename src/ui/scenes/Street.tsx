import { Standing } from './Person'
import { City } from './parts'
import type { SceneProps, View } from './Scene'

/** Out and about: gigs, errands, and apartment viewings. */
export function Street(p: SceneProps & { view: View }) {
  const v = p.view
  const shops = [['#c2564a', '#ffd166'], ['#3f7f86', '#f4efe2'], ['#8a5aa0', '#7ee0c9'], ['#d99a2b', '#c2453d']]
  const first = Math.floor(v.left / 112) * 112
  const n = Math.ceil(v.w / 112) + 2
  return (
    <>
      <svg x={v.left} y={v.top} width={v.w} height={200 - v.top} viewBox={`0 0 ${v.w} ${200 - v.top}`}><City w={v.w} h={200 - v.top} time={p.time} weather={p.weather} /></svg>
      <g className="parallax">
        {Array.from({ length: n + 1 }, (_, i) => { const x = first + i * 112; const [c, a] = shops[(((x / 112) % 4) + 4) % 4]; return (
          <g key={x}><rect x={x + 4} y="84" width="104" height="124" fill={c} /><rect x={x + 4} y="84" width="104" height="9" fill="#1b1030" opacity=".18" /><rect x={x + 14} y="134" width="50" height="50" fill="#cfe7ec" /><path d={`M${x + 14} 184l34-50h14l-34 50Z`} fill="#fff" opacity=".35" /><rect x={x + 72} y="134" width="27" height="74" fill="#1b1030" opacity=".35" />
            <path d={`M${x + 8} 112h96l6 16H${x + 2}Z`} fill={a} />{[0, 1, 2, 3].map((k) => <path key={k} d={`M${x + 20 + k * 24} 112h12l${k - 1} 16h-13Z`} fill="#fff" opacity=".45" />)}{[0, 1, 2].map((k) => <rect key={k} x={x + 18 + k * 30} y="98" width="17" height="9" fill="#fff" opacity=".25" />)}</g>) })}
      </g>
      <rect x={v.left} y="206" width={v.w} height="40" fill="#b8bfc6" /><rect x={v.left} y="244" width={v.w} height="6" fill="#8a929b" /><rect x={v.left} y="250" width={v.w} height="20" fill="#4c5560" />
      <g className="parallax">{Array.from({ length: n * 2 }, (_, i) => <path key={i} d={`M${first + i * 56} 206l-8 38`} stroke="#8a929b" strokeWidth="2" />)}</g>
      <g transform="translate(200 240)"><ellipse rx="34" ry="5" fill="#1b1030" opacity=".22" /><Standing look={p.look} face={p.mood} item={p.item} walk /></g>
    </>
  )
}
