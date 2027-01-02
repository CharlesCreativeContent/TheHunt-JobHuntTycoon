import type { Style } from '../engine/types'

const q = (text: string, concise: string, story: string, evidence: string, buzz: string) => ({ q: text, a: { concise, story, evidence, buzz } as Record<Style, string> })
export const EXTRA_QUESTIONS = [
  q('What would you do in your first week?', 'Listen, take notes, fix one small thing.', 'At my first job I spent a week learning where the key was. It was under the fern.', 'Talk to ten customers. Last time, that found our three biggest problems.', 'I would let the company meet itself through me.'),
  q('Sell me this pen.', 'You need to sign something. Here.', 'My grandfather signed for his shop with one like it. It still writes.', 'It lasts 1,200 pages and costs less than your coffee.', 'This is not a pen. It is a decision that has not happened yet.'),
  q('How many tennis balls fit in this room?', 'About 200,000. Want the math?', 'I once filled a friend\'s car with them. You learn a lot about corners.', 'The room is 60 cubic meters, and packed balls fill 64%. So, 250,000.', 'As many as the room believes it can hold.'),
  q('Describe a time you were wrong.', 'I bet on the cheap supplier. I was wrong by March.', 'I told a whole room it would not rain. We were, I should say, outside.', 'I predicted 4% and we got 11%. I had left out returning customers.', 'I am never wrong. I am early in an unusual direction.'),
  q('Your manager is out and a client is angry. What now?', 'Call them back within the hour.', 'This was a Tuesday. The client had driven there. With the sofa.', 'I can approve up to $200, and that settles eight cases in ten.', 'Anger is loyalty looking for a door. I open the door.'),
  q('What did you do between jobs?', 'Studied, worked odd jobs, applied.', 'I learned to walk six dogs at once. It is exactly like running a meeting.', 'Two courses finished, 30 gigs worked, and a portfolio of five pieces.', 'I went offline so that I could come back as an upgrade.'),
  q('Tell me something not on your resume.', 'I can fix most printers.', 'I was Third Tree in a school play. The tree had a name. I gave it one.', 'I have kept a log of every book for nine years. 412 so far.', 'My resume is a shadow. Ask about the light.'),
  q('How do you deal with a slow week?', 'I clear the backlog.', 'We once had a whole quiet February. By March the stockroom was a work of art.', 'I document. It saved the next hire about 30 hours.', 'There are no slow weeks. There are wide ones.'),
  q('What makes a good meeting?', 'An end.', 'The best one I saw was on a fire escape, in the cold. Four minutes. Everything got decided.', 'An agenda and an owner. We cut ours from six hours a week to two.', 'A good meeting is a campfire with outcomes.'),
  q('Would you rather be liked or respected?', 'Respected. Liked is a nice extra.', 'My first boss was feared on Monday and hugged on Friday. I think about her often.', 'Teams that trust their lead quit half as often. So, trusted.', 'I would rather be inevitable.'),
  q('What do you do when you do not know the answer?', 'Say so, then find out.', 'A child once asked me why the moon follows the bus. We went to the library.', 'I give a range and a date for the real number. I have never missed the date.', 'Not knowing is the most scalable form of knowing.'),
  q('How do you feel about repetitive work?', 'Fine, if it matters. Then I automate it.', 'I stamped 9,000 letters one summer. Around 4,000 you start to hear music.', 'I scripted one task and saved my team five hours a week.', 'Repetition is how a habit becomes a brand.'),
  q('Pick a number between one and ten.', 'Seven.', 'My sister always says four. She is always so sure. I have never asked.', 'Seven. Almost a third of people do, so you were expecting it.', 'Eleven.'),
  q('Tell us about a deadline you nearly missed.', 'Printer died at 4. Courier left at 5. I ran.', 'It starts with a bridge that was up, and a cake on my knees.', 'We were 20% behind with a week left. I cut two features and made it by a day.', 'Deadlines are just time asking to be taken seriously.'),
  q('What is the last thing you taught someone?', 'How to say no by email.', 'How to parallel park. It took a summer, and we are still friends.', 'Pivot tables, to six people. Report time fell from two days to three hours.', 'I do not teach. I hold up mirrors.'),
  q('What would you change about our website?', 'The phone number. I could not find it.', 'I tried to order as my aunt would. My aunt gave up at step four.', 'Your checkout has seven steps. Each one usually loses you about 10%.', 'I would let it breathe until it becomes a place.'),
  q('How do you celebrate a win?', 'Thank people by name, then go home on time.', 'We had a bell. It was a cow bell. By spring we all had a slight limp of joy.', 'I write down what worked. Two thirds of it gets used again.', 'I celebrate by raising the definition of winning.'),
  q('A coworker takes credit for your idea. What do you do?', 'Talk to them first, alone, that day.', 'It happened with a slogan. It was on a bus by the time I heard. I waved at the bus.', 'I send a summary after every meeting. It has not happened since.', 'Ideas are not owned. They are hosted.'),
  q('What is your management style?', 'Clear goals, then out of the way.', 'A cook once told me: taste everything, touch nothing. I think of that soup weekly.', 'Weekly one-on-ones. My last team had no one leave in two years.', 'I do not manage people. I curate momentum.'),
  q('Is there anything else we should know?', 'I am ready to start.', 'Only that I passed a dog on the way in, and he seemed to think it would go well.', 'I brought three references and last year\'s numbers. They are in the folder.', 'Yes. The future has asked about you.'),
]

