import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { catalogDeckCard } from '@/components/built-in-cards';
import { ClipPlayback } from '@/components/clip-view';
import { PlayClipButton } from '@/components/deck-controls';
import { Flipper } from '@/components/flipper';
import { CatalogThumb } from '@/components/set-card';
import { TAP, UI } from '@/constants/theme';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { CATALOG, catalogDeck, searchCatalog, type CatalogCard } from '@/lib/catalog';

const PREVIEW = 260;
const THUMB = 72;
const keyOf = (c: CatalogCard) => `${c.deck}/${c.id}`;

/** A built-in card at small size, as it plays: tap to flip. */
function CardPreview({ card }: { card: CatalogCard }) {
  const reduceMotion = useReduceMotion();
  const [flipped, setFlipped] = useState(false);
  const [requests, setRequests] = useState(0);
  const face = catalogDeckCard(card, PREVIEW, PREVIEW);
  const showing = flipped === (face.clipSide === 'back');
  return (
    <View>
      <ClipPlayback value={{ showing, reduceMotion, requests }}>
        <Flipper
          flipped={flipped}
          reduceMotion={reduceMotion}
          width={PREVIEW}
          height={PREVIEW}
          label={`Preview. ${flipped ? face.backLabel : face.frontLabel}`}
          onPress={() => setFlipped(!flipped)}
          front={face.front}
          back={face.back}
          frontBackground={face.frontBackground}
          backBackground={face.backBackground}
        />
      </ClipPlayback>
      {face.clipSide && reduceMotion && showing ? (
        <PlayClipButton style={styles.play} onPress={() => setRequests((n) => n + 1)} />
      ) : null}
    </View>
  );
}

/** Browse the app's decks or search all of them, look at a card, and add one card, several, or a whole deck. */
export function DeckPicker({ onAdd }: { onAdd: (cards: CatalogCard[]) => void }) {
  const [deckId, setDeckId] = useState<string | undefined>();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [looking, setLooking] = useState<CatalogCard | null>(null);
  const [notice, setNotice] = useState('');
  const deck = deckId ? catalogDeck(deckId) : undefined;
  const results = deck || query.trim() ? searchCatalog(query, deckId) : [];
  const all = new Map(CATALOG.flatMap((d) => d.cards.map((c) => [keyOf(c), c] as const)));

  const add = (cards: CatalogCard[]) => {
    onAdd(cards);
    setPicked([]);
    setNotice(cards.length === 1 ? `Added “${cards[0].label}”.` : `Added ${cards.length} cards.`);
  };
  const toggle = (c: CatalogCard) => {
    setNotice('');
    setLooking(c);
    setPicked((p) => (p.includes(keyOf(c)) ? p.filter((k) => k !== keyOf(c)) : [...p, keyOf(c)]));
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>1. Choose a deck, or search them all</Text>
      <View style={styles.row}>
        {CATALOG.map((d) => (
          <BigButton
            key={d.id}
            variant="quiet"
            label={d.title}
            accessibilityLabel={`Deck: ${d.title}, ${d.cards.length} cards`}
            selected={d.id === deckId}
            onPress={() => {
              setDeckId(d.id === deckId ? undefined : d.id);
              setQuery('');
            }}
          />
        ))}
      </View>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={deck ? `Search ${deck.title}` : 'Search every deck'}
        placeholderTextColor={UI.inkSoft}
        accessibilityLabel="Search cards"
        autoCorrect={false}
        style={styles.input}
      />

      {looking ? (
        <View style={styles.looking}>
          <CardPreview key={keyOf(looking)} card={looking} />
          <Text style={styles.label}>Tap the card to flip it.</Text>
        </View>
      ) : null}

      <Text style={styles.label}>2. Tap cards to choose them</Text>
      {deck || query.trim() ? null : <Text style={styles.label}>Choose a deck above, or type to search.</Text>}
      {(deck || query.trim()) && results.length === 0 ? <Text style={styles.label}>No cards found.</Text> : null}
      <View style={styles.grid}>
        {results.map((c) => {
          const on = picked.includes(keyOf(c));
          return (
            <Pressable
              key={keyOf(c)}
              accessibilityRole="checkbox"
              accessibilityLabel={`${c.label}${deck ? '' : `, ${catalogDeck(c.deck)?.title}`}`}
              accessibilityState={{ checked: on }}
              onPress={() => toggle(c)}
              style={[styles.item, on && styles.itemOn]}>
              <CatalogThumb card={c} size={THUMB} />
              <Text style={styles.itemName} numberOfLines={2}>
                {c.label}
              </Text>
              {on ? <Text style={styles.tick}>✓</Text> : null}
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.row, styles.actions]}>
        <BigButton
          label={picked.length === 1 ? '➕ Add 1 card' : `➕ Add ${picked.length} cards`}
          disabled={picked.length === 0}
          onPress={() => add(picked.map((k) => all.get(k)!).filter(Boolean))}
        />
        {deck ? (
          <BigButton
            variant="quiet"
            label={`➕ Add the whole deck (${deck.cards.length})`}
            accessibilityLabel={`Add the whole ${deck.title} deck, ${deck.cards.length} cards`}
            onPress={() => add(deck.cards)}
          />
        ) : null}
      </View>
      {notice ? (
        <Text style={styles.notice} accessibilityLiveRegion="polite">
          {notice}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  label: { color: UI.chalkDim, fontSize: 18 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actions: { paddingTop: 6 },
  input: {
    minHeight: TAP,
    backgroundColor: UI.paper,
    color: UI.ink,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 22,
  },
  looking: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 },
  play: { position: 'absolute', top: 8, right: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  // The clear border keeps every item the same size when a chosen one gets its ring.
  item: {
    width: THUMB + 52,
    minHeight: TAP,
    alignItems: 'center',
    gap: 4,
    padding: 6,
    borderRadius: 14,
    borderWidth: 4,
    borderColor: 'transparent',
    backgroundColor: UI.raised,
  },
  itemOn: { borderColor: UI.accent },
  itemName: { color: UI.chalk, fontSize: 16, textAlign: 'center' },
  tick: {
    position: 'absolute',
    top: 2,
    right: 6,
    color: UI.ink,
    backgroundColor: UI.accent,
    borderRadius: 12,
    width: 24,
    height: 24,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
    overflow: 'hidden',
  },
  notice: { color: UI.accent, fontSize: 20 },
});
