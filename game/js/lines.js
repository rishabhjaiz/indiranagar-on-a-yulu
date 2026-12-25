// Everything anybody says out loud. The recordings in assets/voice.json are made from this list by tools/voices.mjs.
/** autowalas, in Kannada: [the words, what they mean, how they are written for the voice if that differs] */
export const CUSS = {
  near:[
    ['ಏಯ್! ರೋಡ್ ನಿಮ್ಮಪ್ಪಂದಾ?', 'Hey! Is this your dad’s road?'],
    ['ಕಣ್ಣು ಕಾಣ್ಸಲ್ವೇನೋ, ಗೂಬೆ?', 'Can’t you see, you owl?'],
    ['ಪಕ್ಕಕ್ ಹೋಗೋ ಲೇ, ನನ್ ಮಗನೇ!', 'Move over, you rascal!'],
    ['ತಲೆ ಕೆಟ್ಟಿದ್ಯಾ ನಿಂಗೆ?', 'Have you lost your mind?'],
    ['ಯಾವನೋ ನಿಂಗೆ ಲೈಸೆನ್ಸ್ ಕೊಟ್ಟಿದ್ದು?', 'Which fool gave you a licence?'],
    ['ಹಲ್ಕಾ ನನ್ ಮಗನೇ, ನೋಡ್ಕೊಂಡ್ ಓಡ್ಸೋ!', 'Watch where you’re riding, you scoundrel!'],
    ['ಲೇ ಯುಲು! ಮನೇಲಿ ಹೇಳ್ಬಿಟ್ ಬಂದಿದ್ಯಾ?', 'Oi, Yulu! Did you say your goodbyes at home?'],
    ['ಮುಚ್ಕೊಂಡ್ ಹೋಗೋ! ಬಂದ್ಬಿಟ್ಟ ದೊಡ್ಡ ಹೀರೋ!', 'Shut up and go! Here comes the big hero!'],
    ['ನನ್ ಆಟೋ ಮುಟ್ಬೇಡ ಲೋಫರ್!', 'Don’t touch my auto, you loafer!']],
  go:[
    ['ಸೈಡ್ ಬಿಡೋ! ನನ್ ಗಾಡೀಲಿ ಬ್ರೇಕ್ ಇಲ್ಲ!', 'Out of the way! My auto has no brakes!'],
    ['ಬಂದೆ ಕಣೋ, ತಪ್ಪಿಸ್ಕೋ ನೋಡೋಣ!', 'Here I come. Let’s see you dodge this!'],
    ['ಏಯ್ ಯುಲು! ಇವತ್ತು ಬಿಡಲ್ಲ ನಿನ್ನ!', 'Hey Yulu! You’re not getting away today!']],
  hit:[
    ['ಬೇವರ್ಸಿ! ಸಾಯಕ್ಕೆ ನನ್ ಗಾಡೀನೇ ಸಿಕ್ತಾ?', 'You bum! Couldn’t you find another auto to die under?'],
    ['ಥೂ ನಿನ್ ಮಖಕ್ಕಿಷ್ಟು! ಎದ್ ಹೋಗೋ!', 'Shame on your face! Get up and get lost!'],
    ['ಥೂ! ಬೆಳಗ್ಗೆ ಎದ್ದು ಯಾರ್ ಮುಖ ನೋಡಿದ್ನೋ!', 'Ugh! Whose face did I wake up to this morning?']],
  miss:[
    ['ತಪ್ಪಿಸ್ಕೊಂಡ್ಯಾ? ಮುಂದೆ ಸಿಗ್ತೀಯಾ ಬಾ!', 'Got away, did you? I’ll get you up ahead!'],
    ['ಬದುಕ್ಕೊಂಡೆ ಹೋಗೋ, ಗೂಬೆ!', 'You live. Now get lost, you owl!']]
};
/** founders outside the VC offices: a, r and t are three voices. A third entry is only for the voice, where it would misread the words. */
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
  [['a', 'What do you do?'], ['r', 'I’m a founder.'], ['a', 'And before that?'], ['r', 'Also founder. Smaller company, same flat.']]];
/** one person on the phone */
export const CALLS = [
  [['r', 'No, Amma. I did not lose my job. I am building in stealth mode.', 'No, Ummah. I did not lose my job. I am building in stealth mode.']],
  [['a', 'Bro, the deck has sixty slides. Slide one is just my face.']],
  [['r', 'Tell the landlord we are in a quiet period. And no, he cannot have equity.']],
  [['a', 'I’m in a meeting. With whom? With myself. It’s a solo founder thing.']]];
