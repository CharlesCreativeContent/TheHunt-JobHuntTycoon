import type { Choice, Effect, GameEvent } from '../engine/types'

/** Writing for New Game+: the AI job market. */

/** Every fake listing uses one of these, and no real one does. Reading is how you tell. */
export const GHOST_BLURBS = [
  'Posted one second ago. Also posted 400 days ago.',
  'Always hiring. Nobody who works here remembers anyone starting.',
  'Role: [INSERT ROLE]. Must be passionate about [INSERT ROLE].',
  'We are collecting resumes for future opportunities in the future.',
  'As a language model, I am excited to offer you this position.',
  'Location: remote, on site, and discontinued.',
  '11,000 applicants. 0 interviews. Apply now!',
  'This posting helps investors feel that we are growing.',
]
/** How each interview bot gives away what it was trained to like. Keys match MOODS. */
export const BOT_TELLS: Record<string, string[]> = {
  rushed: ['Trained on telegrams', 'Trained on road signs', 'Trained on text messages from dads'],
  chatty: ['Trained on bedtime stories', 'Trained on wedding speeches', 'Trained on 9,000 memoirs'],
  skeptical: ['Trained on court records', 'Trained on tax audits', 'Trained on lab reports'],
  visionary: ['Trained on keynote speeches', 'Trained on startup slogans', 'Trained on horoscopes'],
}
export const BOT_INTERVIEWERS = ['Hirebert, interview companion', 'Talentron, version 9', 'Paige, a friendly webpage', 'InterviewBuddy, free trial']
export const BOT_RIVALS = ['Brightly', 'Colleague 2', 'Synergo', 'Deskmate Pro', 'Steve (Beta)']

const c = (label: string, result: string, effect: Effect): Choice => ({ label, result, effect })
const risk = (label: string, chance: number, result: string, effect: Effect, bad: string, badEffect: Effect): Choice => ({ label, chance, result, effect, fail: { result: bad, effect: badEffect } })
const ev = (act: 1 | 2, id: string, title: string, text: string, ...choices: Choice[]): GameEvent => ({ id, act, title, text, choices, ai: true })

export const AI_EVENTS: GameEvent[] = [
  ev(1, 'ai-twin', 'Somebody with your name', 'An AI has made a profile of you. It has your face, your jobs, and a pilot license.', c('Report it', 'Form, form, selfie, form. The other you is gone. You kept the nicer photo.', { energy: -8, morale: 6 }), risk('See how it is doing', 0.45, 'It was offered paid training. You show up instead.', { cash: 60, study: ['main', 1] }, 'It has 900 contacts and a promotion. You need a walk.', { morale: -9 })),
  ev(1, 'ai-label', 'Teach the machine', 'A website pays people to tell an AI which pictures contain a bus.', c('Label all evening', 'Bus. Bus. Not a bus. A very bus-like dog.', { cash: 42, energy: -12, morale: -3 }), c('Close the tab', 'Let it find its own buses.', { morale: 5 })),
  ev(1, 'ai-coach', 'Free career coach', 'It is an AI. It says every answer you give is "a fantastic point".', c('Ask it to be harsh', 'It takes you very seriously. You rewrite three answers.', { morale: -5, study: ['talk', 2] }), c('Enjoy the praise', 'You are, apparently, a fantastic point.', { morale: 9 })),
  ev(1, 'ai-fridge', 'The fridge has opinions', 'Your friend bought a smart fridge. It has noticed who eats the cheese.', c('Confess first', 'Your friend laughs. The fridge logs it.', { patience: 7, cash: -6 }), risk('Unplug it', 0.5, 'Silence. Beautiful, slightly warm silence.', { morale: 8 }, 'The milk did not make it. Neither did your alibi.', { patience: -9 })),
  ev(1, 'ai-human', 'Prove you are human', 'The application has nine puzzles. The last one asks you to describe rain.', c('Describe rain', '"Like the sky is thinking out loud." You are let in, and you write that down.', { energy: -7, study: ['talk', 1], morale: 5 }), c('Call the office instead', 'A person answers. You are both startled. She gives you a tip about the interview.', { energy: -4, study: ['main', 1] })),
  ev(1, 'ai-shop', 'The repair shop', 'The shop downstairs has a sign: NO ROBOTS. They need hands today.', c('Lend a hand', 'You fix a toaster. It thanks nobody. The owner thanks you in cash.', { cash: 48, energy: -14, study: ['grit', 1] }), c('Just visit', 'Somebody lets you hold a very old radio. You feel better.', { morale: 8 })),
  ev(2, 'ai-notes', 'The meeting wrote itself down', 'The AI summary says you agreed to lead three things. You were on mute.', c('Correct the record', 'You send the real notes. People start asking for your version.', { standing: 7, stress: 4 }), c('Lead one of them', 'You pick the good one and let the other two drift out to sea.', { perf: 8, stress: 6 })),
  ev(2, 'ai-boss', 'Your boss is trying something', 'All feedback now comes from an AI. Yours says: "Great job, [NAME]."', c('Ask for a real talk', 'Ten minutes, two chairs. It is the best review you have ever had.', { standing: 8, stress: -3 }), c('Reply as [NAME]', 'Nobody notices for a week. It is a restful week.', { stress: -8, standing: -3 })),
  ev(2, 'ai-outage', 'The AI is down', 'Forty people look up from their screens. Someone asks how email works.', c('Run it by hand', 'You find a whiteboard and a pen that works. It is your finest hour.', { perf: 12, stress: 8, teamMorale: 5 }), c('Call it a long lunch', 'The whole floor eats outside. Two people meet for the first time in four years.', { stress: -9, teamMorale: 8 })),
  ev(2, 'ai-replace', 'A suggestion from finance', 'A chart shows your job as a small gray box labeled "phase two".', risk('Show what the box does', 0.6, 'You walk them through one hard week. The box turns green.', { standing: 12 }, 'They liked the walk-through. They recorded it, for training.', { standing: -6, stress: 8 }), c('Learn to run the thing', 'You now know where it goes wrong, which is a lot of places.', { study: ['main', 2], stress: 5 })),
  ev(2, 'ai-art', 'The new company poster', 'It was made by AI. Everybody on it has a different number of fingers.', c('Hire a real artist', 'It costs you some goodwill, and now people photograph the poster.', { standing: -3, perf: 7, teamMorale: 6 }), c('Count the fingers aloud', 'Forty-seven. Stress leaves the building.', { stress: -7 })),
  ev(2, 'ai-ghost', 'Ten thousand resumes', 'Your opening got 10,000 applications by lunch. The bot wants to reject them all.', c('Read some yourself', 'Number 6,112 once ran a bakery. She is wonderful.', { stress: 7, teamMorale: 9, standing: 4 }), c('Trust the bot', 'It hires a resume with no person attached.', { perf: 5, standing: -5 })),
]
