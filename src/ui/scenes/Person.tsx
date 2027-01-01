const SKIN = ['#f6cfa8', '#e0a878', '#b97a4d', '#8c5635', '#63402b', '#f0bf98']
const HAIR = ['#2b2230', '#5a3322', '#a8502c', '#d9a441', '#8d8f99', '#3b3f6b', '#8c3b5c']
const CLOTH = ['#d9573f', '#3f7f86', '#e6a533', '#6a5fb0', '#5d8a4c', '#b6567a', '#3c5a8f']
const at = <T,>(list: T[], n: number) => list[Math.abs(n) % list.length]

export type Face = 'calm' | 'happy' | 'skeptical' | 'rushed' | 'tired' | 'visionary'
const MOUTH: Record<Face, string> = {
  calm: 'M-7 13q7 5 14 0', happy: 'M-9 11q9 11 18 0Z', skeptical: 'M-7 15q8-4 14 0', rushed: 'M-5 14h10', tired: 'M-6 15q6-3 12 0', visionary: 'M-10 11q10 9 20 0',
}
const BROW: Record<Face, [string, string]> = {
  calm: ['M-15-6q5-3 9 0', 'M6-6q5-3 9 0'], happy: ['M-15-8q5-4 9 0', 'M6-8q5-4 9 0'], skeptical: ['M-15-4h9', 'M6-10q5-4 10 1'],
  rushed: ['M-15-8l9 3', 'M15-8l-9 3'], tired: ['M-15-4l9-2', 'M15-4l-9-2'], visionary: ['M-16-11q5-4 10-1', 'M6-12q5-3 10 1'],
}

/** A head, drawn around 0,0 with a radius of about 24. `look` picks skin, hair, and style. */
export function Head({ look, face = 'calm' }: { look: number; face?: Face }) {
  const skin = at(SKIN, look)
  const hair = at(HAIR, look >> 2)
  const style = look % 5
  return (
    <g>
      {style === 1 && <path d="M-27 2C-32-34 32-34 27 2c3 16 1 26-3 30h-48c-4-4-6-14-3-30Z" fill={hair} />}
      {style === 3 && <circle cx="0" cy="-29" r="11" fill={hair} />}
      <circle cx="-24" cy="4" r="5" fill={skin} />
      <circle cx="24" cy="4" r="5" fill={skin} />
      <path d="M-23-4C-23-32 23-32 23-4v10c0 15-10 23-23 23S-23 21-23 6V-4Z" fill={skin} />
      {style === 0 && <path d="M-25-1C-29-36 29-36 25-1c-4-9-9-13-15-13-9 0-25-2-28 3-4 3-6 6-7 10Z" fill={hair} />}
      {style === 1 && <path d="M-25 0C-28-36 28-36 25 0 20-16 4-15-3-19-8-12-20-10-25 0Z" fill={hair} />}
      {style === 2 && <path d="M-26-2c-6-9 0-20 8-22 4-9 16-9 20-4 9-4 20 1 21 9 6 5 5 12 2 17-5-10-12-13-25-13S-22-11-26-2Z" fill={hair} />}
      {style === 3 && <path d="M-25-2C-27-35 27-35 25-2 20-13 10-17 0-17S-20-13-25-2Z" fill={hair} />}
      {style === 4 && <path d="M-25-3C-25-33 25-33 25-3l-5-9h-40l-5 9Z" fill={hair} />}
      <g stroke="#2b2230" strokeWidth="2.4" strokeLinecap="round" fill="none">
        <path d={BROW[face][0]} />
        <path d={BROW[face][1]} />
        {face === 'tired' ? <path d="M-14 3h8M6 3h8" /> : null}
      </g>
      {face !== 'tired' && (
        <g fill="#2b2230">
          <circle cx="-10" cy="3" r={face === 'visionary' ? 3.6 : 2.8} />
          <circle cx="10" cy="3" r={face === 'visionary' ? 3.6 : 2.8} />
        </g>
      )}
      <path d={MOUTH[face]} stroke="#2b2230" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill={face === 'happy' ? '#fff' : 'none'} />
      {look % 7 === 2 && (
        <g fill="none" stroke="#2b2230" strokeWidth="2">
          <circle cx="-10" cy="3" r="7.500" /><circle cx="10" cy="3" r="7.500" /><path d="M-2.500 3h5" />
        </g>
      )}
    </g>
  )
}
export const clothColor = (look: number) => at(CLOTH, look >> 1)
export const skinColor = (look: number) => at(SKIN, look)

/** Head and shoulders in a frame, for contacts and interviewers. */
export function Avatar({ look, face, size = 52, bg = '#cfe3e6' }: { look: number; face?: Face; size?: number; bg?: string }) {
  return (
    <svg className="avatar" width={size} height={size} viewBox="-40 -42 80 80" aria-hidden="true">
      <rect x="-40" y="-42" width="80" height="80" fill={bg} />
      <path d="M-34 46c0-18 14-22 34-22s34 4 34 22Z" fill={clothColor(look)} />
      <Head look={look} face={face} />
    </svg>
  )
}
