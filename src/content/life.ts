import type { Mods, Multis } from '../engine/types'
import type { Needs } from './mastery'

/** Everything outside the hunt that makes the hunt go better: the store, hobbies, an audience, a partner, and a second couch. */

/** What each multiplier multiplies. Charm works on companies first, and on bosses later. */
export const MULTIPLIERS: Record<keyof Multis, { name: string; icon: string; text: [string, string]; act?: 2 }> = {
  pay: { name: 'Pay', icon: 'bolt', text: ['Gigs and wages', 'Your weekly pay'] },
  study: { name: 'Study', icon: 'book', text: ['Progress from studying', 'Progress from studying'] },
  charm: { name: 'Charm', icon: 'chat', text: ['Chance of a reply, odds online, and a chance to save a wrong answer', 'Standing from coffee with a boss, odds online, and a chance to save a wrong answer'] },
  rest: { name: 'Rest', icon: 'moon', text: ['Energy from sleep and rest', 'Stress you lose on evenings off'] },
  work: { name: 'Work', icon: 'case', text: ['Project progress, once you have moved out', 'Project progress'], act: 2 },
}

/** Sold for cash, once each a run. Ones with `act` only work, and are only sold, in that part. */
export interface Gear { id: string; name: string; icon: string; text: string; joke: string; cost: number; act?: 1 | 2; multi?: Multis; mods?: Mods; needs?: Needs }
export const GEAR: Gear[] = [
  { id: 'cards', name: 'Very heavy business cards', icon: 'doc', text: 'Charm +15%', joke: 'They land on the table like a small door.', cost: 270, multi: { charm: 0.15 } },
  { id: 'boots', name: 'Boots with opinions', icon: 'bolt', text: 'Pay +12%', joke: 'People assume you know where the forklift is.', cost: 380, multi: { pay: 0.12 } },
  { id: 'headphones', name: 'Silence, in headphone form', icon: 'sound', text: 'Study +25%', joke: 'You can no longer hear the fridge. You miss it.', cost: 420, multi: { study: 0.25 } },
  { id: 'topper', name: 'A mattress topper', icon: 'moon', text: 'Rest +20%', joke: 'The couch is now mostly cloud.', cost: 480, multi: { rest: 0.2 } },
  { id: 'dishwasher', name: 'A dishwasher, for the house', icon: 'broom', text: 'Patience drops 1 point a day slower', joke: 'The best apology is an appliance.', cost: 610, act: 1, mods: { patienceDrain: -1 } },
  { id: 'suit', name: 'A suit that fits', icon: 'case', text: '+8 on every interview', joke: 'You sit down and nothing makes a noise.', cost: 770, mods: { interview: 8 } },
  { id: 'ebike', name: 'An electric bike', icon: 'bike', text: 'Gigs pay $6 more and cost 4 less energy', joke: 'It has a horn. The horn is enormous.', cost: 900, act: 1, mods: { gigPay: 6, gigEnergy: -4 } },
  { id: 'lamp', name: 'A lamp that believes in you', icon: 'sun', text: 'One more slot every night', joke: 'Warm light, 2,700 kelvin, endless faith.', cost: 1360, mods: { nightSlots: 1 } },
  { id: 'espresso', name: 'The espresso machine', icon: 'coffee', text: 'One more slot every day', joke: 'It takes up half the kitchen. Nobody has complained.', cost: 1760, mods: { daySlots: 1 } },
  { id: 'horseshoe', name: 'A lucky horseshoe', icon: 'star', text: 'Every multiplier +8%', joke: 'The horse was doing very well, last you heard.', cost: 2080, multi: { pay: 0.08, study: 0.08, charm: 0.08, rest: 0.08, work: 0.08 } },
  { id: 'chair', name: 'A chair with nine levers', icon: 'up', text: 'Work +20%, and work causes 1 less stress', joke: 'You have found four of the levers.', cost: 2240, act: 2, multi: { work: 0.2 }, mods: { stressWork: -1 } },
  { id: 'watch', name: 'A watch people notice', icon: 'bolt', text: 'Charm +25%, and standing fades 1 point slower', joke: 'It is wrong, but it is wrong with confidence.', cost: 3520, act: 2, multi: { charm: 0.25 }, mods: { standingDecay: -1 } },
  { id: 'cabin', name: 'One seventh of a cabin', icon: 'home', text: 'Rest +30%, and you recover 4 more stress a week', joke: 'You get February, and one good weekend.', cost: 5760, act: 2, multi: { rest: 0.3 }, mods: { weekRest: 4 } },
  { id: 'coach', name: 'An executive coach', icon: 'people', text: '+6 on promotion interviews, and Study +30%', joke: '"And how does the title feel in your body?"', cost: 8320, act: 2, multi: { study: 0.3 }, mods: { promo: 6 } },
  // Each skill at level 3 puts one of these on the shelf.
  { id: 'notebook', name: 'A notebook of birthdays', icon: 'book', text: '+1 social energy, and new contacts start warm', joke: 'You know too much about Gary.', cost: 450, mods: { social: 1, warmContacts: 1 }, needs: ['talk', 3] },
  { id: 'kettle', name: 'A kettle that takes its time', icon: 'coffee', text: 'Rest +15%, and rejections hurt less', joke: 'It whistles a little song. It is never in a hurry.', cost: 430, multi: { rest: 0.15 }, mods: { rejectionMorale: -2 }, needs: ['grit', 3] },
  { id: 'keyboard', name: 'A very loud keyboard', icon: 'gear', text: 'Study +20% and Pay +8%', joke: 'The neighbors know when you are being productive.', cost: 520, multi: { study: 0.2, pay: 0.08 }, needs: ['code', 3] },
  { id: 'screens', name: 'A second screen, then a third', icon: 'up', text: '+6% chance of a reply, and Work +15%', joke: 'One of them only shows a fish.', cost: 560, multi: { work: 0.15 }, mods: { reply: 0.06 }, needs: ['data', 3] },
  { id: 'battery', name: 'A battery the size of a suitcase', icon: 'bolt', text: 'Rest +15%, and sleep restores 8 more energy', joke: 'The whole street came over during the outage.', cost: 540, multi: { rest: 0.15 }, mods: { sleep: 8 }, needs: ['systems', 3] },
  { id: 'hotline', name: 'A phone that is only for clients', icon: 'phone', text: 'Charm +15%, and coffee with a boss gives 2 more standing', joke: 'It has one ringtone: a cash register.', cost: 560, multi: { charm: 0.15 }, mods: { politics: 2 }, needs: ['sales', 3] },
  { id: 'calculator', name: 'A calculator with a leather cover', icon: 'key', text: 'Pay +15%', joke: 'You take the cover off slowly. People go quiet.', cost: 540, multi: { pay: 0.15 }, needs: ['finance', 3] },
  { id: 'whiteboard', name: 'A whiteboard for the bedroom', icon: 'doc', text: 'Study +20%, and +3 on every interview', joke: 'It says DO NOT ERASE. Nobody knows what it means.', cost: 540, multi: { study: 0.2 }, mods: { interview: 3 }, needs: ['strategy', 3] },
  { id: 'glasses', name: 'Glasses with nothing in them', icon: 'search', text: 'Charm +15%, and +3 on every interview', joke: 'You see exactly as well as before. You are seen better.', cost: 560, multi: { charm: 0.15 }, mods: { interview: 3 }, needs: ['design', 3] },
  { id: 'typewriter', name: 'A typewriter, for the sound', icon: 'doc', text: 'Study +12%, and +6% chance of a reply', joke: 'It has no delete key. Neither do you, now.', cost: 540, multi: { study: 0.12 }, mods: { reply: 0.06 }, needs: ['writing', 3] },
  { id: 'camera', name: 'A camera with a name', icon: 'sun', text: 'Pay +10% and Charm +8%', joke: 'Her name is Brenda. Brenda loves golden hour.', cost: 560, multi: { pay: 0.1, charm: 0.08 }, needs: ['video', 3] },
]
export const GEAR_BY_ID = Object.fromEntries(GEAR.map((g) => [g.id, g])) as Record<string, Gear>

