import type { PathId, QuizRound, Style } from '../engine/types'
import { EXTRA_MOODS, EXTRA_QUESTIONS, EXTRA_STORIES, EXTRA_TELLS, HARD_QUIZ } from './interviews-extra'
import { MORE_QUESTIONS, MORE_QUIZ, MORE_STORIES } from './interviews-more'

/** Each mood has one best style and one that is merely fine. */
export const MOODS: Record<string, { name: string; best: Style; ok: Style; tells: string[] }> = {
  rushed: { name: 'Rushed', best: 'concise', ok: 'evidence', tells: ['checks a watch that is not there', 'already has a hand on the door', 'nods faster than you are talking'] },
  chatty: { name: 'Chatty', best: 'story', ok: 'buzz', tells: ['leans back and offers you a biscuit', 'asks where your accent is from, then guesses', 'has not looked at your resume, but loves your shoes'] },
  skeptical: { name: 'Skeptical', best: 'evidence', ok: 'concise', tells: ['circles something on your resume, slowly', 'raises one eyebrow and leaves it there', 'says "hm" and writes nothing down'] },
  visionary: { name: 'Visionary', best: 'buzz', ok: 'story', tells: ['draws three arrows on the glass wall', 'describes the company as "a verb"', 'is standing on a balance board'] },
  ...EXTRA_MOODS,
}
for (const id in EXTRA_TELLS) MOODS[id].tells.push(...EXTRA_TELLS[id])
export const STYLES: Record<Style, string> = { concise: 'Short', story: 'Story', evidence: 'Proof', buzz: 'Big picture' }

export const QUESTIONS: { q: string; a: Record<Style, string> }[] = [
  { q: 'Tell me about yourself.', a: { concise: 'I learn fast, I finish things, and I can start Monday.', story: 'It started with a broken cash register and a line out the door...', evidence: 'In my last role I cleared a three-month backlog in five weeks.', buzz: 'I sit where people, process, and possibility meet.' } },
  { q: 'Why do you want to work here?', a: { concise: 'You do useful work, and I want to help.', story: 'My neighbor uses your product. She tells everyone. Everyone.', evidence: 'You grew 20% last year, and your support queue shows it. I can fix that.', buzz: 'You are not building a company. You are building a category.' } },
  { q: 'What is your greatest weakness?', a: { concise: 'I say yes too quickly. I use a list now.', story: 'I once color-coded a picnic. My friends held a meeting about it.', evidence: 'I over-prepared. I track my time now and cut prep by a third.', buzz: 'I see the future state so clearly that the present feels slow.' } },
  { q: 'There is a gap here. Can you explain it?', a: { concise: 'I was laid off. I have been studying since.', story: 'The whole floor was let go over a video call. Then the host got disconnected.', evidence: 'Since then: two courses, one project, and 40 applications.', buzz: 'I call it a strategic repositioning of the self.' } },
  { q: 'Where do you see yourself in five years?', a: { concise: 'Better at this, and trusted with more.', story: 'Running a small team, with a plant I have kept alive the entire time.', evidence: 'Leading a team. My last two managers both put that in my reviews.', buzz: 'Wherever the curve is, slightly ahead of it.' } },
  { q: 'How do you handle conflict?', a: { concise: 'Early, in private, and about the work.', story: 'Two cooks, one oven, one wedding. Let me set the scene.', evidence: 'I took over our angriest account. They renewed for two years.', buzz: 'Conflict is just alignment that has not been unlocked.' } },
  { q: 'Why should we hire you over someone else?', a: { concise: 'I will make your week easier. That is the job.', story: 'The last place hired someone else first. Then they called me back.', evidence: 'I match four of your five requirements. I am halfway through the fifth.', buzz: 'Because you do not need an employee. You need a multiplier.' } },
  { q: 'Tell me about a time you failed.', a: { concise: 'I missed a deadline by guessing. Now I ask on day one.', story: 'Picture 300 mugs, and every one of them says "Word\'s Best Boss".', evidence: 'A launch slipped two weeks. I added a checklist, and the next four were on time.', buzz: 'I do not fail. I prototype outcomes.' } },
  { q: 'What are your salary expectations?', a: { concise: 'The top of your posted range.', story: 'My grandmother sold fabric. She taught me never to go first.', evidence: 'Similar roles here pay 8% above your range. I can show you.', buzz: 'I think of compensation as shared belief, expressed monthly.' } },
  { q: 'Do you have any questions for us?', a: { concise: 'What does a good first month look like?', story: 'I saw the mural in the lobby. Who painted it?', evidence: 'Three people held this role in two years. What changed?', buzz: 'If this company were a weather system, where is it heading?' } },
  ...MORE_QUESTIONS,
  ...EXTRA_QUESTIONS,
]

