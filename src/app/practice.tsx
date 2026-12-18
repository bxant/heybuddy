import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { Screen } from '@/components/screen';
import { CardThumb, describeCard } from '@/components/set-card';
import { CHALK_FONT, UI } from '@/constants/theme';
import { PRACTICE_SET_ID, practiceGroups, practiceSet, type PracticeGroup } from '@/lib/practice';
import { useAppState } from '@/state/app-state';

/** For the adult: the cards noted as needing practice for the current learner. */
export default function NeedsPractice() {
  const { profile, practice, clearPractice, customSets, getMySet, upsertSet } = useAppState();
  /** The card (or 'all') whose clearing waits for a yes. */
  const [confirm, setConfirm] = useState<string | null>(null);
  const groups = practiceGroups(practice, customSets);

  const start = async (chosen: PracticeGroup[]) => {
    await upsertSet(practiceSet(chosen, getMySet(PRACTICE_SET_ID)));
    router.push(`/deck/${PRACTICE_SET_ID}`);
  };

  return (
    <Screen title="Needs practice" actions={<BackButton />}>
      <View style={styles.panel}>
        <Text style={styles.h2} accessibilityRole="header">
          {profile.name}
        </Text>
        <Text style={styles.label}>
          While {profile.name} works on a card, tap the small flag in its corner to note that it needs practice. Tap again within a few seconds to
          undo.
        </Text>
        {groups.length === 0 ? (
          <Text style={styles.label}>No cards noted yet.</Text>
        ) : (
          <>
            <Text style={styles.label}>“Practice” puts these cards in a set called Practice, in place of the cards it had.</Text>
            <View style={styles.row}>
              <BigButton label="Practice all" accessibilityLabel="Start a practice set with all these cards" onPress={() => void start(groups)} />
              {confirm === 'all' ? (
                <>
                  <BigButton
                    variant="danger"
                    label="Clear all notes"
                    accessibilityLabel={`Confirm: clear all practice notes of ${profile.name}`}
                    onPress={() => {
                      clearPractice();
                      setConfirm(null);
                    }}
                  />
                  <BigButton variant="quiet" label="Keep" accessibilityLabel="Keep all practice notes" onPress={() => setConfirm(null)} />
                </>
              ) : (
                <BigButton variant="quiet" label="Clear all" accessibilityLabel="Clear all practice notes" onPress={() => setConfirm('all')} />
              )}
            </View>
          </>
        )}
      </View>

      {groups.map((g, i) => (
        <View key={i} style={styles.panel}>
          <View style={styles.head}>
            <Text style={styles.h2} accessibilityRole="header">
              {g.title}
            </Text>
            {groups.length > 1 ? (
              <BigButton variant="quiet" label="Practice these" accessibilityLabel={`Start a practice set from ${g.title}`} onPress={() => void start([g])} />
            ) : null}
          </View>
          {g.cards.map((c) => {
            const name = describeCard(c.card).title;
            return (
              <View key={c.card.key} style={styles.card}>
                <CardThumb card={c.card} size={56} />
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={2}>
                    {name}
                  </Text>
                  <Text style={styles.label} accessibilityLabel={`Noted ${c.count} times, last on ${new Date(c.last).toLocaleDateString()}`}>
                    ×{c.count} · last {new Date(c.last).toLocaleDateString()}
                  </Text>
                </View>
                {confirm === c.card.key ? (
                  <>
                    <BigButton
                      variant="danger"
                      label="Clear"
                      accessibilityLabel={`Confirm: clear the notes for ${name}`}
                      onPress={() => {
                        clearPractice(c.ref);
                        setConfirm(null);
                      }}
                    />
                    <BigButton variant="quiet" label="Keep" accessibilityLabel={`Keep the notes for ${name}`} onPress={() => setConfirm(null)} />
                  </>
                ) : (
                  <BigButton variant="quiet" label="Clear" accessibilityLabel={`Clear the notes for ${name}`} onPress={() => setConfirm(c.card.key)} />
                )}
              </View>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: UI.board, borderRadius: 20, padding: 20, gap: 14 },
  h2: { fontFamily: CHALK_FONT, fontSize: 32, color: UI.chalk },
  label: { color: UI.chalkDim, fontSize: 18 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  card: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, backgroundColor: UI.boardDeep, borderRadius: 16, padding: 10 },
  info: { flexGrow: 1, flexShrink: 1, flexBasis: 160, minWidth: 0 },
  name: { color: UI.chalk, fontSize: 22, fontWeight: '700' },
});
