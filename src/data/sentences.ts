/**
 * The talk board's ready-made sentences, and the replies that turn some of them into a short conversation.
 *
 * `signs` are ids from src/data/asl.ts in ASL order, which is often not the English order: time first ("Tomorrow we
 * play"), question words last ("Restroom where", "Me can help you how"), "you" last in a yes/no question ("Want play
 * you"), "can" before the person in a "Can I" question, after the thing it is about ("Cookie can me have"), and no signs
 * for "am", "is", "the" or "to". Only word signs with a clip. No sentence may need fingerspelling, or a headshake to
 * mean "not": the clips show neither. tests/sentences.test.ts checks what can be checked; a fluent signer has not
 * reviewed the sentences yet (docs/HELP-WANTED.md).
 */
export type Sentence = {
  english: string;
  signs: string[];
  /** Ids of 2 to 4 sentences the other person could answer with. An exchange is at most 4 sentences long. */
  replies?: string[];
};

export const SENTENCES: Record<string, Sentence> = {
  // Meeting people
  'how-are-you': { english: 'Hello, how are you?', signs: ['hello', 'how', 'you'], replies: ['good-how-you', 'fine-thanks', 'tired'] },
  'good-how-you': { english: "I'm good. How are you?", signs: ['me', 'good', 'how', 'you'], replies: ['fine-thanks', 'tired'] },
  'fine-thanks': { english: "I'm fine, thank you.", signs: ['me', 'fine', 'thank-you'] },
  'your-name': { english: "What's your name?", signs: ['you', 'name', 'what'], replies: ['my-name', 'slow-again'] },
  'my-name': { english: 'My name is… (now spell your name)', signs: ['my', 'name'], replies: ['nice-to-meet-you', 'slow-again'] },
  'nice-to-meet-you': { english: 'Nice to meet you.', signs: ['nice', 'meet', 'you'] },
  'are-you-deaf': { english: 'Are you Deaf?', signs: ['deaf', 'you'], replies: ['yes-deaf', 'learning-sign'] },
  'yes-deaf': { english: "Yes, I'm Deaf.", signs: ['yes', 'me', 'deaf'] },
  'learning-sign': { english: "I'm learning to sign.", signs: ['me', 'learn', 'sign'] },
  'see-you-later': { english: 'See you later.', signs: ['see', 'you', 'later'] },

  // Asking for things
  'what-want': { english: 'What do you want?', signs: ['you', 'want', 'what'], replies: ['want-water', 'go-outside', 'go-home'] },
  'want-water': { english: 'I want water.', signs: ['me', 'want', 'water'] },
  'go-outside': { english: 'I want to go outside.', signs: ['me', 'want', 'go', 'outside'] },
  'go-home': { english: 'I want to go home.', signs: ['me', 'want', 'go', 'home'] },
  'want-more': { english: 'Do you want more?', signs: ['want', 'more', 'you'], replies: ['yes-please', 'no-thanks', 'full'] },
  'more-please': { english: 'I want more, please.', signs: ['me', 'want', 'more', 'please'] },
  'yes-please': { english: 'Yes, please.', signs: ['yes', 'please'] },
  'no-thanks': { english: 'No, thank you.', signs: ['no', 'thank-you'] },
  'where-restroom': { english: "Where's the restroom?", signs: ['restroom', 'where'], replies: ['restroom-here', 'dont-know', 'help-you'] },
  'restroom-here': { english: 'The restroom is here.', signs: ['restroom', 'here'] },
  'dont-know': { english: "I don't know.", signs: ['me', 'dont-know'] },
  'need-break': { english: 'I need a break.', signs: ['me', 'need', 'break-time'] },
  'please-stop': { english: 'Please stop.', signs: ['stop', 'please'] },
  'dont-like-it': { english: "I don't like it.", signs: ['me', 'dont-like'] },

  // Feelings
  'how-feel': { english: 'How do you feel?', signs: ['you', 'feel', 'how'], replies: ['happy', 'sad', 'angry', 'scared'] },
  happy: { english: 'I feel happy.', signs: ['me', 'feel', 'happy'] },
  sad: { english: 'I feel sad.', signs: ['me', 'feel', 'sad'], replies: ['want-hug', 'help-you'] },
  angry: { english: 'I feel angry.', signs: ['me', 'feel', 'angry'], replies: ['what-wrong', 'help-you'] },
  scared: { english: "I'm scared.", signs: ['me', 'scared'], replies: ['you-safe', 'want-hug', 'help-you'] },
  tired: { english: "I'm tired.", signs: ['me', 'tired'] },
  bored: { english: "I'm bored.", signs: ['me', 'bored'], replies: ['want-play', 'want-outside'] },
  'want-hug': { english: 'Do you want a hug?', signs: ['want', 'hug', 'you'], replies: ['yes-please', 'no-thanks'] },
  'what-wrong': { english: "What's wrong?", signs: ['wrong', 'what'], replies: ['tired', 'need-break', 'dont-know'] },
  'you-safe': { english: "You're safe.", signs: ['you', 'safe'] },
  'help-you': { english: "I'll help you.", signs: ['me', 'help', 'you'] },

  // Playing
  'want-play': { english: 'Do you want to play?', signs: ['want', 'play', 'you'], replies: ['yes-play', 'play-tomorrow', 'no-thanks'] },
  'yes-play': { english: 'Yes, I want to play.', signs: ['yes', 'me', 'want', 'play'], replies: ['play-game', 'go-outside'] },
  'play-tomorrow': { english: "Let's play tomorrow.", signs: ['tomorrow', 'we', 'play'] },
  'play-game': { english: "Let's play a game.", signs: ['we', 'play', 'game'] },
  'want-outside': { english: 'Do you want to go outside?', signs: ['want', 'go', 'outside', 'you'], replies: ['yes-please', 'no-thanks'] },
  'take-turns': { english: "Let's take turns.", signs: ['we', 'take-turns'] },
  'again-please': { english: 'Again, please!', signs: ['again', 'please'] },

  // Eating
  'are-you-hungry': { english: 'Are you hungry?', signs: ['hungry', 'you'], replies: ['yes-hungry', 'full'] },
  'yes-hungry': { english: "Yes, I'm hungry.", signs: ['yes', 'me', 'hungry'], replies: ['what-eat', 'eat-now'] },
  full: { english: "I'm full.", signs: ['me', 'full'] },
  'what-eat': { english: 'What do you want to eat?', signs: ['you', 'want', 'eat', 'what'], replies: ['want-sandwich', 'want-apple'] },
  'eat-now': { english: "Let's eat now.", signs: ['now', 'we', 'eat'] },
  'want-sandwich': { english: 'I want a sandwich.', signs: ['me', 'want', 'sandwich'] },
  'want-apple': { english: 'I want an apple.', signs: ['me', 'want', 'apple'] },
  'what-drink': { english: 'What do you want to drink?', signs: ['you', 'want', 'drink', 'what'], replies: ['want-water', 'want-milk'] },
  'want-milk': { english: 'I want milk.', signs: ['me', 'want', 'milk'] },

  // Help
  'need-help': { english: 'I need help.', signs: ['me', 'need', 'help'], replies: ['what-need', 'help-you'] },
  'what-need': { english: 'What do you need?', signs: ['you', 'need', 'what'], replies: ['need-restroom', 'need-break'] },
  'need-restroom': { english: 'I need the restroom.', signs: ['me', 'need', 'restroom'] },
  'where-hurt': { english: 'Where does it hurt?', signs: ['hurt', 'where'], replies: ['stomach-hurts', 'headache'] },
  'stomach-hurts': { english: 'My stomach hurts.', signs: ['my', 'stomach', 'hurt'] },
  headache: { english: 'I have a headache.', signs: ['me', 'have', 'headache'] },
  understand: { english: 'Do you understand?', signs: ['understand', 'you'], replies: ['yes-understand', 'slow-again'] },
  'yes-understand': { english: 'Yes, I understand.', signs: ['yes', 'me', 'understand'] },
  'slow-again': { english: 'Please sign it again, slowly.', signs: ['again', 'sign', 'slow', 'please'] },

  // I want
  'i-want-play': { english: 'I want to play.', signs: ['me', 'want', 'play'], replies: ['play-game', 'play-tomorrow'] },
  'i-want-draw': { english: 'I want to draw.', signs: ['me', 'want', 'draw'] },
  'i-want-read': { english: 'I want to read a book.', signs: ['me', 'want', 'read', 'book'] },
  'i-want-watch-tv': { english: 'I want to watch TV.', signs: ['me', 'want', 'watch', 'tv'] },
  'i-want-music': { english: 'I want to listen to music.', signs: ['me', 'want', 'listen', 'music'] },
  'i-want-hug': { english: 'I want a hug.', signs: ['me', 'want', 'hug'] },
  'i-want-go-with-you': { english: 'I want to go with you.', signs: ['me', 'want', 'go', 'with', 'you'] },

  // I need
  'need-quiet': { english: 'I need quiet.', signs: ['me', 'need', 'quiet'] },
  'need-alone': { english: 'I need to be alone.', signs: ['me', 'need', 'alone'] },
  'need-more-time': { english: 'I need more time.', signs: ['me', 'need', 'more', 'time'] },
  'need-sleep': { english: 'I need to sleep.', signs: ['me', 'need', 'sleep'] },
  'need-wash-hands': { english: 'I need to wash my hands.', signs: ['me', 'need', 'wash-hands'] },
  'need-change-clothes': { english: 'I need to change my clothes.', signs: ['me', 'need', 'change', 'clothes'] },
  'need-coat': { english: 'I need my coat.', signs: ['me', 'need', 'my', 'coat'] },
  'need-glasses': { english: 'I need my glasses.', signs: ['me', 'need', 'my', 'glasses'] },
  'need-medicine': { english: 'I need medicine.', signs: ['me', 'need', 'medicine'], replies: ['where-hurt', 'help-you'] },
  'need-doctor': { english: 'I need a doctor.', signs: ['me', 'need', 'doctor'], replies: ['where-hurt', 'help-you'] },

  // Can I
  'can-play': { english: 'Can I play?', signs: ['can', 'me', 'play'], replies: ['yes-can', 'can-later', 'play-tomorrow'] },
  'can-go-outside': { english: 'Can I go outside?', signs: ['can', 'me', 'go', 'outside'], replies: ['yes-can', 'can-later', 'you-need-coat'] },
  'can-go-home': { english: 'Can I go home?', signs: ['can', 'me', 'go', 'home'], replies: ['yes-can', 'home-soon'] },
  'can-stop': { english: 'Can I stop now?', signs: ['now', 'can', 'me', 'stop'], replies: ['yes-can', 'need-break-you'] },
  'can-have-more': { english: 'Can I have more?', signs: ['can', 'me', 'have', 'more'], replies: ['yes-can', 'can-later'] },
  'can-have-cookie': { english: 'Can I have a cookie?', signs: ['cookie', 'can', 'me', 'have'], replies: ['yes-can', 'can-later', 'no-cant'] },
  'can-play-computer': { english: 'Can I play on the computer?', signs: ['computer', 'can', 'me', 'play'], replies: ['yes-can', 'can-later', 'no-cant'] },
  'can-watch-tv': { english: 'Can I watch TV?', signs: ['tv', 'can', 'me', 'watch'], replies: ['yes-can', 'can-later', 'no-cant'] },
  'can-use-phone': { english: 'Can I use your phone?', signs: ['your', 'phone', 'can', 'me', 'use'], replies: ['yes-can', 'can-later', 'no-cant'] },
  'can-sit-here': { english: 'Can I sit here?', signs: ['can', 'me', 'sit', 'here'], replies: ['yes-can', 'no-cant'] },
  'can-go-with-you': { english: 'Can I go with you?', signs: ['can', 'me', 'go', 'with', 'you'], replies: ['yes-can', 'no-cant'] },
  'can-ask-question': { english: 'Can I ask a question?', signs: ['can', 'me', 'ask', 'question'], replies: ['yes-can', 'please-wait'] },
  'can-help-you': { english: 'Can I help you?', signs: ['can', 'me', 'help', 'you'], replies: ['yes-please', 'no-thanks'] },
  'yes-can': { english: 'Yes, you can.', signs: ['yes', 'you', 'can'] },
  'no-cant': { english: "No, you can't.", signs: ['no', 'you', 'cant'] },
  'can-later': { english: 'You can later.', signs: ['later', 'you', 'can'] },
  'please-wait': { english: 'Please wait.', signs: ['wait', 'please'] },
  'home-soon': { english: "We're going home soon.", signs: ['soon', 'we', 'go', 'home'] },
  'you-need-coat': { english: 'You need a coat.', signs: ['you', 'need', 'coat'] },
  'need-break-you': { english: 'Do you need a break?', signs: ['need', 'break-time', 'you'], replies: ['yes-please', 'no-thanks'] },

  // How can I
  'how-help-you': { english: 'How can I help you?', signs: ['me', 'can', 'help', 'you', 'how'], replies: ['need-quiet', 'need-break', 'i-want-hug', 'dont-know'] },
  'how-ask-help': { english: 'How can I ask for help?', signs: ['me', 'can', 'ask', 'help', 'how'], replies: ['can-sign-help', 'help-you'] },
  'how-feel-safe': { english: 'How can I feel safe?', signs: ['me', 'can', 'feel', 'safe', 'how'], replies: ['want-hug', 'need-break-you', 'help-you'] },
  'how-feel-better': { english: 'How can I feel better?', signs: ['me', 'can', 'feel', 'better', 'how'], replies: ['you-can-rest', 'want-hug', 'help-you'] },
  'how-go-home': { english: 'How can I go home?', signs: ['me', 'can', 'go', 'home', 'how'], replies: ['drive-home', 'walk-home'] },
  'how-play-game': { english: 'How can I play the game?', signs: ['game', 'me', 'can', 'play', 'how'], replies: ['help-you', 'take-turns'] },
  'how-meet-friends': { english: 'How can I meet friends?', signs: ['friend', 'me', 'can', 'meet', 'how'], replies: ['play-with-me', 'friends-school'] },
  'how-learn-sign': { english: 'How can I learn to sign?', signs: ['me', 'can', 'learn', 'sign', 'how'], replies: ['learn-with-me', 'sign-every-day'] },
  'how-draw-cat': { english: 'How can I draw a cat?', signs: ['cat', 'me', 'can', 'draw', 'how'], replies: ['look-picture', 'help-you'] },
  'how-make-sandwich': { english: 'How can I make a sandwich?', signs: ['sandwich', 'me', 'can', 'make', 'how'], replies: ['look-picture', 'help-you'] },
  'how-find-book': { english: 'How can I find a book?', signs: ['book', 'me', 'can', 'find', 'how'], replies: ['go-library', 'help-you'] },
  'can-sign-help': { english: 'You can sign “help”.', signs: ['you', 'can', 'sign', 'help'] },
  'you-can-rest': { english: 'You can rest.', signs: ['you', 'can', 'rest'] },
  'drive-home': { english: 'We can drive home.', signs: ['we', 'can', 'drive', 'home'] },
  'walk-home': { english: 'We can walk home.', signs: ['we', 'can', 'walk', 'home'] },
  'play-with-me': { english: 'You can play with me.', signs: ['you', 'can', 'play', 'with', 'me'] },
  'friends-school': { english: 'You can meet friends at school.', signs: ['school', 'you', 'can', 'meet', 'friend'] },
  'learn-with-me': { english: 'You can learn with me.', signs: ['you', 'can', 'learn', 'with', 'me'] },
  'sign-every-day': { english: "Let's sign every day.", signs: ['every-day', 'we', 'sign'] },
  'look-picture': { english: 'You can look at a picture.', signs: ['picture', 'you', 'can', 'look'] },
  'go-library': { english: 'You can go to the library.', signs: ['library', 'you', 'can', 'go'] },
};