export const STAR_LABELS: Record<string, string> = { S: 'Situation', T: 'Task', A: 'Action', R: 'Result' }
/** S, T, A, R, and a decoy that does not belong in the answer. */
export const STORIES: { prompt: string; S: string; T: string; A: string; R: string; X: string }[] = [
  { prompt: 'A time you solved a problem under pressure', S: 'The card reader died at noon on our busiest Saturday.', T: 'I was on shift alone and had to keep the line moving.', A: 'I set up a paper ledger and a cash-only express lane.', R: 'We served everyone and finished $200 up.', X: 'Saturdays are also when I do laundry.' },
  { prompt: 'A time you dealt with a difficult customer', S: 'A client called, furious about a bill from March.', T: 'I had to keep the account without giving away the store.', A: 'I read every line with her until we found the double charge.', R: 'She stayed, and sent us two new clients.', X: 'My ringtone at the time was a duck.' },
  { prompt: 'A time you led without a title', S: 'Our manager left two weeks before the big launch.', T: 'Somebody had to own the schedule.', A: 'I ran a ten-minute standup and wrote down every promise.', R: 'We launched on the day, and nobody cried.', X: 'I have always found titles interesting.' },
  { prompt: 'A time you made a mistake', S: 'I sent the draft price list to 300 customers.', T: 'I needed to fix it before anyone placed an order.', A: 'I told my boss at once and sent a clear correction.', R: 'We lost nothing, and I built a send checklist we still use.', X: 'Honestly, it was mostly the intern.' },
  { prompt: 'A time you improved a process', S: 'Setting up a new hire took us four full days.', T: 'I was asked to get it down to one.', A: 'I timed each step and removed the three that did nothing.', R: 'New hires were working by lunch on day one.', X: 'Four is my second favorite number.' },
  { prompt: 'A time you worked with someone difficult', S: 'A teammate rejected every idea in every meeting.', T: 'We had one month to agree on a plan.', A: 'I asked him to write the risks list, and then we planned around it.', R: 'His list caught a real problem, and we shipped on time.', X: 'I will not name him. It was Gary.' },
  { prompt: 'A time you learned something quickly', S: 'Our only spreadsheet person went on leave.', T: 'I had to produce the monthly report by Friday.', A: 'I took a course at night and rebuilt it one tab at a time.', R: 'It went out Thursday, with fewer errors than before.', X: 'I do not usually care for Fridays.' },
  { prompt: 'A time you went beyond the job', S: 'A delivery was going to miss a customer’s wedding.', T: 'My job ended at the warehouse door.', A: 'I called ahead, borrowed a van, and met them at the venue.', R: 'The cake stand arrived with nine minutes to spare.', X: 'I was not invited, which is fine.' },
  ...MORE_STORIES,
  ...EXTRA_STORIES,
]

