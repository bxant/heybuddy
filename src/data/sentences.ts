/**
 * The talk board's ready-made sentences, and the replies that turn some of them into a short conversation.
 *
 * `signs` are ids from src/data/asl.ts in ASL order, which is often not the English order: time first ("Tomorrow we
 * play"), question words last ("Restroom where"), "you" last in a yes/no question ("Want play you"), and no signs for
 * "am", "is", "the" or "to". Only word signs with a clip. No sentence may need fingerspelling, or a headshake to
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
};

/** What the talk board lists. A sentence in no topic is only a reply. */
export const SENTENCE_TOPICS = [
  { id: 'greetings', title: 'Greetings', sentences: ['how-are-you', 'your-name', 'my-name', 'nice-to-meet-you', 'are-you-deaf', 'learning-sign', 'see-you-later'] },
  { id: 'asking', title: 'Asking', sentences: ['what-want', 'want-more', 'more-please', 'where-restroom', 'go-home', 'need-break', 'please-stop', 'dont-like-it'] },
  { id: 'feelings', title: 'Feelings', sentences: ['how-feel', 'happy', 'sad', 'angry', 'scared', 'tired', 'bored'] },
  { id: 'playing', title: 'Playing', sentences: ['want-play', 'want-outside', 'play-game', 'take-turns', 'again-please'] },
  { id: 'eating', title: 'Eating', sentences: ['are-you-hungry', 'what-eat', 'what-drink', 'eat-now'] },
  { id: 'help', title: 'Help', sentences: ['need-help', 'where-hurt', 'understand', 'slow-again'] },
];
