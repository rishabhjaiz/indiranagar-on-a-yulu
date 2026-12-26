// Everything anybody says out loud. The recordings in assets/voice.json are made from this list by tools/voices.mjs: run it again after a change here.
/** You hear people only when you are close to them: a talk starts within `near` metres and has faded away at `gone` */
export const EAR = {near:10, gone:13};
/** What an autowala calls out in traffic, in Kannada: [the words, what they mean]. go: on his way at you, hit: after a knock, miss: you got out of his way */
export const AUTO = {
  go:[
    ['ಸೈಡ್ ಬಿಡಿ! ನನ್ ಗಾಡೀಲಿ ಬ್ರೇಕ್ ಇಲ್ಲ!', 'Make way! My auto has no brakes!'],
    ['ಅರ್ಜೆಂಟ್ ಇದೆ ಬಾಸ್, ಸ್ವಲ್ಪ ಸೈಡ್!', 'I’m in a hurry, boss. Move over a little!'],
    ['ಬಂದೆ ಬಂದೆ ಬಂದೆ! ಸೈಡ್ ಸೈಡ್!', 'Coming, coming, coming! Side, side!']],
  hit:[
    ['ಅಯ್ಯೋ! ನೋಡ್ಕೊಂಡ್ ಓಡ್ಸಿ ಬಾಸ್!', 'Ayyo! Look where you’re riding, boss!'],
    ['ಸ್ವಲ್ಪ ಅಡ್ಜಸ್ಟ್ ಮಾಡಿ ಬಾಸ್!', 'Please adjust a little, boss!'],
    ['ಅಯ್ಯೋ! ಬೆಳಗ್ಗೆ ಎದ್ದು ಯಾರ್ ಮುಖ ನೋಡಿದ್ನೋ!', 'Ayyo! Whose face did I wake up to this morning?']],
  miss:[
    ['ತಪ್ಪಿಸ್ಕೊಂಡ್ರಾ? ಸೂಪರ್ ಬಾಸ್!', 'You got away? Super, boss!'],
    ['ಪರ್ವಾಗಿಲ್ಲ, ಚೆನ್ನಾಗ್ ಓಡಿಸ್ತೀರಾ!', 'Not bad. You ride well!']]
};
/** What somebody says who has just been punched and sits on the road: [the words, how they are written for the voice if it would misread them]. work: people who were talking about their startup, call: somebody on the phone, else: anybody. duck: somebody who saw it coming, mate: what the one next to them thinks of it */
export const OUCH = {
  work:[['So… that’s a no?', 'So, that’s a no?'], ['You could’ve just said no.'], ['Careful! I’m fundraising with this face.'], ['Finally, some real impact.'], ['Is this about the equity?'], ['Okay, okay. We’ll pivot.'], ['That wasn’t in the term sheet.'], ['My investors hit harder.'], ['Fine. I’ll take that as feedback.'], ['This is going in my founder story.']],
  call:[['I’ll call you back. Somebody just punched me.'], ['Hello? Yes. No, I’m on the floor.'], ['Bro, one minute. I’m being disrupted.']],
  else:[['Ayyo! What did I do?', 'Eye yo! What did I do?'], ['I don’t even work in a startup!'], ['Next time just ask for directions!'], ['Boss, wrong person!'], ['What is this, Koramangala?'], ['I only came out for a coffee.'], ['I’m telling the whole WhatsApp group.']],
  duck:[['Too slow.'], ['Nice try, boss.'], ['I cross 100 Feet Road every day. I can dodge you.'], ['Missed me.']],
  mate:[['Thank you. Really.'], ['I’ve wanted to do that since the seed round.'], ['He did say synergy.'], ['Honestly? Fair.']]
};
/** Lines of the talks below that also work alone: whoever rides past quickly catches just one of them */
export const ALONE = new Set(['So basically, we’re Yulu, but for dogs.', 'I signed it.', 'We pivoted to AI last night.', 'Honestly, the coffee had better margins.', 'My co-founder quit.', 'He wants to follow his passion. Consulting.', 'Eleven days. Twelve, if nobody eats lunch.', 'Steamed carb infrastructure. With agents.', 'Boss, take my money.', 'The VC loved it. He said he’ll circle back.', 'That’s a no in a nice jacket.', 'We are default alive. Emotionally.', 'We just leave things outside your house.', 'So what’s your moat?', 'Our office is behind Silk Board. Nobody can reach us.', 'I’m not unemployed. I’m pre-seed.', 'Bro, it’s Airbnb for parking.', 'In Indiranagar? Take all my money.', 'I asked the AI to read it.', 'I left Google for this.', 'We use AI agents for everything.', 'I’m skipping dinner today.', 'Our app tells you when to drink water.', 'My therapist told me to stop pitching to her.', 'She’s in for five percent.', 'The back door. Rent is due.', 'We just closed a round.', 'The investor loves our team.', 'Exactly. Zero conflicts.', 'He asked for a salary.', 'Worse. My angel investor.', 'We’re building for Bharat.', 'I wake up at five every day.', 'We’re standing on a footpath.', 'We found product-market fit.', 'Russell Market. We sell onions now.', 'Our valuation is forty crores.', 'Vibes. And one spreadsheet.', 'What’s your north star metric?', 'How often I say north star metric.', 'We raised two crores.', 'For the deposit on a flat here.', 'We’re AI first.', 'Our burn rate is mostly coffee.', 'Our churn is zero.', 'The rent keeps us hungry.', 'The demo crashed.', 'That it’s a privacy feature.', 'The dog got three job offers.', 'Our app finds you an auto in one minute.', 'Stealth mode is going really well.', 'Nobody has heard of us.', 'We have a WhatsApp group.', 'My mother has muted it.']);
/** Startup talk. Each line is [who, the words, how they are written for the voice if it would misread them]. a and r are two men, t is a woman: a talk goes to people who have those voices, and one with a single voice to somebody on the phone.
 *  k is the driver of a parked auto: [k, the words in Kannada, what they mean]. */
