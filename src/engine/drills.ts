import { GROUP, MOODS } from '../content'
import { int, pick, shuffle, type HasRng } from './rng'
import type { QuizRound, SkillId } from './types'

/** Makes a round from a right answer and some wrong ones, in a random order. */
function round(s: HasRng, prompt: string, right: string, wrong: string[], why: string, code?: string): QuizRound {
  const options = shuffle(s, [right, ...new Set(wrong.filter((w) => w !== right))].slice(0, 4))
  return { prompt, options, answer: options.indexOf(right), why, ...(code ? { code } : {}) }
}
const near = (n: number, by: number, show: (x: number) => string) => [n + by, n - by, n + by * 2].filter((x) => x > 0).map(show)
const usd = (n: number) => `$${n.toLocaleString('en-US')}`
const LINES: [string, string, string, string][] = [
  ['We moved the meeting to 3.', 'The meeting was moved by us to a time of 3.', 'It has been decided that the meeting moves.', 'Regarding the meeting: 3.'],
  ['Your order ships today.', 'Shipping of your order is something that happens today.', 'Today, shipping, with regard to your order.', 'We are pleased to announce a shipping event.'],
  ['We made a mistake, and here is the fix.', 'Mistakes were made, and fixes are being explored.', 'There has been an occurrence.', 'Going forward, learnings will be had.'],
  ['Call us by Friday.', 'Friday is the day before which calling us is advised.', 'Please do not hesitate to reach out at your earliest Friday.', 'A call, ideally, Friday-ish.'],
  ['Two people can do this in a week.', 'This is doable in a week by a number of people, being two.', 'Resourcing is estimated at two.', 'A week-based effort is anticipated.'],
  ['The shop opens at nine.', 'Opening hours commence in the morning at nine.', 'Nine is when the shop is opened by staff.', 'It should be noted that the shop opens.'],
]
type Maker = (s: HasRng) => QuizRound
/** Short practice questions for deep study. Most are built from random numbers, so they don't run out. */
const MAKERS: Partial<Record<SkillId, Maker[]>> = {
  code: [
    (s) => { const a = int(s, 0, 3), b = a + int(s, 3, 7); return round(s, 'How many times does this print?', `${b - a}`, near(b - a, 1, String), `It runs for every i from ${a} up to ${b - 1}.`, `for (let i = ${a}; i < ${b}; i++) {\n  print("hi")\n}`) },
    (s) => { const a = int(s, 2, 6), b = int(s, 1, 5); return round(s, 'What is x at the end?', `${a * 2 + b}`, [`${a * 2}`, `${a + b}`, `${(a + b) * 2}`], `Doubling comes first: ${a * 2}. Then add ${b}.`, `x = ${a}\nx = x * 2\nx = x + ${b}`) },
    (s) => { const n = int(s, 3, 6); return round(s, 'Which index holds the last item?', `${n - 1}`, [`${n}`, `${n + 1}`, '0'], 'Counting starts at 0, so the last index is one less than the length.', `list = [${Array.from({ length: n }, () => int(s, 1, 9)).join(', ')}]`) },
  ],
  data: [
    (s) => { const m = int(s, 4, 9) * 10, d = int(s, 1, 3) * 10; return round(s, `What is the average of ${m - d}, ${m}, and ${m + d}?`, `${m}`, near(m, 10, String), 'The outer two balance each other, so the middle is the average.') },
    (s) => { const a = int(s, 2, 9) * 100, p = pick(s, [10, 20, 25, 50]); return round(s, `Visits went from ${a} to ${a + (a * p) / 100}. What was the growth?`, `${p}%`, [`${p + 10}%`, `${p / 2}%`, `${p * 2}%`], `The gain is ${(a * p) / 100}, and ${(a * p) / 100} of ${a} is ${p}%.`) },
    (s) => { const a = [int(s, 1, 4), int(s, 5, 7), int(s, 8, 12), int(s, 60, 90)], m = a[1]; return round(s, `Salaries of ${a[0]}, ${m}, and ${a[3]}. Which number describes the typical one best?`, `The median, ${m}`, [`The average, ${Math.round((a[0] + m + a[3]) / 3)}`, `The highest, ${a[3]}`, 'The total'], 'One huge value drags the average. The median stays put.') },
  ],
  systems: [
    (s) => { const n = int(s, 2, 9); return round(s, `A job takes ${n} minutes and runs every ${n - 1} minutes. What happens?`, 'Jobs pile up', ['Nothing, it is fine', 'It gets faster', 'It runs once'], 'Work arrives faster than it finishes, so a queue grows.') },
    (s) => { const p = pick(s, [10, 20]); return round(s, `Two separate backups each fail ${p}% of the time. How often do both fail?`, `${(p * p) / 100}%`, [`${p}%`, `${p * 2}%`, `${p / 2}%`], `${p}% of ${p}% is ${(p * p) / 100}%.`) },
    (s) => { const at = pick(s, ['2:10', '4:45', '11:20']); return round(s, `Errors began at ${at}. What do you check first?`, `What changed just before ${at}`, ['Who is on holiday', 'The newest hire', 'Everything, in order'], 'Most outages follow a change.') },
  ],
  sales: [
    (s) => { const c = int(s, 2, 9) * 10, p = pick(s, [10, 20, 50]); return round(s, `You call ${c} people and ${p}% say yes. How many sales?`, `${(c * p) / 100}`, near((c * p) / 100, 2, String), `${p}% of ${c} is ${(c * p) / 100}.`) },
    (s) => { const goal = int(s, 3, 8), r = pick(s, [4, 5, 10]); return round(s, `One in ${r} pitches works. You need ${goal} sales. How many pitches should you plan?`, `${goal * r}`, [`${goal + r}`, `${goal * (r - 1)}`, `${goal * r * 2}`], `${goal} times ${r} is ${goal * r}.`) },
    (s) => round(s, `"${pick(s, ['We are happy with what we have', 'Send me some information', 'Now is a bad time'])}." What is the best next line?`, '"What would have to change for it to be worth a look?"', ['"You are making a mistake."', '"Okay, bye."', '"I will call every day."'], 'An open question keeps the talk alive and tells you what matters.'),
  ],
  finance: [
    (s) => { const c = int(s, 2, 8), m = int(s, 2, 6), f = m * int(s, 5, 12) * 10; return round(s, `It costs $${c} to make and sells for $${c + m}. Fixed costs are ${usd(f)}. How many sales to break even?`, `${f / m}`, [`${Math.round(f / (c + m))}`, `${Math.round(f / c)}`, `${(f / m) * 2}`], `Each sale earns $${m}, and ${f} / ${m} is ${f / m}.`) },
    (s) => { const p = int(s, 4, 12) * 10, d = pick(s, [10, 20, 50]); return round(s, `A $${p} item is ${d}% off. What do you pay?`, `$${p - (p * d) / 100}`, [`$${p - (p * d) / 200}`, `$${(p * d) / 100}`, `$${p + d}`], `${d}% of $${p} is $${(p * d) / 100}.`) },
    (s) => { const r = int(s, 5, 9) * 100, c = r - int(s, 1, 4) * 100; return round(s, `Revenue is ${usd(r)} and costs are ${usd(c)}. What is the profit?`, usd(r - c), [usd(r + c), usd(r), usd(c)], 'Profit is what is left after costs.') },
  ],
  strategy: [
    (s) => { const a = int(s, 3, 6) * 100, b = a * 2 + 200; return round(s, `Plan A earns ${usd(a)} for sure. Plan B has a 50% chance of ${usd(b)}. Which is worth more on average?`, `B, at ${usd(b / 2)}`, [`A, at ${usd(a)}`, 'They are equal', `B, at ${usd(b)}`], `Half of ${usd(b)} is ${usd(b / 2)}.`) },
    (s) => { const n = int(s, 3, 9); return round(s, 'You can do one thing today. Which?', `A small task that unblocks ${n} people`, ['A big task due next month', 'Tidying the folder names', 'A meeting about priorities'], `Unblocking ${n} people multiplies your hour.`) },
    (s) => { const w = int(s, 2, 5); return round(s, `You are ${w} weeks into a project, and it clearly will not work. What matters most?`, 'What the next week costs and brings', [`The ${w} weeks already spent`, 'Who suggested it', 'How close it looks to done'], 'Time already spent is gone either way.') },
  ],
  design: [
    (s) => { const n = pick(s, [8, 4]), k = int(s, 2, 5); return round(s, `Your spacing uses steps of ${n}. Which gap fits the system?`, `${n * k}px`, [`${n * k + 3}px`, `${n * k - 1}px`, `${n * k + 1}px`], `${n * k} is a multiple of ${n}.`) },
    (s) => { const w = int(s, 2, 6) * 160; return round(s, `A 16:9 picture is ${w} wide. How tall is it?`, `${(w / 16) * 9}`, [`${w / 2}`, `${(w / 4) * 3}`, `${w}`], `${w} / 16 is ${w / 16}, times 9.`) },
    (s) => round(s, `Nobody notices the "${pick(s, ['Buy', 'Sign up', 'Save'])}" button. What do you try first?`, 'Make it stand out more than what is around it', ['Add a second button', 'Make everything bold', 'Explain it in a paragraph'], 'Attention is relative. Quiet the rest, or strengthen the one.'),
  ],
  writing: [
    (s) => { const l = pick(s, LINES); return round(s, 'Which line would people finish reading?', l[0], l.slice(1), 'Short, active, and about one thing.') },
    (s) => { const [a, b, c] = pick(s, [['their', 'there', 'they\'re'], ['its', 'it\'s', 'its\''], ['your', 'you\'re', 'yours']]); return round(s, `Fill the gap: "The team lost ___ charger."`.replace('The team lost', a === 'its' ? 'The laptop lost' : a === 'your' ? 'You lost' : 'The team lost'), a, [b, c], `"${a}" shows who it belongs to.`) },
    (s) => { const n = int(s, 3, 9) * 100; return round(s, `The limit is ${n} words, and you have ${n + 100}. What goes first?`, 'The sentence you like but do not need', ['Every second word', 'The ending', 'All the full stops'], 'If the piece works without it, it can go.') },
  ],
  video: [
    (s) => { const f = pick(s, [24, 30]), t = int(s, 2, 9); return round(s, `How many frames are in ${t} seconds at ${f} frames a second?`, `${f * t}`, [`${f * t + f}`, `${f + t}`, `${f * t - f}`], `${f} times ${t} is ${f * t}.`) },
    (s) => { const t = int(s, 3, 9) * 10; return round(s, `You have ${t} minutes of footage for a 2-minute video. Where do you start?`, 'Pick the best moments, then build around them', ['Use the first 2 minutes', 'Speed it all up', 'Start with the titles'], 'The edit begins with choosing.') },
    (s) => round(s, `The ${pick(s, ['interview', 'product shot', 'street scene'])} feels slow. What do you try first?`, 'Cut earlier, before the action ends', ['Louder music', 'More transitions', 'A longer intro'], 'Leaving a shot early pulls the viewer forward.'),
  ],
}
const WANT = { concise: 'A short answer', story: 'A story', evidence: 'Proof', buzz: 'The big picture' }

/** One practice question for a skill. People questions rehearse reading the room. */
export function makeDrill(s: HasRng, skill: SkillId): QuizRound {
  const makers = MAKERS[skill]
  if (makers) return pick(s, makers)(s)
  if (int(s, 0, 2) === 0) {
    const g = pick(s, GROUP)
    return round(s, `Someone in the group says: "${g.line.replace(/^\((.*)\)$/, '$1')}"`, g.best, [g.ok, g.bad], g.why)
  }
  const m = MOODS[pick(s, Object.keys(MOODS))]
  return round(s, `The interviewer ${pick(s, m.tells)}. What do they want from you?`, WANT[m.best], Object.values(WANT), `That is someone ${m.name.toLowerCase()}. ${WANT[m.best]} lands best.`)
}
