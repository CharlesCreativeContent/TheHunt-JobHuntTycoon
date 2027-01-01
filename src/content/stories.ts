import type { Effect, Mods } from '../engine/types'

export interface StoryPart { title: string; lines: { who: 'them' | 'you'; text: string }[]; choices: { label: string; result: string; effect: Effect }[] }
export const STORY_PARTS = 3
const t = (text: string) => ({ who: 'them' as const, text })
const y = (text: string) => ({ who: 'you' as const, text })

/** Three evenings with each friend, seen across runs. Finishing all three earns their lasting perk. */
export const FRIEND_STORIES: Record<string, { perk: { name: string; text: string; mods: Mods }; parts: StoryPart[] }> = {
  sam: {
    perk: { name: 'The good mugs', text: 'Start every run with 8 more morale', mods: { startMorale: 8 } },
    parts: [
      { title: 'The good mugs', lines: [t('You brought them. You actually brought the good mugs.'), y('You said thirty days and the good mugs. I read the contract.'), t('You made me soup in this one. Flu, second year. I had known you for eight days.'), y('You were very pale. It seemed urgent.')],
        choices: [{ label: 'Make soup again', result: 'It is mostly salt. Sam has seconds.', effect: { morale: 8, patience: 5 } }, { label: 'Ask why Sam really said yes', result: '"Because you asked. Do you know how rarely you ask?"', effect: { morale: 5, study: ['talk', 1] } }] },
      { title: 'The fern', lines: [t('Somebody has been watering the fern.'), y('It looked thirsty.'), t('It is plastic. It was my mother\'s. She watered it too. Eleven years.'), y('...Did she know?'), t('She said it was good to have something to check on.')],
        choices: [{ label: 'Keep watering it', result: 'You put a little dish underneath, so the shelf is safe.', effect: { morale: 10 } }, { label: 'Just dust it together', result: 'You do every leaf. It takes an hour. It is a good hour.', effect: { patience: 10, morale: 4 } }] },
      { title: 'Sam\'s turn', lines: [t('They cut my hours. I did not want to tell you, with everything.'), y('Sam. I am an expert in this exact thing.'), t('I keep opening the laptop and closing it.'), y('Move over. Page one. What are you good at?'), t('...Letting people stay.')],
        choices: [{ label: 'Write that down. It counts.', result: 'You call it "hospitality operations". Sam gets an interview by Friday.', effect: { morale: 12, study: ['talk', 1] } }, { label: 'Stay up and do it properly', result: 'Two resumes, one lamp. Sam falls asleep mid-sentence.', effect: { morale: 14, energy: -8 } }] },
    ],
  },
  marisol: {
    perk: { name: 'Flash cards', text: '+10% study progress in every run', mods: { study: 0.1 } },
    parts: [
      { title: 'Two hundred and six bones', lines: [t('Quiz me. Any bone.'), y('The... elbow.'), t('That is a place. Bones live there.'), y('Then the elbow landlord.'), t('I am going to remember that in the exam, and I am going to be furious.')],
        choices: [{ label: 'Hold up the next card', result: 'By midnight you can both name the wrist.', effect: { study: ['main', 1], patience: 6 } }, { label: 'Make tea instead', result: 'She drinks it while reciting the spine.', effect: { patience: 9 } }] },
      { title: 'The night shift', lines: [t('A man held my hand for four hours tonight. He thought I was his sister.'), y('What did you do?'), t('I was his sister for four hours.'), y('That is not on the flash cards.'), t('No. I checked.')],
        choices: [{ label: 'Say nothing. Sit with her.', result: 'The laundry thumps next door. She leans on your shoulder.', effect: { patience: 10, morale: 5 } }, { label: 'Ask about the man', result: 'He had been a tailor. He told her that her sleeves were uneven.', effect: { morale: 8, study: ['talk', 1] } }] },
      { title: 'Results', lines: [t('The email is here. I cannot open it. You open it.'), y('It says "Dear Marisol".'), t('That could go either way!'), y('It says "pleased".'), t('Read it again. Slower. Like it is for somebody else.')],
        choices: [{ label: 'Read it in a royal voice', result: 'She makes you do it four times, then once on the phone to her dad.', effect: { morale: 15 } }, { label: 'Hand her the phone', result: 'She reads it herself, out loud, all the way down to the unsubscribe link.', effect: { morale: 13, patience: 8 } }] },
    ],
  },
  otis: {
    perk: { name: 'A guy who knows a guy', text: 'Gigs pay $5 more in every run', mods: { gigPay: 5 } },
    parts: [
      { title: 'The van', lines: [t('Everybody has a thing they are going to finish. Mine is this van.'), y('It has a tree in it.'), t('That is character.'), y('There is a bird in the tree.'), t('That is Denise.')],
        choices: [{ label: 'Hold the flashlight', result: 'You hold it wrong, apparently. You learn how to hold it right.', effect: { patience: 8, study: ['grit', 1] } }, { label: 'Say hello to Denise', result: 'Denise looks at you with one eye, then the other. You pass.', effect: { morale: 9 } }] },
      { title: 'Indoor voice', lines: [t('MY DAUGHTER IS CALLING. Sorry. My daughter is calling.'), y('Do you want the room?'), t('She wants me to come out there. I said when the van runs.'), y('How long have you been saying that?'), t('...Denise is the second bird.')],
        choices: [{ label: 'Offer to drive him to the station', result: '"Bus leaves Saturdays," he says, like someone who has always known.', effect: { patience: 8, morale: 6 } }, { label: 'Pick up a wrench', result: 'You work until the neighbors clap, sarcastically.', effect: { energy: -8, cash: 30, patience: 6 } }] },
      { title: 'It runs', lines: [t('Turn it. Go on. Turn the key.'), y('Otis, it is making a noise.'), t('That is the noise! That is the noise it is supposed to make!'), y('Where are you going?'), t('To see my kid. You have the keys to the garage. Feed Denise.')],
        choices: [{ label: 'Wave until he turns the corner', result: 'You can hear him singing for two more blocks.', effect: { morale: 15 } }, { label: 'Pack him a sandwich', result: 'He eats it before the first traffic light.', effect: { morale: 12, patience: 10 } }] },
    ],
  },
  june: {
    perk: { name: 'June\'s red pen', text: '+3 on every interview in every run', mods: { interview: 3 } },
    parts: [
      { title: 'House rules', lines: [t('Rule one, shoes. Rule two, dishes. Rule nine, we do not say "just wondering".'), y('I was just...'), t('You were wondering. Wonder with your whole chest.'), y('Why are there only nine rules?'), t('Because you have not broken ten yet.')],
        choices: [{ label: 'Practice saying it properly', result: '"I have a question." June nods once. It feels like a medal.', effect: { study: ['talk', 1], patience: 5 } }, { label: 'Do the dishes, loudly', result: 'Rule two, satisfied.', effect: { patience: 11 } }] },
      { title: 'The reject pile', lines: [y('You kept them? All these letters?'), t('The people I turned down. Nineteen years. I wrote to some of them, after.'), y('What did you say?'), t('That it was close. It was nearly always close. Nobody ever tells them.')],
        choices: [{ label: 'Ask if yours would be in there', result: '"Yours would be in the other pile," she says, to the window.', effect: { morale: 12 } }, { label: 'Help her answer one', result: 'It takes nine drafts to sound that simple.', effect: { study: ['grit', 1], patience: 7 } }] },
      { title: 'Tell me about yourself', lines: [t('I have an interview. Do not make a face.'), y('June! For what?'), t('A school. Helping teenagers. I have not been on that side of the table since 1998.'), y('Shoes off, shoulders back. Tell me about yourself.'), t('...I do not know how to start.')],
        choices: [{ label: '"Start with the letters."', result: 'She does. She gets to the end without once looking down.', effect: { morale: 14, study: ['talk', 1] } }, { label: 'Be the worst interviewer alive', result: 'You ask what kind of soup she would be. She laughs until she is ready.', effect: { morale: 15 } }] },
    ],
  },
  theo: {
    perk: { name: 'Everybody knows Theo', text: '+2% chance of a reply, and $25 more starting cash', mods: { reply: 0.02, startCash: 25 } },
    parts: [
      { title: 'Track one', lines: [t('Listen to this. What does it need?'), y('It is the refrigerator.'), t('It is the refrigerator in D minor.'), y('It needs... a door?'), t('You are a producer. I have always said this.')],
        choices: [{ label: 'Open and close the door on the beat', result: 'You are now credited as "Door".', effect: { morale: 10 } }, { label: 'Wash the mugs in the sink, in time', result: 'Percussion and housekeeping. Theo weeps.', effect: { patience: 9, morale: 4 } }] },
      { title: 'The day job', lines: [t('They offered me full time. At the bank. With a lanyard.'), y('Is that bad?'), t('The lanyard is very nice. That is what scares me.'), y('You could do both.'), t('That is what my dad said. He had a trumpet. It is in a closet. We are in the closet.')],
        choices: [{ label: 'Ask to see the trumpet', result: 'It still works. The neighbors learn this too.', effect: { morale: 11 } }, { label: 'Make a list of what each life costs', result: 'It fits on one page. That helps more than either of you expected.', effect: { study: ['main', 1], patience: 6 } }] },
      { title: 'Eleven people', lines: [t('Eleven people came.'), y('Eleven is a lot for a Tuesday.'), t('One of them was the sound guy.'), y('He stayed for the whole thing. Did you see his face?'), t('He asked when the next one is. Nobody has ever asked when the next one is.')],
        choices: [{ label: '"So when is the next one?"', result: 'Theo writes a date on the wall, in pen.', effect: { morale: 15 } }, { label: 'Carry the amp home together', result: 'Nine blocks. You harmonize badly the whole way.', effect: { energy: -8, morale: 14, patience: 8 } }] },
    ],
  },
}