export const TALKS = [
  [['a', 'So basically, we’re Yulu, but for dogs.', 'So basically, we are Yooloo, but for dogs.'], ['t', 'Okay. What’s the TAM?', 'Okay. What’s the tam?'], ['a', 'Every dog.']],
  [['r', 'We’re pre-revenue, but the waitlist is insane.'], ['a', 'How many?'], ['r', 'Forty.'], ['a', 'Forty thousand?'], ['r', 'Forty. But very high intent.']],
  [['t', 'They offered fifty lakhs for twenty percent.', 'They offered fifty lacks for twenty percent.'], ['r', 'That’s not a term sheet. That’s a ransom note.'], ['t', 'I signed it.']],
  [['a', 'We pivoted to AI last night.', 'We pivoted to A.I. last night.'], ['r', 'From what?'], ['a', 'Filter coffee.'], ['t', 'Honestly, the coffee had better margins.']],
  [['t', 'My co-founder quit.'], ['a', 'Oh no. What happened?'], ['t', 'He wants to follow his passion. Consulting.']],
  [['r', 'How much runway do you have left?'], ['t', 'Eleven days. Twelve, if nobody eats lunch.']],
  [['a', 'Don’t say idli delivery. Say steamed carb infrastructure.', 'Don’t say idlee delivery. Say steamed carb infrastructure.'], ['r', 'Steamed carb infrastructure. With agents.'], ['a', 'Boss, take my money.']],
  [['t', 'The VC loved it. He said he’ll circle back.', 'The V.C. loved it. He said he’ll circle back.'], ['a', 'That’s a no.'], ['r', 'That’s a no in a nice jacket.']],
  [['r', 'Are you profitable?'], ['t', 'We are default alive. Emotionally.']],
  [['t', 'Ten minute delivery is too slow. We deliver before you order.'], ['a', 'How is that even possible?'], ['t', 'We just leave things outside your house.']],
  [['a', 'What do you do?'], ['r', 'I’m a founder.'], ['a', 'And before that?'], ['r', 'Also founder. Smaller company, same flat.']],
  // two men
  [['a', 'So what’s your moat?'], ['r', 'Our office is behind Silk Board. Nobody can reach us.']],
  [['r', 'So you quit your job?'], ['a', 'I’m not unemployed. I’m pre-seed.']],
  [['r', 'How’s the work-life balance?'], ['a', 'Perfect. I work, and my co-founder has a life.']],
  [['a', 'Bro, it’s Airbnb for parking.'], ['r', 'In Indiranagar? Take all my money.']],
  [['r', 'Did you read the term sheet?'], ['a', 'I asked the AI to read it.', 'I asked the A.I. to read it.'], ['r', 'And?'], ['a', 'It wished me luck.']],
  [['a', 'I left Google for this.'], ['r', 'The company?'], ['a', 'No, the tab.']],
  [['a', 'What does your startup do?'], ['r', 'We help startups.'], ['a', 'Do what?'], ['r', 'Help other startups.']],
  [['r', 'We use AI agents for everything.', 'We use A.I. agents for everything.'], ['a', 'Who manages the agents?'], ['r', 'Three interns.']],
  [['r', 'I’m skipping dinner today.'], ['a', 'For your health?'], ['r', 'For the runway.']],
  [['a', 'Our app tells you when to drink water.'], ['r', 'How does it make money?'], ['a', 'It sells the water.']],
  [['r', 'My therapist told me to stop pitching to her.'], ['a', 'And?'], ['r', 'She’s in for five percent.']],
  [['a', 'What’s your exit plan?'], ['r', 'The back door. Rent is due.']],
  // a man and a woman
  [['a', 'We just closed a round.'], ['t', 'Seed?'], ['a', 'Masala dosa.']],
  [['a', 'The investor loves our team.'], ['t', 'It’s just you.'], ['a', 'Exactly. Zero conflicts.']],
  [['t', 'We’re hiring a co-founder.'], ['a', 'What happened to the last one?'], ['t', 'He asked for a salary.']],
  [['t', 'He ghosted me.'], ['a', 'Your boyfriend?'], ['t', 'Worse. My angel investor.']],
  [['a', 'We’re building for Bharat.'], ['t', 'Where did you do the research?'], ['a', '12th Main.', 'Twelfth Main.']],
  [['a', 'I wake up at five every day.'], ['t', 'To work?'], ['a', 'To post about it.']],
  [['a', 'Let’s take this offline.'], ['t', 'We’re standing on a footpath.'], ['a', 'More offline.']],
  [['t', 'We found product-market fit.'], ['a', 'Which market?'], ['t', 'Russell Market. We sell onions now.']],
  [['t', 'Our valuation is forty crores.'], ['a', 'Based on what?'], ['t', 'Vibes. And one spreadsheet.']],
  [['t', 'What’s your north star metric?'], ['a', 'How often I say north star metric.']],
  [['t', 'We raised two crores.'], ['a', 'For the product?'], ['t', 'For the deposit on a flat here.']],
  [['t', 'We’re AI first.', 'We’re A.I. first.'], ['r', 'And second?'], ['t', 'Also AI. Revenue is fifth.', 'Also A.I. Revenue is fifth.']],
  [['r', 'Our burn rate is mostly coffee.'], ['t', 'Then drink less coffee.'], ['r', 'We’re a coffee startup.']],
  [['r', 'Our churn is zero.'], ['t', 'Wow. How many customers?'], ['r', 'Also zero.']],
  [['r', 'Why an office in Indiranagar?'], ['t', 'The rent keeps us hungry.']],
  [['t', 'The demo crashed.'], ['r', 'What did you tell them?'], ['t', 'That it’s a privacy feature.']],
  [['r', 'My dog taught me leadership. I posted about it.'], ['t', 'How did it do?'], ['r', 'The dog got three job offers.']],
  [['r', 'Our app finds you an auto in one minute.'], ['t', 'And he actually comes?'], ['r', 'No. But he says no much faster.']],
  [['r', 'Stealth mode is going really well.'], ['t', 'How can you tell?'], ['r', 'Nobody has heard of us.']],
  [['t', 'Do you have users?'], ['r', 'We have a WhatsApp group.'], ['t', 'Do they like it?'], ['r', 'My mother has muted it.']],
  // on the phone
  [['r', 'No, Amma. I did not lose my job. I am building in stealth mode.', 'No, Ummah. I did not lose my job. I am building in stealth mode.']],
  [['a', 'Bro, the deck has sixty slides. Slide one is just my face.']],
  [['r', 'Tell the landlord we are in a quiet period. And no, he cannot have equity.']],
  [['a', 'I’m in a meeting. With whom? With myself. It’s a solo founder thing.']],
  [['r', 'Yes, this is the CEO. And support. And delivery.', 'Yes, this is the C.E.O. And support. And delivery.']],
  [['a', 'Five minutes, bro. Just crossing Silk Board.']],
  [['t', 'No, Papa. A seed round is not gardening.']],
  [['r', 'The server is not down. It is working from home.']],
  [['a', 'Yes, it’s a spreadsheet. But now it has a login page.']],
  [['t', 'Pay me in cash this time. No more equity.']],
  [['r', 'Mummy, tell Sharma uncle I’m a CEO. No, don’t tell him of what.', 'Mummy, tell Sharma uncle I’m a C.E.O. No, don’t tell him of what.']],
  [['t', 'I can’t talk, I’m scaling. No, Mummy, not the weighing scale.']],
  [['a', 'Bro, this meeting could have been a dosa.']],
  [['t', 'We didn’t fire him. We open-sourced him.']],
  // autowalas, waiting for a passenger
  [['k', 'ಮೀಟರ್ ಬೇಡ ಬಾಸ್, ಈಕ್ವಿಟಿ ಕೊಡಿ.', 'Forget the meter, boss. Give me equity.']],
  [['k', 'ನನ್ ಆಟೋನೂ ಸ್ಟಾರ್ಟಪ್ಪೇ ಬಾಸ್. ದಿನಾ ಲಾಸು.', 'My auto is a startup too, boss. It loses money every day.']],
  [['k', 'ನಿನ್ನೆ ಒಬ್ರು ಪಿಚ್ ಡೆಕ್ ತೋರಿಸಿದ್ರು. ನಾನೇ ರಿಜೆಕ್ಟ್ ಮಾಡ್ದೆ.', 'Somebody showed me their pitch deck yesterday. I rejected it.']],
  [['k', 'ಒಂದೂವರೆ ಮೀಟರ್ ಅಲ್ಲ ಬಾಸ್, ಅದು ಸರ್ಜ್ ಪ್ರೈಸಿಂಗ್.', 'It’s not one and a half times the meter, boss. It’s surge pricing.']],
  [['k', 'ಬಾಡಿಗೆ ಇಲ್ಲ ಅನ್ಬೇಡಿ, ಪ್ರೀ-ರೆವಿನ್ಯೂ ಅನ್ನಿ.', 'Don’t say I have no passengers. Say pre-revenue.']],
  [['k', 'ಕೋರಮಂಗಲಾನಾ? ಬರಲ್ಲ ಬಾಸ್. ಅದು ನಮ್ ಮಾರ್ಕೆಟ್ ಅಲ್ಲ.', 'Koramangala? Can’t go, boss. That’s not our market.']]];
