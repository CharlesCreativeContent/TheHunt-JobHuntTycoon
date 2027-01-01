import type { Style } from '../engine/types'

const q = (text: string, concise: string, story: string, evidence: string, buzz: string) => ({ q: text, a: { concise, story, evidence, buzz } as Record<Style, string> })
export const MORE_QUESTIONS = [
  q('What motivates you?', 'Finishing things. Then lunch.', 'My first job was counting buttons. One day the count was right, and I understood joy.', 'Visible progress. I raised our completion rate from 60% to 85%.', 'The space between what is and what is inevitable.'),
  q('How do you prioritize?', 'What blocks others goes first.', 'Three pans, two burners, one Thanksgiving. I learned quickly.', 'I rank by cost of delay. It cut our late work by half.', 'I listen for the signal underneath the urgency.'),
  q('Describe your ideal manager.', 'Clear about goals. Calm about mistakes.', 'I had one who kept a drawer of birthday candles. Every one of us would have walked into the sea.', 'Weekly check-ins. My best results came under one who did them.', 'Less a manager, more a gravitational field.'),
  q('Why did you leave your last job?', 'They cut the whole team. I was on it.', 'The call was called "Quick Sync". The cake in the fridge was for the next day.', 'A layoff of 340. My last review was the top rating.', 'We completed each other\'s chapter.'),
  q('How do you handle stress?', 'I write a list, then walk once around the block.', 'My grandmother ran a bakery through two floods. I think of her and knead something.', 'I flag risks early. I have missed one deadline in four years.', 'Stress is just potential that has not been introduced to itself.'),
  q('What would your last team say about you?', 'Reliable. Good snacks.', 'They still send me a photo of the plant I named. Gerald is thriving.', 'In the last survey, nine of ten said I made their work easier.', 'That I was less a colleague than a frequency.'),
  q('Tell me about a risk you took.', 'I told a client no. They stayed.', 'There was a storm, a borrowed truck, and four hundred cupcakes.', 'I moved 10% of the budget to a test. It returned three times that.', 'I bet on tomorrow, every single today.'),
  q('How do you learn something new?', 'I try it, break it, and ask.', 'I learned to swim from a library book, in a lake, with my uncle shouting page numbers.', 'I study nightly. I went from zero to a working project in six weeks.', 'I do not learn. I remember the future.'),
  q('What do you know about us?', 'What you sell, who buys it, and your biggest complaint.', 'My cousin worked here. She still has the jacket, and she still defends you at dinner.', 'You opened three locations last year and hired 40 people.', 'That you are at an inflection point inside an inflection point.'),
  q('How do you work in a team?', 'I say what I will do, then do it.', 'I rowed once. We were terrible until we agreed who was shouting.', 'I ran the standup for a team of six. We shipped eleven releases.', 'I dissolve the "I" so the "we" can scale.'),
  q('What is your proudest achievement?', 'I rebuilt a broken process, and it stayed fixed.', 'I taught my dad to use email. He sent me one word. It was "hi".', 'I cut wait times from nine days to two.', 'Becoming a person for whom pride is just feedback.'),
  q('Would you work overtime?', 'When it matters, and not as a habit.', 'I once stayed till midnight to finish a mural. We ate cold pizza under it.', 'I did for two launches. Otherwise I plan so that we do not need it.', 'I do not see hours. I see altitude.'),
  q('How do you take feedback?', 'I write it down and fix one thing at a time.', 'An editor once returned my page with one word left. It was the right word.', 'I ask monthly. My error rate fell every quarter I did.', 'Feedback is a gift wrapped in someone else\'s perspective.'),
  q('If you were an animal, which would you be?', 'A dog. Loyal, and good in meetings.', 'There was a goat on my street that could open gates. I think about that goat.', 'A beaver. Measurable output.', 'Something that has not evolved yet.'),
]
export const MORE_STORIES = [
  { prompt: 'A time you had to say no', S: 'A big client wanted a feature by Monday, for free.', T: 'I had to protect the team without losing them.', A: 'I offered a smaller version by Friday and priced the rest.', R: 'They took the small one and paid for the rest in spring.', X: 'I also say no to olives.' },
  { prompt: 'A time you worked with very little', S: 'We had to run a fundraiser with a budget of $80.', T: 'I was in charge of the room, the food, and the sound.', A: 'I borrowed a hall, traded flyers for catering, and ran the music myself.', R: 'We raised $4,100, and the hall asked us back.', X: 'Eighty is also my grandmother\'s age.' },
  { prompt: 'A time you changed your mind', S: 'I was sure our customers wanted more options.', T: 'I had to prove it before we built anything.', A: 'I called twelve of them and mostly listened.', R: 'They wanted fewer. We cut half, and complaints dropped.', X: 'I rarely change my mind about soup.' },
  { prompt: 'A time you helped someone grow', S: 'A new hire froze every time the phone rang.', T: 'I was asked to get her ready in two weeks.', A: 'I sat beside her for ten calls, then for five, then across the room.', R: 'By spring she was training the next person.', X: 'Phones used to have cords.' },
  { prompt: 'A time you handled bad news', S: 'Our supplier closed, three days before a launch.', T: 'I had to tell the client before they heard it elsewhere.', A: 'I called that hour, with two backup plans ready.', R: 'They picked one, and we launched a day late with their thanks.', X: 'I prefer good news.' },
  { prompt: 'A time you noticed what others missed', S: 'Returns were rising, and nobody knew why.', T: 'I offered to look through the boxes myself.', A: 'I opened sixty of them and found one bad batch of lids.', R: 'We swapped the lids, and returns fell by two thirds.', X: 'Cardboard has a pleasant smell.' },
  { prompt: 'A time you disagreed with your boss', S: 'My boss wanted to cut the help desk.', T: 'I had one meeting to change her mind.', A: 'I brought a week of calls, sorted by what each one saved.', R: 'She kept the desk and gave it a second person.', X: 'Her office was quite cold.' },
  { prompt: 'A time you kept a promise', S: 'I told a school we would fix their network by exam week.', T: 'Then my only teammate broke his wrist.', A: 'I cut the plan to what exams needed and worked the weekend.', R: 'Every exam ran. We did the rest in June.', X: 'He broke it bowling.' },
]
type Q = [prompt: string, right: string, wrong: [string, string, string], why: string, code?: string]
export const MORE_QUIZ: Record<'tech' | 'business' | 'creative', Q[]> = {
  tech: [
    ['What does this print?', 'cba', ['abc', 'acb', 'Nothing'], 'Each letter is added to the front, so the word comes out reversed.', 'out = ""\nfor ch in "abc":\n  out = ch + out\nprint(out)'],
    ['A password is stored as plain text. What is the fix?', 'Store a salted hash', ['Hide the column', 'Make it longer', 'Email it to the user'], 'A hash can be checked without ever revealing the password.'],
    ['The bug appears only on the first of the month. Suspect...', 'Date handling', ['The mouse', 'The network cable', 'The logo'], 'The pattern in time points to code about time.'],
    ['Which change is safest to release on a Friday?', 'None, if it can wait', ['The payment rewrite', 'The database move', 'All of them, quickly'], 'Nobody wants to fix it on Saturday.'],
    ['You need every order over $100. Which filter?', 'total > 100', ['total = 100', 'total < 100', 'total != 100'], '"Over" means strictly greater than.'],
    ['One user reports an error. What do you ask first?', 'What they did, and what they saw', ['If they are sure', 'Their favorite browser', 'To try tomorrow'], 'Steps and symptoms let you repeat it.'],
    ['What is wrong here?', 'It never stops', ['It prints twice', 'It is too fast', 'Nothing'], 'n never changes, so the condition stays true.', 'n = 3\nwhile n > 0:\n  print(n)'],
    ['A server\'s disk fills up every week. Look for...', 'Logs that are never cleared', ['A bigger screen', 'Fewer users', 'A new logo'], 'Steady growth usually means something is only ever added.'],
    ['Average response is fine, but some users wait 20 seconds. Check...', 'The slowest 1% of requests', ['The average again', 'The fastest request', 'The color scheme'], 'Averages hide the worst cases.'],
    ['A test fails one time in ten. You should...', 'Find out what varies between runs', ['Delete the test', 'Run it nine times', 'Blame the moon'], 'Flaky tests usually hide a real timing or order problem.'],
  ],
  business: [
    ['Revenue is $200,000 and profit is $30,000. What is the margin?', '15%', ['6%', '30%', '17%'], '30 divided by 200 is 0.15.'],
    ['A rival cuts prices by 30%. First step?', 'Find out which customers care', ['Cut by 31%', 'Panic', 'Sue'], 'Not every customer buys on price.'],
    ['You lose 5 of 100 customers a month. About how many remain after two months?', '90', ['95', '80', '50'], '100 becomes 95, and 5% of 95 is about 5 more.'],
    ['The meeting has no agenda. Best move?', 'Ask what decision it should make', ['Attend quietly', 'Bring a cake', 'Schedule another'], 'No decision, no meeting.'],
    ['One client is 70% of your sales. The biggest concern?', 'Losing them would sink you', ['They are too happy', 'Invoices are long', 'They have a nice office'], 'That is concentration risk.'],
    ['A $12,000 machine saves $500 a month. Payback?', '24 months', ['12 months', '6 months', '60 months'], '12,000 divided by 500 is 24.'],
    ['A survey went only to happy customers. The results are...', 'Biased', ['Proof', 'Illegal', 'Too short'], 'You only asked people who already agree.'],
    ['Stock sells 20 a day. Delivery takes 5 days. Reorder when you have at least...', '100 left', ['20 left', '5 left', '500 left'], 'You will sell 20 x 5 while you wait.'],
    ['Two good ideas, one budget. Decide by...', 'Testing both, small and fast', ['Who spoke last', 'A coin', 'Doing neither'], 'Cheap evidence beats expensive opinions.'],
    ['Sales doubled from 2 to 4. The best way to report it?', '"Up by 2, from a small base"', ['"Explosive 100% growth"', '"Doubled, as predicted"', '"Viral"'], 'Percentages mislead when numbers are tiny.'],
  ],
  creative: [
    ['Which is easiest to read from across the street?', 'Large, bold, few words', ['Script lettering', 'A long paragraph', 'Yellow on white'], 'Distance punishes detail.'],
    ['You have 12 fonts on one page. Keep...', 'One or two', ['All 12', 'The 6 prettiest', 'None'], 'Contrast comes from size and weight, not from more fonts.'],
    ['Which opening line pulls you in?', '"The bakery burned down on a Tuesday."', ['"Since the dawn of time..."', '"This article will discuss..."', '"Bakeries are businesses."'], 'Something happens, and you want to know what comes next.'],
    ['The interview sounds echoey. Next time...', 'Record in a room with soft furniture', ['Speak louder', 'Add more echo', 'Use a bigger room'], 'Soft things absorb reflections.'],
    ['A button says "Submit". Better for a newsletter?', '"Send me the newsletter"', ['"OK"', '"Execute"', '"Submit now!!!"'], 'Say what will happen.'],
    ['Two colors look the same to some readers. You should also use...', 'Labels or shapes', ['Brighter versions', 'A third color', 'A legend in red and green'], 'Never let color carry meaning alone.'],
    ['Feedback: "It feels crowded." Try...', 'More empty space', ['A smaller logo only', 'A frame', 'More icons'], 'Space is what makes things feel calm.'],
    ['Cut a sad scene to a loud joke, and the joke feels...', 'Jarring', ['Funnier, always', 'Longer', 'Quieter'], 'The audience needs a breath between feelings.'],
    ['Which sentence is active?', '"The cat broke the vase."', ['"The vase was broken."', '"The vase had been broken."', '"Breakage occurred."'], 'Somebody does something.'],
    ['A client wants five ideas by noon. Send...', 'Two strong ones, and why', ['Five weak ones', 'Ten', 'None'], 'Your judgment is part of the work.'],
  ],
}