/** What the talk board lists. A sentence in no topic is only a reply. */
export const SENTENCE_TOPICS = [
  { id: 'i-want', title: 'I want', sentences: ['i-want-play', 'want-water', 'want-milk', 'want-sandwich', 'want-apple', 'more-please', 'go-outside', 'go-home', 'i-want-draw', 'i-want-read', 'i-want-watch-tv', 'i-want-music', 'i-want-hug', 'i-want-go-with-you'] },
  { id: 'i-need', title: 'I need', sentences: ['need-help', 'need-restroom', 'need-break', 'need-quiet', 'need-alone', 'need-more-time', 'need-sleep', 'need-wash-hands', 'need-change-clothes', 'need-coat', 'need-glasses', 'need-medicine', 'need-doctor'] },
  { id: 'can-i', title: 'Can I', sentences: ['can-play', 'can-go-outside', 'can-go-home', 'can-stop', 'can-have-more', 'can-have-cookie', 'can-play-computer', 'can-watch-tv', 'can-use-phone', 'can-sit-here', 'can-go-with-you', 'can-ask-question', 'can-help-you'] },
  { id: 'how-can-i', title: 'How can I', sentences: ['how-help-you', 'how-ask-help', 'how-feel-safe', 'how-feel-better', 'how-go-home', 'how-play-game', 'how-meet-friends', 'how-learn-sign', 'how-draw-cat', 'how-make-sandwich', 'how-find-book'] },
  { id: 'greetings', title: 'Greetings', sentences: ['how-are-you', 'your-name', 'my-name', 'nice-to-meet-you', 'are-you-deaf', 'learning-sign', 'see-you-later'] },
  { id: 'asking', title: 'Asking', sentences: ['what-want', 'want-more', 'where-restroom', 'please-stop', 'please-wait', 'dont-like-it'] },
  { id: 'feelings', title: 'Feelings', sentences: ['how-feel', 'happy', 'sad', 'angry', 'scared', 'tired', 'bored'] },
  { id: 'playing', title: 'Playing', sentences: ['want-play', 'want-outside', 'play-game', 'take-turns', 'again-please'] },
  { id: 'eating', title: 'Eating', sentences: ['are-you-hungry', 'what-eat', 'what-drink', 'eat-now'] },
  { id: 'help', title: 'Help', sentences: ['what-wrong', 'what-need', 'help-you', 'where-hurt', 'understand', 'slow-again'] },
];