/** More ways to show a mood. Keys match MOODS. */
export const EXTRA_TELLS: Record<string, string[]> = {
  rushed: ['has one arm in a coat', 'starts your next question during your answer', 'is standing, and has pushed the chair in', 'keeps the door open with a foot', 'says "great, great, great" before you begin', 'reads your resume at the speed of a shuffle', 'ordered a cab and is tracking it'],
  chatty: ['asks how the traffic was, and wants to know', 'has a photo of a lake ready to show you', 'says "that reminds me" twice before sitting', 'knows the life story of the person who left', 'refills your water so you can keep going', 'laughs before the funny part', 'closes the laptop and gets comfortable'],
  skeptical: ['writes your last sentence down, then a question mark', 'asks "according to whom?"', 'has printed your profile and brought a ruler', 'checks a date against another date', 'repeats your job title back, more slowly', 'looks at the reference, then at you', 'taps a pen on the word "expert"'],
  visionary: ['has named the meeting room "Tomorrow"', 'says "imagine" and looks at the ceiling light', 'is barefoot, on purpose', 'refers to last year as "the before"', 'holds both hands around an invisible ball', 'calls the sales team "storytellers of the possible"', 'has a whiteboard with only the word WHY'],
}
/** New moods for the same four styles, so the best answer cannot be found by name alone. */
export const EXTRA_MOODS: Record<string, { name: string; best: Style; ok: Style; tells: string[] }> = {
  tired: { name: 'Tired', best: 'concise', ok: 'story', tells: ['is on the third coffee, and holds the fourth', 'blinks for slightly too long', 'says you are the ninth one today', 'has a pillow crease on one cheek', 'rests a chin on a hand, and the hand gives up', 'asks the same thing twice, and apologizes to the wall', 'mentions the baby, the other baby, and the roof'] },
  curious: { name: 'Curious', best: 'story', ok: 'evidence', tells: ['leans in until the chair tips', 'asks "and then what?" about your bus ride', 'has circled your oddest hobby', 'tilts their head like a good dog', 'puts the question sheet away', 'wants to know what the couch is like', 'asks who taught you that'] },
  worried: { name: 'Worried', best: 'evidence', ok: 'concise', tells: ['mentions that the last hire "did not work out"', 'asks if you are sure, before you have said anything', 'has underlined the word "risk" in pen', 'keeps glancing at the budget on the screen', 'says "my boss will ask me about this"', 'has lined up three backup plans and you are the second', 'chews a pen that is already quite chewed'] },
  proud: { name: 'Proud', best: 'buzz', ok: 'evidence', tells: ['points out the award by the door, then the other award', 'is wearing the company vest over the company shirt', 'tells you the founding story, and there is a garage in it', 'says "we" and puts a hand on the wall', 'has the first dollar framed, and the second', 'straightens the logo on the cup so it faces you', 'asks if you have seen the video. There is a video.'] },
}