/** Sessions needed for each hobby level. Every level adds `multi`, and levels 3 and 5 add something special. */
export const HOBBY_LEVELS = [1, 3, 6, 10, 15]
/** How many hobbies fit in one life. */
export const HOBBY_ROOM = 3
export interface Hobby { id: string; name: string; icon: string; per: string; multi: Multis; three: { name: string; text: string; mods: Mods }; five: { name: string; text: string; mods: Mods }; done: string[]; needs?: Needs }
export const HOBBIES: Hobby[] = [
  { id: 'running', name: 'Running', icon: 'bolt', per: 'Rest +5%', multi: { rest: 0.05 }, three: { name: 'Legs of a deer', text: '+12 maximum energy, and work causes 1 less stress', mods: { energyMax: 12, stressWork: -1 } }, five: { name: 'Up before the city', text: 'One more slot every day', mods: { daySlots: 1 } }, done: ['You ran past a bus. It was parked, but still.', 'A dog ran with you for two blocks and then had a meeting.', 'Your knees filed a complaint and then withdrew it.'] },
  { id: 'cooking', name: 'Cooking', icon: 'sandwich', per: 'Rest +4%', multi: { rest: 0.04 }, three: { name: 'Dinner for the house', text: 'Food costs $6 less, and patience drops slower', mods: { food: -6, patienceDrain: -0.5 } }, five: { name: 'The Sunday table', text: 'Morale +4 every morning, 3 less stress every week, and a happier team', mods: { dayMorale: 4, weekRest: 3, teamCare: 3 } }, done: ['The onions won the first round. You won the second.', 'The recipe said "a pinch". You have a strong pinch.', 'The smoke alarm called it "ambitious".'] },
  { id: 'chess', name: 'Chess', icon: 'up', per: 'Study +5%', multi: { study: 0.05 }, three: { name: 'Three moves ahead', text: '+4 on every interview, and rivals move slower', mods: { interview: 4, rivalPace: -2 } }, five: { name: 'Endgame', text: '+5 on every interview, and +3 more for promotions', mods: { interview: 5, promo: 3 } }, done: ['You lost to a nine-year-old who was eating a sandwich.', 'You sacrificed a knight on purpose, you say now.', 'A man in the park nodded at your bishop.'] },
  { id: 'guitar', name: 'Guitar', icon: 'sound', per: 'Charm +5%', multi: { charm: 0.05 }, three: { name: 'Three good chords', text: 'New contacts start warm, and coffee with a boss gives 2 more standing', mods: { warmContacts: 1, politics: 2 } }, five: { name: 'They ask for an encore', text: '+1 social energy, and morale +4 every morning', mods: { social: 1, dayMorale: 4, weekRest: 2 } }, done: ['You can now play most of one song.', 'The neighbor knocked. To request something.', 'F is not a chord. F is a hand injury.'] },
  { id: 'improv', name: 'Improv', icon: 'chat', per: 'Charm +5%', multi: { charm: 0.05 }, three: { name: 'Yes, and', text: '+4 on every interview, and rejections hurt less', mods: { interview: 4, rejectionMorale: -3 } }, five: { name: 'Nothing throws you now', text: '+6 on every interview, and stretched claims are half as likely to be caught', mods: { interview: 6, lieSafe: 0.5 } }, done: ['You were a lighthouse. People believed you.', 'The scene was a job interview. You got the job.', 'Nobody laughed, and then everybody did.'] },
  { id: 'woodwork', name: 'Woodworking', icon: 'box', per: 'Pay +4%', multi: { pay: 0.04 }, three: { name: 'Handy', text: 'Gigs pay $6 more, and standing fades slower', mods: { gigPay: 6, standingDecay: -1 } }, five: { name: 'You could build the place', text: 'Deposits are 6% cheaper, and projects go 10% faster', mods: { depositOff: 0.06, workOutput: 0.1 } }, done: ['It was going to be a table. It is a very good stool.', 'You measured twice, cut once, and swore four times.', 'You own a favorite clamp now.'] },
  { id: 'robots', name: 'Tiny robots', icon: 'gear', per: 'Work +6% and Pay +2%', multi: { work: 0.06, pay: 0.02 }, three: { name: 'It carries one thing', text: 'Gigs cost 4 less energy, and work causes 1 less stress', mods: { gigEnergy: -4, stressWork: -1 } }, five: { name: 'It does the boring part', text: '+1 routine slot', mods: { routineSlots: 1 } }, done: ['It walked. Then it found the stairs.', 'It brought you a sock. It was not your sock.', 'You taught it to wave. Now it will not stop.'] },
  { id: 'birds', name: 'Birdwatching', icon: 'search', per: 'Rest and Charm +3%', multi: { rest: 0.03, charm: 0.03 }, three: { name: 'Very, very still', text: 'Morale +3 every morning, and 2 less stress every week', mods: { dayMorale: 3, weekRest: 2 } }, five: { name: 'The owl hours', text: 'One more slot every night', mods: { nightSlots: 1 } }, done: ['It was a leaf. You logged the leaf.', 'An owl looked at you like a hiring manager.', 'You whispered "nuthatch" and felt complete.'] },
  // Hobbies you need some skill to start.
  { id: 'cold', name: 'Cold water swimming', icon: 'moon', needs: ['grit', 6], per: 'Rest +7%', multi: { rest: 0.07 }, three: { name: 'You stopped screaming', text: '+15 maximum energy, and work causes 2 less stress', mods: { energyMax: 15, stressWork: -2 } }, five: { name: 'The lake knows your name', text: 'One more slot every day', mods: { daySlots: 1 } }, done: ['You went in. You came out a different temperature.', 'A duck looked at you with respect.'] },
  { id: 'closet', name: 'A server in the closet', icon: 'gear', needs: ['systems', 5], per: 'Work +6% and Rest +3%', multi: { work: 0.06, rest: 0.03 }, three: { name: 'It reminds you of things', text: 'Gigs cost 5 less energy, and projects go 8% faster', mods: { gigEnergy: -5, workOutput: 0.08 } }, five: { name: 'The closet is warm now', text: 'One more slot every night', mods: { nightSlots: 1 } }, done: ['It has been running for nine days. You told everyone.', 'You fixed the thing you broke while fixing it.'] },
  { id: 'poker', name: 'Poker with the neighbors', icon: 'ticket', needs: ['strategy', 5], per: 'Pay and Charm +3%', multi: { pay: 0.03, charm: 0.03 }, three: { name: 'No tells', text: '+5 on every interview, and rivals move slower', mods: { interview: 5, rivalPace: -2 } }, five: { name: 'You fold early, and live well', text: '+1 routine slot', mods: { routineSlots: 1 } }, done: ['You won a lamp, a favor, and somebody\'s parking spot.', 'You bluffed with nothing. Mrs. Odell knew.'] },
  { id: 'films', name: 'Very short films', icon: 'sun', needs: ['video', 5], per: 'Charm +5% and Pay +2%', multi: { charm: 0.05, pay: 0.02 }, three: { name: 'A festival said "thank you"', text: '+5 on every interview, and rejections hurt less', mods: { interview: 5, rejectionMorale: -2 } }, five: { name: 'Director\'s cut', text: 'One more slot every night', mods: { nightSlots: 1 } }, done: ['Forty seconds long. Two people wept.', 'You filmed a door for an hour. It was a good door.'] },
]
export const HOBBY = Object.fromEntries(HOBBIES.map((h) => [h.id, h])) as Record<string, Hobby>

