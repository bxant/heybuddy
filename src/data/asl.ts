/**
 * American Sign Language (ASL) cards.
 *
 * Words and order live here; each card's sign picture comes from its deck's media manifest
 * (assets/cards/<deck id>/manifest.ts). A card whose sign has no acceptable licensed picture yet shows a
 * clearly marked "Photo coming soon" placeholder until a real photo is dropped in (docs/REPLACING-IMAGES.md).
 */

export type SignCard = {
  /** Stable id, also the key in the deck's media manifest. */
  id: string;
  /** English word, shown on the back. */
  word: string;
  /** Optional small picture of the thing, shown under the word on the back (a bundled emoji). */
  emoji?: string;
};

/** The first five signs of the ASL deck, in this order. */
export const ASL_STARTER: SignCard[] = [
  { id: 'hungry', word: 'Hungry', emoji: '🍽️' },
  { id: 'sleepy', word: 'Sleepy', emoji: '😴' },
  { id: 'shower', word: 'Shower', emoji: '🚿' },
  { id: 'restroom', word: 'Restroom', emoji: '🚻' },
  { id: 'water', word: 'Water', emoji: '💧' },
];

/** About 50 everyday signs that follow the first five: greetings, needs, feelings, people, questions. */
export const ASL_ESSENTIALS: SignCard[] = [
  // Greetings and manners
  { id: 'hello', word: 'Hello', emoji: '👋' },
  { id: 'goodbye', word: 'Goodbye', emoji: '👋' },
  { id: 'i-love-you', word: 'I love you', emoji: '❤️' },
  { id: 'name', word: 'Name' },
  { id: 'nice', word: 'Nice' },
  { id: 'sorry', word: 'Sorry' },
  // Needs and requests
  { id: 'more', word: 'More' },
  { id: 'help', word: 'Help' },
  { id: 'stop', word: 'Stop', emoji: '🛑' },
  { id: 'please', word: 'Please' },
  { id: 'thank-you', word: 'Thank you' },
  { id: 'all-done', word: 'All done' },
  { id: 'yes', word: 'Yes' },
  { id: 'no', word: 'No' },
  { id: 'want', word: 'Want' },
  { id: 'eat', word: 'Eat', emoji: '🍽️' },
  { id: 'drink', word: 'Drink', emoji: '🥤' },
  { id: 'food', word: 'Food', emoji: '🍎' },
  { id: 'milk', word: 'Milk', emoji: '🥛' },
  { id: 'play', word: 'Play', emoji: '🧸' },
  { id: 'wait', word: 'Wait' },
  { id: 'go', word: 'Go' },
  { id: 'sit', word: 'Sit', emoji: '🪑' },
  { id: 'stand', word: 'Stand' },
  { id: 'slow', word: 'Slow', emoji: '🐢' },
  // Feelings
  { id: 'happy', word: 'Happy', emoji: '😊' },
  { id: 'sad', word: 'Sad', emoji: '😢' },
  { id: 'angry', word: 'Angry', emoji: '😠' },
  { id: 'tired', word: 'Tired', emoji: '😩' },
  { id: 'scared', word: 'Scared', emoji: '😨' },
  { id: 'good', word: 'Good' },
  { id: 'bad', word: 'Bad' },
  { id: 'like', word: 'Like' },
  { id: 'dont-like', word: "Don't like" },
  { id: 'ok', word: 'OK' },
  // People
  { id: 'me', word: 'Me' },
  { id: 'you', word: 'You' },
  { id: 'my', word: 'My' },
  { id: 'mom', word: 'Mom', emoji: '👩' },
  { id: 'dad', word: 'Dad', emoji: '👨' },
  { id: 'friend', word: 'Friend', emoji: '🧑‍🤝‍🧑' },
  // Questions
  { id: 'what', word: 'What' },
  { id: 'where', word: 'Where' },
  { id: 'who', word: 'Who' },
  { id: 'why', word: 'Why' },
  { id: 'how', word: 'How' },
  // Thinking
  { id: 'understand', word: 'Understand' },
  { id: 'dont-understand', word: "Don't understand" },
  { id: 'dont-know', word: "Don't know" },
  // Colors
  { id: 'red', word: 'Red', emoji: '🔴' },
  { id: 'yellow', word: 'Yellow', emoji: '🟡' },
];

/** The one ASL deck: the first five signs, then the everyday signs. */
export const ASL_SIGNS: SignCard[] = [...ASL_STARTER, ...ASL_ESSENTIALS];