export const EXTRA_STORIES = [
  { prompt: 'A time you handled a complaint in public', S: 'A man stood up at our open day and said the whole thing was a scam.', T: 'I had the microphone and about sixty people watching.', A: 'I thanked him, asked what had happened, and fixed his account on the spot.', R: 'He stayed for lunch, and nine people signed up.', X: 'I do not normally like microphones.' },
  { prompt: 'A time you had too much to do', S: 'Two people left in the same week, and their work landed on me.', T: 'I had to keep the promises that mattered until March.', A: 'I listed all forty jobs and asked my boss to cross out half.', R: 'We kept every client, and nobody missed the other twenty.', X: 'March is a strange month in general.' },
  { prompt: 'A time you had to persuade someone senior', S: 'The director wanted to launch in the week of a national holiday.', T: 'I was the most junior person who knew what that meant.', A: 'I showed her last year\'s traffic for that week on a single page.', R: 'She moved it by ten days, and it was our best launch.', X: 'The page was slightly blue.' },
  { prompt: 'A time you inherited a mess', S: 'I was given a shared folder called "New folder (14)".', T: 'The yearly audit was nine days away.', A: 'I sorted it by what the auditor would ask for, and ignored the rest.', R: 'We passed in one visit. I still have the map I made.', X: 'I never found folders one to thirteen.' },
  { prompt: 'A time you gave hard feedback', S: 'A friend on my team was missing every handover.', T: 'I had to say it before our manager did.', A: 'I took him for a walk and gave two examples, not ten.', R: 'He set an alarm. He has not missed one since, and we are still friends.', X: 'It was quite a nice walk.' },
  { prompt: 'A time you used data to decide', S: 'Half the team wanted to close the Sunday shift.', T: 'I was asked for a recommendation by Friday.', A: 'I split six months of sales by hour instead of by day.', R: 'We kept four hours and closed six, and profit rose by 9%.', X: 'Sunday is named after the sun.' },
  { prompt: 'A time you dealt with change', S: 'The company switched systems on a Monday with no training.', T: 'My desk was the one people walked to for help.', A: 'I wrote a one-page guide at lunch and taped it to the coffee machine.', R: 'By Wednesday the line was gone. Head office asked for a copy.', X: 'Tape is harder to find than you would think.' },
  { prompt: 'A time you took a job nobody wanted', S: 'The returns desk had a six-week backlog and no chair.', T: 'I offered to clear it in a month.', A: 'I grouped the returns by reason and fixed the two worst causes first.', R: 'It was empty in nineteen days, and then we got a chair.', X: 'It was not a good chair.' },
  { prompt: 'A time you worked across cultures', S: 'Our new partner office never said no. They said "maybe".', T: 'I had to find out what had really been agreed.', A: 'I started asking "what would make this hard?" instead of "is this fine?"', R: 'We found three problems early, and the project came in on budget.', X: 'I also say "maybe" about soup.' },
  { prompt: 'A time you protected quality', S: 'We were told to ship a batch with crooked labels.', T: 'I had an hour to find another way.', A: 'I called the client, sent a photo, and offered a day\'s delay or a discount.', R: 'They took the delay, and then ordered twice as much.', X: 'Labels are older than people think.' },
  { prompt: 'A time you learned from a rival', S: 'A shop across the road opened, and our mornings went quiet.', T: 'I wanted to know why before we cut prices.', A: 'I stood in their line for three days and timed it.', R: 'They were faster, not cheaper. We moved one counter and won the mornings back.', X: 'Their muffins were fine.' },
  { prompt: 'A time you said sorry well', S: 'We double-booked a hall on a family\'s anniversary.', T: 'I had to tell them, four days before.', A: 'I called, did not explain, and offered two better rooms.', R: 'They picked the garden. They sent us a photo.', X: 'I had a cold that week.' },
]

