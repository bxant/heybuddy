import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { BackButton } from '@/components/back-button';
import { pictureCard } from '@/components/built-in-cards';
import { CardDeck } from '@/components/card-deck';
import { Screen } from '@/components/screen';
import { UI } from '@/constants/theme';
import { isFlashcardDeckId, PICTURE_DECKS } from '@/lib/picture-decks';

export default function PictureDeckScreen() {
  const { deck: deckParam } = useLocalSearchParams<{ deck: string }>();
  const id = String(deckParam);
  if (!isFlashcardDeckId(id)) {
    return (
      <Screen title="Not found" actions={<BackButton />}>
        <Text style={styles.msg}>That deck is not here.</Text>
      </Screen>
    );
  }
  const deck = PICTURE_DECKS[id];
  return (
    <CardDeck
      title={deck.title}
      count={deck.cards.length}
      deckId={deck.id}
      shuffleId={deck.id}
      getCard={(i, w, h) => pictureCard(deck, deck.cards[i], w, h)}
      handIds={deck.kind === 'asl' ? deck.cards.map((c) => c.id) : undefined}
      cardRef={(i) => ({ deck: deck.id, id: deck.cards[i].id })}
    />
  );
}

const styles = StyleSheet.create({
  msg: { color: UI.chalk, fontSize: 24 },
});
