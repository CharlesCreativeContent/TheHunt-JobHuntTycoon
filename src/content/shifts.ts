export type Weather = 'clear' | 'cloud' | 'rain'
/** Odd jobs. Three are on offer each day, and each pays in more than money. */
export interface Shift {
  id: string
  name: string
  icon: string
  /** Multiplies the usual gig pay, and adds to the usual energy cost. */
  pay: number
  energy: number
  /** Extra pay in some weather. */
  tips?: { weather: Weather; cash: number }
  morale?: number
  /** Progress in your main skill, or in People. */
  study?: { skill: 'main' | 'talk'; points: number }
  /** Chance to meet someone who could refer you later. */
  meet?: number
  /** Puts you inside a company that is hiring. */
  rep?: number
  done: string[]
}
export const SHIFTS: Shift[] = [
  { id: 'boxes', name: 'Move boxes', icon: 'box', pay: 1.4, energy: 9, done: ['You carried boxes up. Then down.', 'The piano was "just a small one".', 'You assembled a wardrobe. It leans with confidence.'] },
  { id: 'dogs', name: 'Walk dogs', icon: 'paw', pay: 0.9, energy: -5, morale: 5, tips: { weather: 'clear', cash: 8 }, done: ['You walked four dogs, one of them twice.', 'A very old beagle chose you.', 'Two of the dogs are now engaged.'] },
  { id: 'courier', name: 'Bike deliveries', icon: 'bike', pay: 1.1, energy: 3, tips: { weather: 'rain', cash: 20 }, done: ['You delivered soup at great speed.', 'Somebody tipped in exact change and advice.', 'You now know every bell in the district.'] },
  { id: 'costume', name: 'Wear the sandwich costume', icon: 'sandwich', pay: 1.2, energy: 0, morale: -4, tips: { weather: 'clear', cash: 12 }, done: ['You waved for five hours. A child asked if you were happy.', 'You handed out flyers about flyers.', 'The lettuce fell off at noon. You carried on.'] },
  { id: 'cafe', name: 'Cover at the café', icon: 'coffee', pay: 0.95, energy: -2, study: { skill: 'talk', points: 0.35 }, tips: { weather: 'rain', cash: 12 }, done: ['You learned eleven names and one allergy.', 'You spelled "Siobhan" right. Applause.', 'You talked a man down from a triple espresso.'] },
  { id: 'catering', name: 'Serve at an office party', icon: 'people', pay: 0.95, energy: 2, meet: 0.55, done: ['You carried tiny food past large opinions.', 'You overheard a merger and a birthday.', 'The ice sculpture was a logo. It was a slow goodbye.'] },
  { id: 'tutor', name: 'Tutor a teenager', icon: 'book2', pay: 0.8, energy: -6, study: { skill: 'main', points: 0.55 }, done: ['They asked "but why" until you truly understood it.', 'You explained it three ways. The third one was new to you too.', 'They got it. So did you.'] },
  { id: 'temp', name: 'Cover a front desk', icon: 'case', pay: 0.9, energy: -3, rep: 9, done: ['You smiled at everyone who could hire you.', 'You fixed their printer. They wrote down your name.', 'You held the fort, and then the door.'] },
]
export const SHIFT = Object.fromEntries(SHIFTS.map((s) => [s.id, s])) as Record<string, Shift>