const q = (prompt: string, options: string[], why: string, code?: string): QuizRound => ({ prompt, options, answer: 0, why, code })
/** The first option is the right one here; the engine shuffles them. */
export const QUIZ: Record<PathId, QuizRound[]> = {
  tech: [
    q('This should print 1 to 5. What does it print?', ['1 to 4', '1 to 5', '0 to 5', 'Nothing'], 'The loop stops before 5, because 5 < 5 is false.', 'for (let i = 1; i < 5; i++) {\n  print(i)\n}'),
    q('The site is slow only for users with many orders. Look first at...', ['The query that loads orders', 'The logo file size', 'The login page', 'The font'], 'The slowness grows with the orders, so follow the orders.'),
    q('What is the average of this data?', ['20', '15', '25', '60'], '10 + 20 + 30 is 60, and 60 / 3 is 20.', 'values = [10, 20, 30]'),
    q('A fix works on your laptop but fails on the server. What do you compare first?', ['Versions and settings', 'Keyboard layouts', 'Who wrote it', 'Screen sizes'], 'Same code, different result: the environment differs.'),
    q('What does this return for an empty list?', ['0', 'An error', 'null', '1'], 'The loop never runs, so total is still 0.', 'total = 0\nfor x in list:\n  total = total + x\nreturn total'),
    q('You must delete old customer records. What comes first?', ['Check that a backup restores', 'Delete half', 'Announce that it is done', 'Turn off logging'], 'A backup you have not tested is a wish.'),
    q('Two people edited the same file. Git reports a conflict. You should...', ['Read both changes and combine them', 'Keep yours', 'Delete the file', 'Rename the repo'], 'A conflict is a question about intent, so read both sides.'),
    q('Chart A starts its axis at 95. Chart B starts at 0. Same data. Chart A makes changes look...', ['Bigger', 'Smaller', 'The same', 'Negative'], 'A cut axis exaggerates small differences.'),
  ],
  business: [
    q('A $50 item is 20% off. Then another 10% off the new price. What is the final price?', ['$36', '$35', '$40', '$30'], '$50 becomes $40, and 10% off $40 is $36.'),
    q('It costs $6 to make, sells for $10, and fixed costs are $400. How many sales to break even?', ['100', '40', '67', '400'], 'Each sale earns $4, and 400 / 4 is 100.'),
    q('Sales are up 10%, but profit is down. The most likely cause?', ['Costs rose faster than sales', 'Too many customers', 'The logo', 'Profit is always late'], 'Profit is sales minus costs.'),
    q('A client says "it is too expensive". Best first reply?', ['"Compared to what?"', '"Fine, half off"', '"No it is not"', '"Goodbye"'], 'Find out what the price is being measured against.'),
    q('Two projects cost the same. A returns $500 for sure. B has a 50% chance of $1,200. Which has the higher expected value?', ['B, at $600', 'A, at $500', 'They are equal', 'B, at $1,200'], 'Half of $1,200 is $600. Whether the risk is worth it is another question.'),
    q('You have time for one. Which task first?', ['Small job that unblocks five people', 'Big job due next month', 'Renaming folders', 'Replying "thanks!"'], 'Unblocking others multiplies your hour.'),
    q('Invoices are sent on time, but the bank balance is falling. Check...', ['How late customers pay', 'The color of the invoice', 'The office lease in 2031', 'Your horoscope'], 'A sale is not cash until it is paid.'),
    q('100 leads, 20 calls, 5 sales. What share of calls became sales?', ['25%', '5%', '20%', '40%'], '5 out of 20 calls is 25%.'),
  ],
  creative: [
    q('Which headline is clearest for a bike repair shop?', ['"Your bike, fixed by tomorrow"', '"Redefining the wheel"', '"Mobility, reimagined"', '"We are open"'], 'It says what you get, and when.'),
    q('Pale gray text on white looks elegant. What is the main problem?', ['People cannot read it', 'Gray is unlucky', 'It uses too much ink', 'Nothing'], 'Low contrast shuts readers out.'),
    q('The video drags in the middle. Try first...', ['Cutting shots that repeat a point', 'Louder music', 'More transitions', 'A longer intro'], 'If a shot says nothing new, it is the drag.'),
    q('The client says "make it pop". Best reply?', ['"What should people notice first?"', '"It already pops"', '"Which pop?"', 'Add a starburst'], 'Turn a vague note into a decision about priority.'),
    q('Cut this to its point: "At this point in time we are currently open."', ['"We are open."', '"Currently, we are now open."', '"We are at a point of open."', '"Time is open."'], 'Every other word repeats "are".'),
    q('A poster has five things in the same size. What does it need?', ['One clear focus', 'A sixth thing', 'A border', 'Five fonts'], 'If everything is loud, nothing is heard.'),
    q('Viewers leave in the first 5 seconds. What do you change?', ['Open with the best moment', 'Add a longer logo', 'Lower the volume', 'Ask them to stay'], 'Earn the next five seconds first.'),
    q('Which line break reads best on a sign?', ['"Fresh bread / every morning"', '"Fresh / bread every morning"', '"Fresh bread every / morning"', '"Fre / sh bread every morning"'], 'Break where you would take a breath.'),
  ],
}

