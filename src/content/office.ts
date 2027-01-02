import { EXTRA_GROUP } from './interviews-extra'

export const RIVAL_STYLES = [
  { id: 'early', text: 'Is always already in the meeting' },
  { id: 'loud', text: 'Repeats your idea, louder' },
  { id: 'nice', text: 'Brings in muffins. They are excellent muffins.' },
  { id: 'chart', text: 'Has a chart about their charts' },
  { id: 'golf', text: 'Golfs with someone\'s uncle' },
  { id: 'brand', text: 'Posts daily about being humble' },
  { id: 'agent', text: 'Never sleeps, never blinks, sometimes makes things up' },
]
export const RIVAL_STYLE = Object.fromEntries(RIVAL_STYLES.map((r) => [r.id, r])) as Record<string, (typeof RIVAL_STYLES)[number]>

export interface Goal { name: string; text: string; kind: 'projects' | 'study' | 'support' | 'standing' | 'calm'; need: number }
export const GOALS: Record<string, Goal> = {
  ship: { name: 'Ship it', text: 'Finish 3 projects', kind: 'projects', need: 3 },
  steady: { name: 'Steady hands', text: 'Finish 2 projects', kind: 'projects', need: 2 },
  grow: { name: 'Growth plan', text: 'Study 4 times', kind: 'study', need: 4 },
  loved: { name: 'Be well liked', text: 'End the quarter with 70 standing', kind: 'standing', need: 70 },
  calm: { name: 'Work-life balance, allegedly', text: 'End the quarter at 40 stress or less', kind: 'calm', need: 40 },
  people: { name: 'People first', text: 'Support your team 3 times', kind: 'support', need: 3 },
}

/** Group interviews: someone speaks, and you choose how to join in. */
export const GROUP: { line: string; best: string; ok: string; bad: string; why: string }[] = [
  { line: 'I think we can all agree that my plan is the only plan.', best: 'I like the first half. What would make it work for a smaller budget?', ok: 'Let us hear one more option before we pick.', bad: 'I do not agree, and neither does anyone else.', why: 'Build on what works, then steer.' },
  { line: '(They have not said a word in ten minutes.)', best: 'You were nodding at the cost part. What did you notice?', ok: 'Does anyone else want to add something?', bad: 'Since some of us are not contributing, I will go on.', why: 'A specific invitation is easier to accept.' },
  { line: 'We have four minutes left and nine ideas.', best: 'Let us vote on the top two and give each a minute.', ok: 'We should probably speed up.', bad: 'Here is a tenth idea.', why: 'Groups need a next step, not a reminder.' },
  { line: 'That is what I said five minutes ago.', best: 'You did, and I should have credited you. Can you take us through it?', ok: 'Right, sorry. Carry on.', bad: 'I said it better.', why: 'Giving credit costs nothing and earns trust.' },
  { line: 'The numbers on the handout are wrong.', best: 'Good catch. If we assume half, does our answer change?', ok: 'We should ask someone about that.', bad: 'Ignore it. They will not check.', why: 'Test whether the problem matters.' },
  { line: 'Honestly? This exercise is pointless.', best: 'Fair. Shall we get it done well and quickly?', ok: 'Let us stay positive.', bad: 'Completely. Shall we just leave?', why: 'Acknowledge the mood, then move.' },
  { line: 'I have written the whole answer. You can all sign it.', best: 'That saves us time. Let us read it together and mark what is missing.', ok: 'Could you summarize it?', bad: 'Fine by me. Where do I sign?', why: 'Use the work, but keep it shared.' },
  { line: 'You two clearly disagree. Who is right?', best: 'We agree on the goal. We differ on the order. Here is a way to test it.', ok: 'We can agree to disagree.', bad: 'Me.', why: 'Find the shared goal first.' },
  { line: 'My last company did it this way, and it failed.', best: 'What broke first? We can plan around that.', ok: 'We are not your last company.', bad: 'Maybe your last company was the problem.', why: 'Someone else\'s failure is free research.' },
  { line: 'Could someone take notes?', best: 'I will, and I will read back what we decided at the end.', ok: 'I can if nobody else wants to.', bad: '(Look at the youngest person.)', why: 'Notes are quiet power.' },
  { line: 'So, in conclusion... what was our conclusion?', best: 'Three points: cheaper, sooner, and who owns it. Did I miss any?', ok: 'I think we mostly agreed.', bad: 'That teamwork is important.', why: 'A clear summary makes the group look good.' },
  { line: 'I was told there would be lunch.', best: 'Same. Let us land this by noon and go find it.', ok: 'Can we focus, please?', bad: 'There is no lunch. There was never lunch.', why: 'A little warmth, a clear deadline.' },
  ...EXTRA_GROUP,
]
