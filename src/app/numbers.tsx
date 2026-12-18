import { numberCard } from '@/components/built-in-cards';
import { CardDeck } from '@/components/card-deck';
import { numberCards } from '@/lib/numbers';

const CARDS = numberCards();

export default function NumbersScreen() {
  return (
    <CardDeck
      title="Numbers"
      count={CARDS.length}
      deckId="numbers"
      shuffleId="numbers"
      getCard={(i, w, h) => numberCard(CARDS[i], w, h)}
      cardRef={(i) => ({ deck: 'numbers', id: String(CARDS[i].n) })}
    />
  );
}