export const EXTRA_GROUP = [
  { line: 'Let us just do what we did last time.', best: 'Good start. What would we change about last time?', ok: 'Last time was fine, I suppose.', bad: 'Last time was a disaster.', why: 'Keep what worked and open one door.' },
  { line: '(Two people are talking at once, louder and louder.)', best: 'One at a time. Ana, finish, then you.', ok: 'Could everyone please calm down?', bad: '(Talk louder than both.)', why: 'Give people an order, not a mood.' },
  { line: 'I read an article that says this never works.', best: 'What was different about their case?', ok: 'I read one that says it does.', bad: 'You cannot believe articles.', why: 'Ask what carries over. Do not trade articles.' },
  { line: 'I do not care what we choose. Anything is fine.', best: 'Then help me test them. Which would annoy you least?', ok: 'Great, one less vote to worry about.', bad: 'Then why are you here?', why: 'A small question is easier than a big opinion.' },
  { line: 'Can we go back to the first idea?', best: 'Yes. What does it do that this one does not?', ok: 'We agreed to move on.', bad: 'No.', why: 'There is usually a reason behind going back.' },
  { line: 'We should ask the customers.', best: 'We have ten minutes. Who here has been one?', ok: 'There is no time for that.', bad: 'Customers do not know what they want.', why: 'Use the nearest real evidence.' },
  { line: 'I already did this exercise at another company. The answer is B.', best: 'Show us how you got to B, and we will try to break it.', ok: 'Then let us write B and relax.', bad: 'That is cheating.', why: 'Checking an answer together is still teamwork.' },
  { line: 'The new person has not understood the task.', best: 'I am not sure I have either. Shall we say it in one sentence?', ok: 'Could someone explain it to them?', bad: 'We can carry on without them.', why: 'Share the confusion and nobody is the slow one.' },
  { line: 'This is going really well, everyone!', best: 'It is. Who can spot the weakest part?', ok: 'Yes, great job, team.', bad: 'Is it?', why: 'Happy groups stop checking.' },
  { line: 'If we pick hers, I am out.', best: 'What in hers would you need changed to stay?', ok: 'Let us vote and see.', bad: 'Then you are out.', why: 'Turn a threat into a condition.' },
  { line: 'Who put you in charge?', best: 'Nobody. Do you want to run the next part?', ok: 'I am only trying to help.', bad: 'Somebody had to be.', why: 'Leading is easier to accept when you hand it over.' },
  { line: 'Sorry, I was on my phone. Where are we?', best: 'Choosing between two. Price or speed, what would you pick?', ok: 'We are nearly finished.', bad: 'Exactly.', why: 'Bring people back in with one clear choice.' },
  { line: 'We could do both.', best: 'With this budget we can do one and a half. Which half?', ok: 'We could, in theory.', bad: 'That is not how choices work.', why: 'Make the trade-off visible.' },
  { line: 'The assessors are watching. Everybody smile.', best: 'Let them watch. We still need a number for the last line.', ok: '(Smile.)', bad: 'I have been smiling the whole time. Have you?', why: 'Finishing the work is the best impression.' },
]

