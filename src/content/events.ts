import type { GameEvent } from '../engine/types'
import { AI_EVENTS } from './ai'
import { MORE_EVENTS } from './events-more'
import { NIGHT_EVENTS } from './events-night'

export const EVENTS: GameEvent[] = [
  { id: 'fridge', act: 1, title: 'The last yogurt', text: 'You ate the last yogurt. It had a name on it. The name was not yours.', choices: [
    { label: 'Replace it, plus a nice one', result: 'Peace is restored. So is the yogurt.', effect: { cash: -9, patience: 6 } },
    { label: 'Blame the fern', result: 'The fern says nothing. Everyone noticed.', effect: { patience: -6, morale: 2 } } ] },
  { id: 'bus', act: 1, title: 'The bus did not come', text: 'The sign says 4 minutes. It has said 4 minutes for a while.', choices: [
    { label: 'Walk it', result: 'You arrive damp and oddly proud.', effect: { energy: -10, morale: 3 } },
    { label: 'Split a ride', result: 'Your co-rider talks about boats the entire way.', effect: { cash: -14 } } ] },
  { id: 'scam', act: 1, title: 'You have been pre-hired!', text: 'An email offers $4,000 a week to "receive parcels". They need a $30 activation fee.', choices: [
    { label: 'Delete it', result: 'You feel your instincts sharpen.', effect: { morale: 3, study: ['grit', 1] } },
    { label: 'Ask them some questions', chance: 0.5, result: 'Forty minutes later the scammer is asking you for career advice.', effect: { morale: 8, study: ['talk', 1] }, fail: { result: 'They were good. You are out thirty dollars and a little pride.', effect: { cash: -30, morale: -5 } } } ] },
  { id: 'library', act: 1, title: 'Free workshop', text: 'The library has a free class tonight. There is also free soup.', choices: [
    { label: 'Go for the class', result: 'You learn a real thing from a real person.', effect: { energy: -8, study: ['main', 1] } },
    { label: 'Go for the soup', result: 'Lentil. Perfect. You needed that.', effect: { energy: 8, morale: 4 } } ] },
  { id: 'parent', act: 1, title: 'A call from home', text: '"So, how is the job search?" There is a long, loving pause.', choices: [
    { label: 'Tell the truth', chance: 0.7, result: 'It goes better than you feared. A little money arrives "for groceries".', effect: { cash: 40, morale: 8 }, fail: { result: 'You get a list of your cousin’s accomplishments.', effect: { morale: -6 } } },
    { label: '"It is going great!"', result: 'You hang up and lie on the floor briefly.', effect: { morale: -3, energy: 3 } } ] },
  { id: 'neighbor', act: 1, title: 'Couch, fourth floor, no elevator', text: 'A neighbor is moving out tonight and looks at you with hope.', choices: [
    { label: 'Help for cash', result: 'The couch wins two rounds. You win the third.', effect: { cash: 55, energy: -22 } },
    { label: 'Hold the door', result: 'You are an excellent door holder.', effect: { morale: 2 } } ] },
  { id: 'ex', act: 1, title: 'Your old company is hiring', text: 'Your exact job, reposted, with a ping-pong table listed as salary.', choices: [
    { label: 'Close the tab', result: 'Growth looks like one closed tab.', effect: { morale: 5 } },
    { label: 'Read every word', result: 'They misspelled "valued". You take careful notes.', effect: { morale: -5, study: ['main', 1] } } ] },
  { id: 'laptop', act: 1, title: 'The laptop makes a sound', text: 'It is a new sound. It is not a good sound.', choices: [
    { label: 'Pay for the repair', result: 'They remove an entire almond.', effect: { cash: -35 } },
    { label: 'Fix it yourself', chance: 0.55, result: 'You remove an entire almond. You are a genius.', effect: { morale: 8 }, fail: { result: 'There are screws left over. It works if you hold it like a baby.', effect: { cash: -20, morale: -5 } } } ] },
  { id: 'dinner', act: 1, title: 'Your friend has people over', text: 'You are living in the living room. They are also in the living room.', choices: [
    { label: 'Host like you live here', result: 'You do live here. They love you.', effect: { energy: -8, patience: 8, study: ['talk', 1] } },
    { label: 'Go for a long walk', result: 'The streetlights come on one by one. It helps.', effect: { energy: 4, morale: 4 } } ] },
  { id: 'wallet', act: 1, title: 'A wallet on the sidewalk', text: 'There is $80 in it, and a library card.', choices: [
    { label: 'Return it', chance: 0.6, result: 'The owner cries, hugs you, and insists on a reward.', effect: { cash: 30, morale: 10 }, fail: { result: 'No reward. You still stand up straighter.', effect: { morale: 8 } } },
    { label: 'Keep the cash', result: 'You mail back the library card. You think about it a lot.', effect: { cash: 80, morale: -14 } } ] },
  { id: 'influencer', act: 1, title: 'Advice from a thought leader', text: '"Lost my job. Best thing that ever happened. Here are 11 lessons." He owns the company.', choices: [
    { label: 'Leave a kind comment', result: 'It gets 900 likes. Nobody hires you, but still.', effect: { morale: 5 } },
    { label: 'Wake up at 4 a.m. like he says', result: 'At 4 a.m. there is only the refrigerator, humming.', effect: { energy: -12, study: ['grit', 1] } } ] },
  { id: 'reunion', act: 1, title: 'You run into a classmate', text: '"What are you up to these days?" The cheese aisle has no exits.', choices: [
    { label: '"Looking for work, actually"', result: '"Oh! Same, last year." They send you three good tips.', effect: { morale: 7, study: ['talk', 1] } },
    { label: '"Consulting"', result: 'You buy an expensive cheese to support the story.', effect: { cash: -12, morale: 1 } } ] },

  { id: 'reorg', act: 2, title: 'We are reorganizing', text: 'The new chart is a circle. You are in it twice.', choices: [
    { label: 'Volunteer for the messy half', chance: 0.6, result: 'You tame it. People notice.', effect: { standing: 10, perf: 6, stress: 8 }, fail: { result: 'The messy half was all of it.', effect: { stress: 14 } } },
    { label: 'Wait for the next reorg', result: 'It arrives in nine days.', effect: { standing: -5, stress: -3 } } ] },
  { id: 'replyall', act: 2, title: 'Reply-all', text: 'Someone replied all. Now 400 people are replying all to say stop replying all.', choices: [
    { label: 'Say nothing', result: 'A masterclass.', effect: { stress: -4 } },
    { label: 'Send one perfect joke', chance: 0.5, result: 'It is quoted at the all-hands.', effect: { standing: 12 }, fail: { result: 'Legal would like a word.', effect: { standing: -10, stress: 5 } } } ] },
  { id: 'cake', act: 2, title: 'Mandatory fun', text: 'There is a cake. It says "Q3". Attendance is being tracked.', choices: [
    { label: 'Attend, sincerely', result: 'It is a good cake. You meet someone from Facilities who knows everything.', effect: { standing: 6, stress: -3 } },
    { label: 'Use the quiet to work', result: 'The whole floor is yours.', effect: { perf: 7, standing: -4 } } ] },
  { id: 'credit', act: 2, title: 'That was your idea', text: 'Derek is presenting your idea. Derek has added a rocket to the slide.', choices: [
    { label: 'Ask a question only the author could answer', chance: 0.65, result: 'Derek looks at the rocket for help.', effect: { standing: 11, perf: 4 }, fail: { result: 'Derek says "great question" and moves on.', effect: { stress: 7 } } },
    { label: 'Let it go', result: 'You let about half of it go.', effect: { stress: 4, standing: 2 } } ] },
  { id: 'weekend', act: 2, title: '"Quick favor" (Saturday)', text: 'Your boss needs one small thing. The thing has nine tabs.', choices: [
    { label: 'Do it', result: 'Thanks arrives Monday, as a thumbs-up.', effect: { standing: 8, perf: 5, stress: 12 } },
    { label: '"I can start on it Monday"', result: 'Nothing bad happens. Nothing at all.', effect: { standing: -3, stress: -6 } } ] },
  { id: 'consultant', act: 2, title: 'Consultants are here', text: 'They ask what you do. They write for a long time.', choices: [
    { label: 'Show them your numbers', result: 'They put you in the green column.', effect: { standing: 7, stress: 3 } },
    { label: 'Offer them snacks', chance: 0.5, result: 'You are now "culturally load-bearing".', effect: { standing: 12 }, fail: { result: 'The report recommends fewer snacks.', effect: { standing: -6 } } } ] },
  { id: 'old', act: 2, title: 'Someone needs a couch', text: 'A former coworker was laid off. Your couch is right there.', choices: [
    { label: 'Hand them the spare key', result: 'You hide it in a fern. You know how this goes.', effect: { stress: -10, cash: -60, standing: 3 } },
    { label: 'Send money and leads', result: 'They land somewhere by Friday.', effect: { cash: -120, stress: -5 } } ] },
  { id: 'desk', act: 2, title: 'Hot desking', text: 'Your desk is now everyone’s desk. Someone has adjusted the chair.', choices: [
    { label: 'Adapt', result: 'You sit beside Accounting and learn where the money goes.', effect: { stress: 4, study: ['talk', 1] } },
    { label: 'Arrive at 6 a.m. to claim it', result: 'The chair is yours. So is the fatigue.', effect: { stress: 7, perf: 5 } } ] },
  { id: 'award', act: 2, title: 'Employee of the Month', text: 'It is you, or the coffee machine. The vote is close.', choices: [
    { label: 'Campaign', chance: 0.55, result: 'A parking space and a laminated photo.', effect: { standing: 10 }, fail: { result: 'The coffee machine gives a better speech.', effect: { standing: -2, stress: 4 } } },
    { label: 'Vote for the machine', result: 'It earned this.', effect: { stress: -6 } } ] },
  ...MORE_EVENTS,
  ...NIGHT_EVENTS,
  ...AI_EVENTS,
]
export const EVENT = Object.fromEntries(EVENTS.map((e) => [e.id, e])) as Record<string, GameEvent>