/** The app where everyone is thrilled to announce something. */
export const NETWORK = 'Thrilled'
/** `perk` names what a tier does besides its multipliers. */
export const FAME: { at: number; name: string; multi: Multis; text: string; mods?: Mods }[] = [
  { at: 0, name: 'Your aunt follows you', multi: {}, text: 'No multipliers yet' },
  { at: 100, name: 'People have heard of you', multi: { charm: 0.08 }, text: 'Charm +8%' },
  { at: 400, name: 'A voice in the space', multi: { charm: 0.15, pay: 0.03 }, text: 'Charm +15%, Pay +3%' },
  { at: 1500, name: 'Thought leader', multi: { charm: 0.25, pay: 0.06, study: 0.1 }, text: 'Charm +25%, Pay +6%, Study +10%, and companies write to you', mods: { inbound: 1 } },
  { at: 5000, name: 'Keynote material', multi: { charm: 0.35, pay: 0.1, study: 0.1, work: 0.1 }, text: 'Charm +35%, Pay +10%, Study and Work +10%, companies write to you, and a sponsor pays $25 a day', mods: { inbound: 1, sponsor: 25 } },
  { at: 25000, name: 'Has a podcast about podcasts', multi: { charm: 0.5, pay: 0.18, study: 0.2, work: 0.2 }, text: 'Charm +50%, Pay +18%, Study and Work +20%, companies write to you, and a sponsor pays $60 a day', mods: { inbound: 1, sponsor: 60 } },
]
/** Followers from a post are `base` plus a `share` of the ones you have. */
export type PostStyle = 'advice' | 'story' | 'hot' | 'demo' | 'deal' | 'reveal'
export const POSTS: Record<PostStyle, { name: string; needs?: Needs; /** `{p}` is the chance right now. */ text: string; chance: number; /** As good as the odds get. */ best: number; win: [base: number, share: number]; lose: [base: number, share: number]; good: string[]; bad: string[] }> = {
  advice: { name: 'Share five tips', text: 'Safe. Always a few new followers', chance: 1, best: 1, win: [16, 0.07], lose: [0, 0], good: ['"5 Things Moving Boxes Taught Me About Leadership." Number four was also boxes.', 'Somebody commented "This." Somebody else commented "So much this."', 'Your tips have been saved by people who will never read them.'], bad: [] },
  story: { name: 'Tell a humble story', text: '{p} chance it travels', chance: 0.6, best: 0.95, win: [34, 0.13], lose: [5, 0.01], good: ['"I gave my umbrella to a stranger. He was the CEO of Umbrella." It is everywhere.', 'Three strangers cried in the replies. One was a brand.', 'Your story about the vending machine has been translated into Dutch.'], bad: ['The story had no CEO in it. Nobody knew what to do.', 'Your aunt liked it. She always does.'] },
  hot: { name: 'Post a hot take', text: '{p} chance it explodes. If not, people leave', chance: 0.45, best: 0.7, win: [60, 0.35], lose: [0, -0.12], good: ['"Meetings are just group naps." Half the internet agrees loudly.', 'You are being argued about in two languages. This is good, apparently.', 'A man with a microphone has made a twenty-minute video about your post.'], bad: ['You are the main character today. You do not want to be.', 'You have explained what you meant eleven times. It is worse now.'] },
  // One for each career, from its first skill.
  demo: { name: 'Show something you built', needs: ['code', 5], text: '{p} chance people share it', chance: 0.75, best: 0.95, win: [70, 0.13], lose: [10, 0.02], good: ['It is a button that says "no" in nine languages. It has fans.', 'Your tiny app told 4,000 people when to water a plant.'], bad: ['The demo crashed during the demo. Classic demo.'] },
  deal: { name: 'Tell how you closed the deal', needs: ['sales', 5], text: '{p} chance people share it', chance: 0.75, best: 0.95, win: [70, 0.13], lose: [10, 0.02], good: ['"He said no four times. I brought soup." Everyone is quoting the soup.', 'A sales team printed your post and laminated it.'], bad: ['Someone replied "I was the customer. I remember it differently."'] },
  reveal: { name: 'Post a before and after', needs: ['design', 5], text: '{p} chance people share it', chance: 0.75, best: 0.95, win: [70, 0.13], lose: [10, 0.02], good: ['You redesigned a parking ticket. People want to be fined now.', 'The "after" has its own fan account.'], bad: ['Most people preferred the "before". Politely.'] },
}