type Q = [prompt: string, right: string, wrong: [string, string, string], why: string, code?: string]
/** Harder ones. Finals use them more often, and on Tough they are most of the quiz. */
export const HARD_QUIZ: Record<'tech' | 'business' | 'creative', Q[]> = {
  tech: [
    ['What does this print?', '[1, 2, 3, 4]', ['[1, 2, 3]', '[4]', 'An error'], 'b is the same list as a, not a copy.', 'a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)'],
    ['Doubling the input makes it take four times as long. The cost grows like...', 'n squared', ['n', 'log n', '2 to the n'], 'Twice the size, four times the work: that is a square.'],
    ['What is x at the end?', '6', ['3', '5', '10'], 'The odd numbers 1, 3, and 5 are skipped. 2 + 4 is 6.', 'x = 0\nfor i in range(1, 6):\n  if i % 2 == 0:\n    x = x + i'],
    ['A cache makes reads fast, but users see old prices. What is missing?', 'A rule for when to refresh it', ['More memory', 'A second cache', 'A faster disk'], 'A cache without an expiry slowly becomes fiction.'],
    ['Two requests read a balance of $100 and each add $10. It ends at $110. Why?', 'They overwrote each other', ['A rounding error', 'The network was slow', 'One request was fake'], 'Both started from 100. Reading and writing must be one step.'],
    ['You have 1,000 sorted names. About how many checks does binary search need?', '10', ['500', '32', '1,000'], 'Halving 1,000 ten times leaves one name.'],
    ['A query got slow as the table grew to 5 million rows. First thing to check?', 'Whether the filter column has an index', ['The color of the chart', 'The server\'s age', 'Whether users are patient'], 'Without an index, every row is read.'],
    ['What is wrong with this check?', 'It is true for every user', ['It is never true', 'It is too slow', 'Nothing'], '"or True" makes the whole condition true.', 'if user.is_admin or True:\n  delete_all()'],
    ['Errors jumped right after a release. Best first move?', 'Roll it back, then look into it', ['Debug it live', 'Release again', 'Wait for the morning'], 'Stop the harm first. The bug will still be there.'],
    ['99% of people with a rare illness test positive. You test positive. Are you 99% likely to have it?', 'No, it depends how rare it is', ['Yes', 'Yes, if you test twice', 'No, it is always 50%'], 'When something is rare, most positives are false ones.'],
    ['What does this return for 7?', '"small"', ['"big"', '"medium"', 'Nothing'], 'The first true condition wins, and 7 < 10.', 'if n < 10: return "small"\nif n < 8: return "medium"\nreturn "big"'],
    ['A form works, but someone typed code into the name box and it ran. Fix?', 'Treat input as text, always', ['Make the box shorter', 'Ban that person', 'Hide the box'], 'Never let data become instructions.'],
    ['Your average is fine, and your median is much lower. The data has...', 'A few very large values', ['A few very small values', 'No spread', 'A mistake in the median'], 'Big outliers pull the average up and leave the median alone.'],
    ['A nightly job must not run twice, even if it is started twice. You want it to be...', 'Safe to repeat', ['Faster', 'Random', 'Run by hand'], 'If repeating changes nothing, starting it twice does no harm.'],
  ],
  business: [
    ['You raise a price by 25%. By how much can sales fall before revenue drops?', '20%', ['25%', '15%', '50%'], '1.25 times 0.8 is exactly 1.'],
    ['A $100 stock falls 50%, then rises 50%. It is now worth...', '$75', ['$100', '$50', '$125'], '$100 to $50, and half of $50 is $25.'],
    ['It costs $60 to win a customer who brings $5 profit a month and stays 10 months. You...', 'Lose $10 on each', ['Make $50 on each', 'Break even', 'Make $10 on each'], '10 times $5 is $50, less than the $60 spent.'],
    ['You already spent $2 million on a project that will now lose money. That $2 million should...', 'Not affect the decision', ['Be earned back', 'Be doubled', 'Be kept quiet'], 'It is gone either way. Only the next dollar counts.'],
    ['Profit is up, and cash is down. Most likely?', 'Customers have not paid yet', ['Theft', 'Prices are too low', 'It is impossible'], 'Profit counts the sale. Cash waits for the payment.'],
    ['A 40% margin item is sold at 20% off. What is the new margin?', '25%', ['20%', '32%', '40%'], 'Price 100, cost 60. Sold at 80, you keep 20, and 20 / 80 is 25%.'],
    ['Sales double every year from $1 million. How long until $8 million?', '3 years', ['4 years', '7 years', '8 years'], '1, 2, 4, 8: three doublings.'],
    ['One client is 70% of your revenue. What is the main risk?', 'They can set your terms', ['They will get bored', 'Taxes', 'Too much paperwork'], 'If they leave, you close. They know that.'],
    ['Store A converts better on weekdays and on weekends, yet worse overall. How?', 'It gets more of the hard traffic', ['A counting error', 'It is impossible', 'Weekends do not count'], 'The mix of days differs, and the total hides it.'],
    ['You can hire one person. Sales has more leads than it can call. Support is calm. Hire for...', 'Sales, where the line is', ['Support, to be fair', 'Whoever asks nicest', 'Nobody, ever'], 'Add people at the bottleneck.'],
    ['A supplier offers 2% off if you pay 20 days early. That is worth about...', '36% a year', ['2% a year', '20% a year', 'Nothing'], 'There are about 18 such periods in a year, at 2% each.'],
    ['They say "that is our final offer" in the first five minutes. Best reply?', '"What would have to be true to go further?"', ['"Fine"', '"Then we are done"', '"Mine is final too"'], 'Early finals usually have a second page.'],
    ['Churn falls from 10% to 5% a month. A customer now stays, on average...', 'Twice as long', ['5% longer', 'The same', 'Half as long'], 'Average stay is 1 / churn: from 10 months to 20.'],
    ['Three teams each say their project is top priority. You should...', 'Rank them by what delay costs', ['Start all three', 'Pick the loudest', 'Flip a coin'], 'Three top priorities means there is none yet.'],
  ],
  creative: [
    ['Black text on dark blue looks sleek. The real test is...', 'The contrast ratio', ['Whether the client smiles', 'The font name', 'The file size'], 'If people cannot read it, it is a mood, not a message.'],
    ['The headline says "fast". The body says "established 1974". What is wrong?', 'They promise different things', ['The year', 'The word "fast"', 'Nothing'], 'One page, one promise.'],
    ['Two people talk, and the camera jumps to the other side of them. Viewers feel...', 'Lost, because they swapped places', ['Excited', 'Sleepy', 'Nothing'], 'Crossing the line flips left and right.'],
    ['You cut picture and sound at the same moment every time. It feels...', 'Choppy', ['Smooth', 'Louder', 'Shorter'], 'Let the sound lead or trail the cut to hide the seam.'],
    ['Which sentence is active?', '"The dog ate the brief."', ['"The brief was eaten."', '"The brief was eaten by the dog."', '"There was eating of the brief."'], 'The one doing it comes first.'],
    ['A logo must work on a pen and on a bus. Test it first at...', 'The smallest size', ['The biggest size', 'The fanciest paper', 'Night'], 'What survives small will survive big.'],
    ['Six fonts, four colors, one flyer. First fix?', 'Cut to two fonts and one accent color', ['Add a border', 'Print it larger', 'Use a seventh font to unify'], 'Fewer voices, clearer message.'],
    ['The client wants the logo bigger. What might they really mean?', 'People will not know who it is from', ['They hate the layout', 'They love logos', 'The logo is wrong'], 'Solve the worry, not the size.'],
    ['Which opening makes you read on?', '"The last customer never left."', ['"In this article we will discuss."', '"Customers are important."', '"Since the dawn of retail."'], 'It raises a question you want answered.'],
    ['Light comes from behind the speaker, and the face is dark. Simplest fix?', 'Turn them toward the window', ['Brighten it in the edit', 'Add music', 'A bigger microphone'], 'Move the person, not the sun.'],
    ['Users keep tapping a picture that is not a link. You should...', 'Make it a link', ['Add "do not tap"', 'Blur the picture', 'Teach the users'], 'People are telling you where the door should be.'],
    ['You have one day and three rounds of notes. First?', 'Ask which notes matter most', ['Do them in order', 'Do the easy ones', 'Start over'], 'Notes are not equal, and the day is short.'],
    ['"Less but better" on a page mostly means...', 'More space around fewer things', ['Smaller text', 'No pictures', 'Gray'], 'Space tells the eye what matters.'],
    ['A 30-second ad has 110 words of voiceover. That is...', 'Too many, so cut to about 75', ['Just right', 'Too few', 'Fine if read faster'], 'People speak about 150 words a minute.'],
  ],
}
