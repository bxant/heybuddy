import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { Emoji } from '@/components/emoji';
import { PictureView } from '@/components/picture-view';
import { TAP, UI } from '@/constants/theme';
import { galleryEntries } from '@/data/themes';
import { pickPhoto } from '@/lib/pick-photo';
import { addPicture, canAddPicture, removePicture } from '@/lib/sets';
import { MAX_PICTURES, type Card } from '@/lib/types';

type Props = {
  card: Card;
  onChange: (card: Card) => void;
  /** Offer a text box for each picture's label (for cards that show it). */
  labels?: boolean;
};

/** Add and remove a card's pictures: the built-in gallery or a photo from the device. */
export function PictureEditor({ card, onChange, labels }: Props) {
  const [notice, setNotice] = useState('');
  const gallery = useMemo(() => galleryEntries(), []);

  const addFromGallery = (emoji: string, label: string) => {
    if (!canAddPicture(card)) {
      setNotice(`A card can hold up to ${MAX_PICTURES} pictures. Remove one first.`);
      return;
    }
    setNotice('');
    onChange(addPicture(card, { emoji, label }));
  };

  const addPhoto = async () => {
    if (!canAddPicture(card)) {
      setNotice(`A card can hold up to ${MAX_PICTURES} pictures. Remove one first.`);
      return;
    }
    const uri = await pickPhoto();
    if (!uri) return;
    setNotice('');
    onChange(addPicture(card, { uri, label: card.word }));
  };

  const full = !canAddPicture(card);

  return (
    <>
      <Text style={styles.label}>
        Pictures ({card.pictures.length} of {MAX_PICTURES})
      </Text>
      <View style={styles.row}>
        {card.pictures.map((p) => (
          <View key={p.id} style={styles.picEdit}>
            <PictureView picture={p} size={96} />
            {labels ? (
              <TextInput
                value={p.label}
                onChangeText={(label) =>
                  onChange({ ...card, pictures: card.pictures.map((x) => (x.id === p.id ? { ...x, label } : x)) })
                }
                accessibilityLabel={`Label for picture ${p.label}`}
                style={[styles.input, styles.picLabel]}
              />
            ) : null}
            <BigButton
              variant="danger"
              label="Remove"
              accessibilityLabel={`Remove picture ${p.label}`}
              onPress={() => {
                setNotice('');
                onChange(removePicture(card, p.id));
              }}
            />
          </View>
        ))}
      </View>

      <Text style={styles.label}>Add a picture</Text>
      {full || notice ? (
        <Text style={styles.notice} accessibilityLiveRegion="polite">
          {notice || `This card has ${MAX_PICTURES} pictures, the most it can hold. Remove one to add another.`}
        </Text>
      ) : null}
      <BigButton
        label="📷 Choose a photo"
        accessibilityLabel="Choose a photo from this device"
        disabled={full}
        onPress={addPhoto}
        style={styles.photoBtn}
      />
      <View style={styles.gallery}>
        {gallery.map((g) => (
          <Pressable
            key={g.emoji + g.label}
            accessibilityRole="button"
            accessibilityLabel={`Add picture ${g.label}`}
            accessibilityState={{ disabled: full }}
            disabled={full}
            onPress={() => addFromGallery(g.emoji, g.label)}
            style={[styles.galleryItem, full && styles.disabled]}>
            <Emoji char={g.emoji} size={44} />
          </Pressable>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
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
  picEdit: { backgroundColor: UI.paper, borderRadius: 16, padding: 12, gap: 8, alignItems: 'center', width: 200 },
  picLabel: { alignSelf: 'stretch', borderWidth: 2, borderColor: UI.chalkDim },
  notice: { color: UI.accent, fontSize: 20 },
  photoBtn: { alignSelf: 'flex-start' },
  gallery: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  galleryItem: {
    width: TAP,
    height: TAP,
    borderRadius: 14,
    backgroundColor: UI.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.35 },
});
