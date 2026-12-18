import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { DeckPicker } from '@/components/deck-picker';
import { OwnCardEditor } from '@/components/own-card-editor';
import { PictureEditor } from '@/components/picture-editor';
import { Screen } from '@/components/screen';
import { CardThumb, describeCard } from '@/components/set-card';
import { CHALK_FONT, TAP, UI } from '@/constants/theme';
import { addFromDecks, isBlank, moveCard, newOwnCard } from '@/lib/my-sets';
import { PRACTICE_SET_ID } from '@/lib/practice';
import type { MySet, SetCard } from '@/lib/types';
import { useAppState } from '@/state/app-state';

/** What the editor is showing: the set's cards, the built-in deck browser, or one card. */
type View_ = { at: 'list' } | { at: 'add' } | { at: 'edit'; key: string };

export default function EditSet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getMySet, upsertSet } = useAppState();
  const set = getMySet(String(id));
  const [view, setView] = useState<View_>({ at: 'list' });
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  if (!set || set.id === PRACTICE_SET_ID) return <Redirect href="/caregiver" />;

  const save = (next: MySet) => void upsertSet(next);
  const saveCards = (cards: SetCard[]) => save({ ...set, cards });
  const updateCard = (next: SetCard) => saveCards(set.cards.map((c) => (c.key === next.key ? next : c)));
  const remove = (key: string) => saveCards(set.cards.filter((c) => c.key !== key));
  const backToList = () => {
    // A new card of your own that was left empty is dropped.
    const editing = view.at === 'edit' ? set.cards.find((c) => c.key === view.key) : undefined;
    if (editing && isBlank(editing)) remove(editing.key);
    setView({ at: 'list' });
  };
  const done = <BigButton label="✓ Done" accessibilityLabel="Done: back to the list of cards" onPress={backToList} />;

  if (view.at === 'add') {
    return (
      <Screen title="Add cards from the app" actions={done}>
        <View style={styles.panel}>
          <DeckPicker onAdd={(cards) => save(addFromDecks(set, cards))} />
        </View>
      </Screen>
    );
  }

  if (view.at === 'edit') {
    const card = set.cards.find((c) => c.key === view.key);
    if (card?.type === 'own') {
      return (
        <Screen title="Your card" actions={done}>
          <OwnCardEditor
            card={card}
            onChange={(next) => updateCard({ ...next, type: 'own' })}
            onDelete={() => {
              remove(card.key);
              setView({ at: 'list' });
            }}
          />
        </Screen>
      );
    }
    if (card?.type === 'letter' || card?.type === 'color') {
      return (
        <Screen title={card.type === 'letter' ? `Letter ${card.card.key}` : 'Color card'} actions={done}>
          <View style={styles.panel}>
            <Text style={styles.label}>
              {card.type === 'letter' ? 'Word (the back shows each picture’s label)' : 'Color name'}
            </Text>
            <TextInput
              value={card.card.word}
              onChangeText={(word) => updateCard({ ...card, card: { ...card.card, word } })}
              accessibilityLabel="Word"
              style={styles.input}
            />
            <PictureEditor card={card.card} onChange={(next) => updateCard({ ...card, card: next })} labels />
          </View>
        </Screen>
      );
    }
  }

  return (
    <Screen title={`Edit: ${set.name}`} actions={<BackButton />}>
      <View style={styles.panel}>
        <Text style={styles.label}>Set name</Text>
        <TextInput value={set.name} onChangeText={(name) => save({ ...set, name })} accessibilityLabel="Set name" style={styles.input} />
        <Text style={styles.label}>Changes save automatically.</Text>
      </View>

      <View style={styles.panel}>
        <Text style={styles.h2} accessibilityRole="header">
          Cards ({set.cards.length})
        </Text>
        <View style={styles.row}>
          <BigButton label="➕ Add from decks" accessibilityLabel="Add cards from the app’s decks" onPress={() => setView({ at: 'add' })} />
          <BigButton
            label="✏️ Make a card"
            accessibilityLabel="Make your own card"
            onPress={() => {
              const card = newOwnCard();
              saveCards([...set.cards, card]);
              setView({ at: 'edit', key: card.key });
            }}
          />
          {set.cards.length > 0 ? (
            <BigButton variant="quiet" label="▶ Play this set" onPress={() => router.push(`/deck/${set.id}`)} />
          ) : null}
        </View>
        {set.cards.length === 0 ? (
          <Text style={styles.label}>No cards yet. Add cards from the app’s decks, make your own, or both.</Text>
        ) : null}
        {set.cards.map((c, i) => {
          const about = describeCard(c);
          const name = about.title;
          return (
            <View key={c.key} style={styles.cardRow}>
              <View style={styles.cardInfo}>
                <Text style={styles.num}>{i + 1}</Text>
                <CardThumb card={c} size={56} />
                <View style={styles.cardText}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {name}
                  </Text>
                  <Text style={styles.label}>{about.from}</Text>
                  {about.problem ? <Text style={styles.problem}>⚠ {about.problem}</Text> : null}
                </View>
              </View>
              <View style={styles.controls}>
                <BigButton variant="quiet" label="↑" accessibilityLabel={`Move ${name} up`} disabled={i === 0} onPress={() => saveCards(moveCard(set.cards, c.key, -1))} />
                <BigButton
                  variant="quiet"
                  label="↓"
                  accessibilityLabel={`Move ${name} down`}
                  disabled={i === set.cards.length - 1}
                  onPress={() => saveCards(moveCard(set.cards, c.key, 1))}
                />
                {about.editable ? (
                  <BigButton variant="quiet" label="Edit" accessibilityLabel={`Edit ${name}`} onPress={() => setView({ at: 'edit', key: c.key })} />
                ) : null}
                {confirmRemove === c.key ? (
                  <>
                    <BigButton variant="danger" label="Remove" accessibilityLabel={`Confirm: remove ${name}`} onPress={() => remove(c.key)} />
                    <BigButton variant="quiet" label="Keep" accessibilityLabel={`Keep ${name}`} onPress={() => setConfirmRemove(null)} />
                  </>
                ) : (
                  <BigButton variant="quiet" label="✕" accessibilityLabel={`Remove ${name}`} onPress={() => setConfirmRemove(c.key)} />
                )}
              </View>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: UI.board, borderRadius: 20, padding: 20, gap: 14 },
  h2: { fontFamily: CHALK_FONT, fontSize: 32, color: UI.chalk },
  label: { color: UI.chalkDim, fontSize: 18 },
  problem: { color: UI.accent, fontSize: 18 },
  input: {
    minHeight: TAP,
    backgroundColor: UI.paper,
    color: UI.ink,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 22,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: UI.raised,
    borderRadius: 16,
    padding: 8,
  },
  cardInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flexGrow: 1, flexShrink: 1, flexBasis: 240, minWidth: 0 },
  cardText: { flex: 1, minWidth: 0 },
  num: { color: UI.chalkDim, fontSize: 18, minWidth: 24, textAlign: 'right' },
  cardTitle: { color: UI.chalk, fontSize: 22, fontWeight: '700' },
  controls: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginLeft: 'auto' },
});
