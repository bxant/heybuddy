import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { CardDeck } from '@/components/card-deck';
import { setDeckCard } from '@/components/flip-card';
import { Screen } from '@/components/screen';
import { setCardDeckCard } from '@/components/set-card';
import { UI } from '@/constants/theme';
import { DECK_MEDIA } from '@/data/card-media';
import { THEME_BY_ID } from '@/data/themes';
import { themeDeckId } from '@/lib/catalog';
import { playableCards } from '@/lib/my-sets';
import { PRACTICE_SET_ID, refOf, resolveSet } from '@/lib/practice';
import { useAppState } from '@/state/app-state';

export default function DeckScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getBuiltIn, getMySet, customSets } = useAppState();
  const builtIn = getBuiltIn(String(id));
  const mine = getMySet(String(id));

  if (builtIn) {
    return (
      <CardDeck
        title={builtIn.name}
        count={builtIn.cards.length}
        deckId={builtIn.id}
        shuffleId={builtIn.id}
        getCard={(i, w, h) => setDeckCard(builtIn.cards[i], builtIn.kind === 'alphabet' ? 'alphabet' : 'colors', w, h)}
        cardRef={(i) => ({ deck: themeDeckId(THEME_BY_ID[builtIn.themeId]), id: builtIn.cards[i].key })}
      />
    );
  }

  if (!mine) {
    return (
      <Screen title="Not found" actions={<BackButton />}>
        <Text style={styles.msg}>That set is not here any more.</Text>
      </Screen>
    );
  }

  // Cards the app no longer has, and empty cards of your own, are skipped.
  const cards = playableCards(resolveSet(mine, customSets).cards, DECK_MEDIA.asl);
  if (cards.length === 0) {
    return (
      <Screen title={mine.name} actions={<BackButton />}>
        <Text style={styles.msg}>This set has no cards yet.</Text>
        {mine.id !== PRACTICE_SET_ID ? (
          <BigButton label="✏️ Add cards" onPress={() => router.push(`/caregiver/${mine.id}`)} style={styles.button} />
        ) : null}
      </Screen>
    );
  }

  return (
    <CardDeck
      title={mine.name}
      count={cards.length}
      deckId={mine.id}
      shuffleId={mine.id}
      getCard={(i, w, h) => setCardDeckCard(cards[i], w, h)!}
      cardRef={(i) => refOf(cards[i])}
    />
  );
}

const styles = StyleSheet.create({
  msg: { color: UI.chalk, fontSize: 24 },
  button: { alignSelf: 'flex-start' },
});
