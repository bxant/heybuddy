import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { PictureEditor } from '@/components/picture-editor';
import { SignPicker, SignPreview } from '@/components/sign-picker';
import { TAP, UI } from '@/constants/theme';
import { DECK_MEDIA } from '@/data/card-media';
import type { Card } from '@/lib/types';
import { findSign, MAX_WORD_LENGTH } from '@/lib/word-sets';

/** Edit one of your own cards: its word, an optional ASL sign, and pictures. */
export function OwnCardEditor({ card, onChange, onDelete }: { card: Card; onChange: (card: Card) => void; onDelete: () => void }) {
  const sign = findSign(DECK_MEDIA.asl, card.signId);
  const [picking, setPicking] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <View style={styles.panel}>
      <Text style={styles.label}>Word or short phrase (front)</Text>
      <TextInput
        value={card.word}
        onChangeText={(word) => onChange({ ...card, word })}
        maxLength={MAX_WORD_LENGTH}
        accessibilityLabel="Word or short phrase"
        style={styles.input}
      />

      <Text style={styles.label}>ASL sign (back, optional). It can mean something different from the word.</Text>
      {sign ? <SignPreview sign={sign} /> : null}
      {!sign && !picking ? (
        <BigButton variant="quiet" label="🤟 Add a sign" onPress={() => setPicking(true)} style={styles.start} />
      ) : null}
      {sign ? (
        <View style={styles.row}>
          <BigButton
            variant="quiet"
            label={picking ? 'Keep this sign' : 'Change sign'}
            onPress={() => setPicking(!picking)}
          />
          <BigButton
            variant="quiet"
            label="Remove sign"
            onPress={() => {
              onChange({ ...card, signId: undefined });
            }}
          />
        </View>
      ) : null}
      {picking ? (
        <SignPicker
          onUse={(signId) => {
            onChange({ ...card, signId });
            setPicking(false);
          }}
        />
      ) : null}

      <PictureEditor card={card} onChange={onChange} />

      <View style={styles.row}>
        {confirmDelete ? (
          <>
            <BigButton variant="danger" label="Remove for good" accessibilityLabel="Confirm: remove this card" onPress={onDelete} />
            <BigButton variant="quiet" label="Keep" accessibilityLabel="Keep this card" onPress={() => setConfirmDelete(false)} />
          </>
        ) : (
          <BigButton variant="quiet" label="🗑️ Remove card" onPress={() => setConfirmDelete(true)} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: UI.board, borderRadius: 20, padding: 20, gap: 14 },
  label: { color: UI.chalkDim, fontSize: 18 },
  input: {
    minHeight: TAP,
    backgroundColor: UI.paper,
    color: UI.ink,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 22,
  },
  start: { alignSelf: 'flex-start' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