/** Dates needed for each stage. Every stage adds `multi` again. */
export const BOND = [{ at: 1, name: 'Dating' }, { at: 8, name: 'Together' }, { at: 20, name: 'In it for good' }]
export interface PartnerKind { id: string; job: string; line: string; per: string; multi: Multis; power: { name: string; text: string; mods: Mods }; hello: string; needs?: Needs }
export const PARTNERS: PartnerKind[] = [
  { id: 'nurse', job: 'Works nights at the hospital', line: 'Can fall asleep standing up. Will teach you.', per: 'Rest +8%', multi: { rest: 0.08 }, power: { name: 'Doctor\'s orders', text: 'Sleep restores 10 more energy, and you recover 4 more stress every week', mods: { sleep: 10, weekRest: 4 } }, hello: 'has been awake for twenty hours and is still the funniest person in the room' },
  { id: 'accountant', job: 'Accountant, off the clock', line: 'Finds receipts romantic.', per: 'Pay +6%', multi: { pay: 0.06 }, power: { name: 'Found money', text: 'Deposits are 6% cheaper, and food costs $5 less', mods: { depositOff: 0.06, food: -5 } }, hello: 'split the bill to the cent, then paid for the taxi' },
  { id: 'teacher', job: 'Teaches seventh-grade science', line: 'Afraid of nothing since 2014.', per: 'Study +8%', multi: { study: 0.08 }, power: { name: 'There are no wrong answers', text: 'Deep study pays in full, even when you get the question wrong', mods: { deepSafe: 1 } }, hello: 'made a volcano out of the dessert' },
  { id: 'scout', job: 'Recruiter for the other side', line: 'Reads your resume for fun.', per: 'Charm +8%', multi: { charm: 0.08 }, power: { name: 'I may have mentioned you', text: 'Companies write to you: referrals now, bigger jobs later', mods: { inbound: 1 } }, hello: 'asked where you see yourself in five minutes' },
  { id: 'actor', job: 'Actor, currently a tree', line: 'Cries on cue. Warns you first.', per: 'Charm +5% and Rest +3%', multi: { charm: 0.05, rest: 0.03 }, power: { name: 'Take two', text: 'Once a run, an interview you miss by 12 points or less becomes a yes', mods: { secondTake: 1 } }, hello: 'did the waiter\'s voice, and the waiter loved it' },
  { id: 'inventor', job: 'Invents things in a shed', line: 'Nine patents. One eyebrow.', per: 'Pay +3% and Work +8%', multi: { pay: 0.03, work: 0.08 }, power: { name: 'There is a machine for that', text: '+1 routine slot', mods: { routineSlots: 1 } }, hello: 'fixed the wobbly table without asking, or stopping talking' },
  // People who only notice you once you are good at something.
  { id: 'radio', job: 'Hosts a radio show before dawn', line: 'Knows everyone who cannot sleep.', needs: ['talk', 6], per: 'Charm +10%', multi: { charm: 0.1 }, power: { name: 'On the air', text: 'Companies write to you, and +1 social energy', mods: { inbound: 1, social: 1 } }, hello: 'introduced you to the waiter as tonight\'s guest' },
  { id: 'stats', job: 'Does the numbers for a football team', line: 'Calculated this date. Liked the odds.', needs: ['data', 5], per: 'Study and Charm +5%', multi: { study: 0.05, charm: 0.05 }, power: { name: 'The odds are good', text: '+8% chance of a reply, and +6 on every interview', mods: { reply: 0.08, interview: 6 } }, hello: 'brought a chart. The chart went up' },
  { id: 'clocks', job: 'Fixes old clocks, sells them for a lot', line: 'Always on time. Painfully on time.', needs: ['finance', 5], per: 'Pay +9%', multi: { pay: 0.09 }, power: { name: 'Knows a buyer', text: 'Gigs pay $10 more, and deposits are 8% cheaper', mods: { gigPay: 10, depositOff: 0.08 } }, hello: 'arrived at the exact second and apologized for nothing' },
  { id: 'novelist', job: 'Novelist, on chapter one since 2016', line: 'You may be in it. You are tall in it.', needs: ['writing', 5], per: 'Study and Charm +5%', multi: { study: 0.05, charm: 0.05 }, power: { name: 'Your first reader', text: '+8% chance of a reply, and +6 on every interview', mods: { reply: 0.08, interview: 6 } }, hello: 'described the soup for eleven minutes' },
]
export const PARTNER = Object.fromEntries(PARTNERS.map((p) => [p.id, p])) as Record<string, PartnerKind>
/** What the last stage gives with anyone. */
export const DEVOTED: { name: string; text: string; mods: Mods } = { name: 'Two people, one to-do list', text: 'One more slot every night', mods: { nightSlots: 1 } }
/** Ways to spend an evening together. `cost` is on the couch, and later. */
export const DATES = [
  { name: 'A night in', text: 'Bond +1', bond: 1, cost: [0, 0], energy: 3, morale: 7, done: ['You watched half a movie and all of each other\'s reactions.', 'You made toast. It was good toast.'] },
  { name: 'Dinner out', text: 'Bond +2', bond: 2, cost: [35, 160], energy: 6, morale: 10, done: ['You shared the dessert. Almost fairly.', 'The candle went out twice. Nobody minded.'] },
  { name: 'Something to remember', text: 'Bond +3', bond: 3, cost: [95, 420], energy: 8, morale: 15, done: ['There was a boat. You will be talking about the boat.', 'You got lost on the way and it was the best part.'] },
]