for (const path of Object.keys(MORE_QUIZ) as PathId[]) for (const [prompt, right, wrong, why, code] of MORE_QUIZ[path]) QUIZ[path].push(q(prompt, [right, ...wrong], why, code))
/** The harder half of the pool, kept apart so that difficulty can choose. */
export const HARD: Record<PathId, QuizRound[]> = { tech: [], business: [], creative: [] }
for (const path of Object.keys(HARD_QUIZ) as PathId[]) for (const [prompt, right, wrong, why, code] of HARD_QUIZ[path]) HARD[path].push(q(prompt, [right, ...wrong], why, code))

export const CHALLENGES = [
  { goal: 'apply', target: 5, days: 4, cash: 50, text: 'Get {n} applications out in {d} days. I have a bet with a man named Lance.' },
  { goal: 'study', target: 4, days: 5, cash: 45, text: 'Study {n} times in {d} days. My clients want "growth mindset" on paper.' },
  { goal: 'chat', target: 3, days: 6, cash: 60, text: 'Win over {n} people in {d} days. Any people. I get paid per handshake.' },
  { goal: 'gig', target: 4, days: 5, cash: 55, text: 'Work {n} gigs in {d} days. I need proof that humans still do things.' },
  { goal: 'interviewWin', target: 1, days: 7, cash: 80, text: 'Pass {n} interview in {d} days. I already told my boss you did.' },
  { goal: 'apply', target: 8, days: 5, cash: 75, text: 'Send {n} applications in {d} days. I need to make a graph go up.' },
  { goal: 'study', target: 6, days: 6, cash: 70, text: 'Study {n} times in {d} days. I told a client you were "basically finished".' },
  { goal: 'gig', target: 3, days: 3, cash: 45, text: 'Work {n} gigs in {d} days. My manager thinks gigs are a kind of fish. Help me explain.' },
  { goal: 'chat', target: 2, days: 4, cash: 45, text: 'Make {n} new contacts in {d} days. I am building a pyramid. A legal one.' },
] as const

export const APARTMENTS = [
  { name: 'Studio over a bowling alley', quirk: 'Strikes at midnight. Spares at one.', calm: -1, cost: 0.86 },
  { name: 'Basement with one brave window', quirk: 'You will know everyone by their shoes.', calm: 0, cost: 0.92 },
  { name: 'Studio with a bathtub in the kitchen', quirk: 'Soup and a soak. Same room.', calm: 1, cost: 1 },
  { name: 'Top floor, elevator "soon"', quirk: 'Six flights. Great light. Great calves.', calm: 2, cost: 1.06 },
  { name: 'Garden studio, suspiciously nice', quirk: 'The catch is a rooster.', calm: 3, cost: 1.18 },
  { name: 'Former dentist’s office', quirk: 'Still has the chair. You will use the chair.', calm: 1, cost: 0.96 },
]
