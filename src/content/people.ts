import type { Interest, Mods } from '../engine/types'

export interface Friend { id: string; name: string; home: string; perk: string; quirk: string; hello: string; bye: string; mods: Mods; rug: string; couch: string }
export const FRIENDS: Friend[] = [
  { id: 'sam', name: 'Sam', home: 'a third-floor walk-up over a laundromat', perk: 'Cooks for two: meals cost $4 less a day', quirk: 'None yet. Sam is just glad you called.', hello: 'Couch is yours for thirty days. Spare key is in the fern. Do not water the fern, it is plastic.', bye: 'You are going to be fine. I checked with the fern.', mods: { food: -4 }, rug: '#c8553d', couch: '#3f7d74' },
  { id: 'marisol', name: 'Marisol', home: 'a nursing-school apartment full of flash cards', perk: 'Study buddy: +25% study progress', quirk: 'Exams make Marisol tense: patience drops faster', hello: 'You can stay, but we are both studying. Quiet hours are all of them.', bye: 'You passed the hardest class. Go.', mods: { study: 0.25, patienceDrain: 0.6 }, rug: '#4f6bb0', couch: '#b5546b' },
  { id: 'otis', name: 'Otis', home: 'a garage apartment next to an actual garage', perk: 'Knows every odd job in town: gigs pay $12 more', quirk: 'Snores like a leaf blower: sleep restores 4 less energy', hello: 'I have a couch, a guy who needs boxes moved, and no indoor voice.', bye: 'Look at you, with a door that locks.', mods: { gigPay: 12, sleep: -4 }, rug: '#d9a035', couch: '#66604f' },
  { id: 'june', name: 'June', home: 'a very tidy loft with one rule per wall', perk: 'Ex-recruiter: +6 on every interview', quirk: 'Expects chores: patience drops faster', hello: 'Shoes off, shoulders back. Tell me about a time you slept on a couch.', bye: 'Strong finish. I would hire you, and I hire no one.', mods: { interview: 6, patienceDrain: 0.9 }, rug: '#8f9f5e', couch: '#4a5a88' },
  { id: 'theo', name: 'Theo', home: 'a music studio that is legally a closet', perk: 'Everyone owes Theo a favor: +1 social energy, new contacts start warm', quirk: 'Band practice: 8 less maximum energy', hello: 'Couch folds out. Do not fold it out during a song.', bye: 'I wrote you a goodbye track. It is eleven minutes.', mods: { social: 1, warmContacts: 1, energyMax: -8 }, rug: '#8a4fa0', couch: '#c8703a' },
]
export const FRIEND = Object.fromEntries(FRIENDS.map((f) => [f.id, f])) as Record<string, Friend>

export const NAMES = ['Ada', 'Bo', 'Carmen', 'Dmitri', 'Esme', 'Farid', 'Gwen', 'Hiro', 'Imani', 'Jules', 'Kofi', 'Lena', 'Milo', 'Noor', 'Opal', 'Pascal', 'Quinn', 'Rosa', 'Sven', 'Tariq', 'Uma', 'Vic', 'Wren', 'Yusuf', 'Zadie']

export const INTERESTS: Record<Interest, { name: string; opener: string; clues: string[] }> = {
  baking: { name: 'Baking', opener: 'Ask what is in the oven', clues: ['Flour on both elbows', 'Smells faintly of cardamom', 'Judging the cookie tray very quietly'] },
  hiking: { name: 'Hiking', opener: 'Ask about the best trail nearby', clues: ['Boots with red mud, at a cocktail party', 'Keeps checking the weather', 'Water bottle covered in park stickers'] },
  gaming: { name: 'Gaming', opener: 'Ask what they are playing', clues: ['Tapping a boss-fight rhythm on the table', 'Enamel pin of a tiny dragon', 'Yawning. Mentions "one more turn"'] },
  music: { name: 'Music', opener: 'Ask about their band', clues: ['Calluses on the left hand', 'Wincing at the DJ', 'Wearing a tour shirt under the blazer'] },
  plants: { name: 'Plants', opener: 'Ask how the garden is', clues: ['Has moved the ficus toward the window', 'Soil under the fingernails', 'Showing someone a photo of a fern'] },
  trivia: { name: 'Trivia', opener: 'Ask for a strange fact', clues: ['Correcting the plaque on the wall', 'Says "actually" and means it kindly', 'Carrying a very small pencil'] },
}
export const NETWORKING_TITLES = ['Mixer at the Meetwell lobby', 'Lanyards & Lemonade', 'Industry Night (industry unspecified)', 'Breakfast for People Who Connect', 'Rooftop Panel on Panels', 'The Regional Handshake Summit']

export const RECRUITERS = ['Bryce, Talent Ninja', 'Philippa Vane, Executive Whisperer', 'RecruitBot 3000 (a man named Greg)', 'Tess, who only texts at dawn', 'The Colonel (not a colonel)']
