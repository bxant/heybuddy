import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { Screen } from '@/components/screen';
import { CHALK_FONT, TAP, UI } from '@/constants/theme';
import { createMySet } from '@/lib/my-sets';
import { PRACTICE_SET_ID, resolveSet } from '@/lib/practice';
import { useAppState } from '@/state/app-state';

export default function CaregiverHome() {
  const { customSets, upsertSet, deleteSet } = useAppState();
  const [name, setName] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const create = async () => {
    const set = createMySet(name);
    await upsertSet(set);
    setName('');
    router.push(`/caregiver/${set.id}`);
  };

  return (
    <Screen
      title="Make & edit sets"
      actions={
        <>
          <BackButton />
          <BigButton variant="quiet" label="Needs practice" accessibilityLabel="Cards that need practice" onPress={() => router.push('/practice')} />
        </>
      }>
      <View style={styles.panel}>
        <Text style={styles.h2} accessibilityRole="header">
          New set
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Set name, e.g. Morning cards"
          placeholderTextColor={UI.inkSoft}
          accessibilityLabel="New set name"
          style={styles.input}
        />
        <Text style={styles.label}>A set starts empty. Then add any mix of cards: from the app’s decks, or your own.</Text>
        <BigButton label="➕ Create set" accessibilityLabel="Create the new set" onPress={create} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.h2} accessibilityRole="header">
          My sets
        </Text>
        {customSets.length === 0 ? <Text style={styles.label}>No sets yet. Create one above.</Text> : null}
        {customSets.map((set) => resolveSet(set, customSets)).map((s) => (
          <View key={s.id} style={styles.setRow}>
            <View style={styles.setInfo}>
              <Text style={styles.setName}>{s.name}</Text>
              <Text style={styles.label}>
                {s.cards.length} {s.cards.length === 1 ? 'card' : 'cards'}
              </Text>
            </View>
            {s.id !== PRACTICE_SET_ID ? (
              <BigButton
                label="✏️ Edit"
                accessibilityLabel={`Edit ${s.name}`}
                onPress={() => router.push(`/caregiver/${s.id}`)}
              />
            ) : null}
            {confirmDelete === s.id ? (
              <>
                <BigButton
                  variant="danger"
                  label="Delete for good"
                  accessibilityLabel={`Confirm: delete ${s.name}`}
                  onPress={async () => {
                    await deleteSet(s.id);
                    setConfirmDelete(null);
                  }}
                />
                <BigButton
                  variant="quiet"
                  label="Keep"
                  accessibilityLabel={`Keep ${s.name}`}
                  onPress={() => setConfirmDelete(null)}
                />
              </>
            ) : (
              <BigButton
                variant="quiet"
                label="🗑️ Delete"
                accessibilityLabel={`Delete ${s.name}`}
                onPress={() => setConfirmDelete(s.id)}
              />
            )}
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: UI.board, borderRadius: 20, padding: 20, gap: 14 },
  h2: { fontFamily: CHALK_FONT, fontSize: 32, color: UI.chalk },
  label: { color: UI.chalkDim, fontSize: 18 },
  input: {
    minHeight: TAP,
    backgroundColor: UI.paper,
    color: UI.ink,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 22,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  setRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
  setInfo: { flexGrow: 1, minWidth: 200 },
  setName: { color: UI.chalk, fontSize: 24, fontWeight: '700' },
});