/** What a contact who takes you in is good for, by the kind of thing they like. */
export const HOSTS: Record<string, { home: string; perk: string; mods: Mods; rug: string; couch: string }> = {
  kitchen: { home: 'an apartment that is mostly kitchen', perk: 'Feeds everyone: food costs $9 less a day', mods: { food: -9 }, rug: '#d98a4a', couch: '#8a5a3c' },
  body: { home: 'a flat with a rowing machine where the table should be', perk: 'Lights out at ten: sleep restores 8 more energy', mods: { sleep: 8 }, rug: '#4f9d8f', couch: '#3d5a80' },
  head: { home: 'a room made of bookshelves', perk: 'Quizzes you over dinner: +25% study progress', mods: { study: 0.25 }, rug: '#6a5fa0', couch: '#5b4a7a' },
  living: { home: 'a home with more plants than chairs', perk: 'Used to lodgers: patience drops slower', mods: { patienceDrain: -0.8 }, rug: '#6fa85c', couch: '#4c7a52' },
  making: { home: 'a workshop with a bed in it', perk: 'Always needs a hand: gigs pay $9 more', mods: { gigPay: 9 }, rug: '#c98a2b', couch: '#7c4f35' },
  outdoors: { home: 'a cabin that got lost and ended up downtown', perk: 'Opens every window: +12 maximum energy', mods: { energyMax: 12 }, rug: '#5b8f6a', couch: '#46685a' },
  play: { home: 'a flat with one couch and four controllers', perk: 'Good company: morale +4 every morning', mods: { dayMorale: 4 }, rug: '#c95f8a', couch: '#4a6fa5' },
  stage: { home: 'an attic above a small theater', perk: 'Runs your lines with you: +6 on every interview', mods: { interview: 6 }, rug: '#b8483e', couch: '#7a3148' },
}

/** When charm carries a wrong opener. `{x}` is what they really like. */
export const CHARMED = [
  'Wrong topic entirely. They laughed so hard that they told you about {x} instead.',
  'You had it wrong, and somehow that was charming. It was {x}, they said, and kept talking.',
  '"Nobody has ever guessed that before." You are friends now. It was {x}.',
]
