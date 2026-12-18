import { StyleSheet, Text, View } from 'react-native';

import { ChalkLetter } from '@/components/chalk-letter';
import { PictureView } from '@/components/picture-view';
import { CHALK_FONT, letterColor, UI } from '@/constants/theme';
import { COLOR_BY_ID } from '@/data/colors';
import { LETTERS } from '@/lib/sets';
import type { Card, ThemeKind } from '@/lib/types';
import type { DeckCard } from '@/components/card-deck';

/** Faces and labels for a letter or color card. */
export function setDeckCard(card: Card, kind: ThemeKind, width: number, height: number): DeckCard {
  const color = COLOR_BY_ID[card.key];
  return {
    key: card.key,
    frontLabel:
      kind === 'alphabet'
        ? `Letter ${card.key}. Tap to flip and see pictures.`
        : 'A color card. What color is this? Tap to flip and see its name.',
    backLabel: `${card.word}. ${card.pictures.length} ${card.pictures.length === 1 ? 'picture' : 'pictures'}: ${card.pictures.map((p) => p.label).join(', ')}. Tap to flip back.`,
    frontBackground: kind === 'colors' ? color?.hex : undefined,
    front: <SetCardFront card={card} kind={kind} height={height} />,
    back: <SetCardBack card={card} kind={kind} width={width} height={height} />,
  };
}

function SetCardFront({ card, kind, height }: { card: Card; kind: ThemeKind; height: number }) {
  return (
    <>
      {kind === 'alphabet' ? (
        <ChalkLetter
          letter={card.key}
          fontSize={height * 0.62}
          lineHeight={height * 0.8}
          color={letterColor(LETTERS.indexOf(card.key))}
        />
      ) : null}
      {/* A color front is only the color (filled by the flipper): no word and no hint text. */}
      {kind === 'alphabet' ? <Text style={styles.hint}>tap to flip</Text> : null}
    </>
  );
}

function SetCardBack({ card, kind, width, height }: { card: Card; kind: ThemeKind; width: number; height: number }) {
  const color = COLOR_BY_ID[card.key];
  const picSize = Math.min((width - 64) / Math.max(card.pictures.length, 1) - 16, height * (kind === 'alphabet' ? 0.5 : 0.42), 220);
  // Shrink long captions so a word never breaks mid-letter in a narrow cell.
  // Letter cards: the label under each picture is the only word on the back, so it is big chalk lettering.
  // Color cards: the color name is the headline, so picture labels stay small.
  const maxCaption = kind === 'alphabet' ? Math.min(48, height * 0.09) : 22;
  const captionSize = (label: string) =>
    Math.max(
      12,
      Math.min(maxCaption, picSize * 0.35, ((picSize + 16) / Math.max(label.length, 1)) * (kind === 'alphabet' ? 1.8 : 1.45)),
    );
  // One size for every caption on the card, so they line up.
  const captionFont = Math.min(maxCaption, ...card.pictures.map((p) => captionSize(p.label)));

  return (
    <View style={styles.back}>
      {kind === 'alphabet' ? (
        <View style={styles.backHeader}>
          <View style={styles.backKeyRow}>
            <ChalkLetter letter={card.key} fontSize={40} lineHeight={48} color={UI.ink} />
            <Text style={styles.backKey}>{card.key.toLowerCase()}</Text>
          </View>
        </View>
      ) : (
        // Color back: the answer first, big, with a small swatch beside it; pictures underneath.
        <View style={styles.colorAnswer}>
          <View style={[styles.backSwatch, { backgroundColor: color?.hex ?? '#888' }]} />
          <Text style={[styles.word, { fontSize: Math.min(height * 0.17, 110) }]} numberOfLines={1}>
            {card.word}
          </Text>
        </View>
      )}
      <View style={styles.pictures}>
        {card.pictures.length === 0 ? (
          <Text style={styles.empty}>No pictures yet</Text>
        ) : (
          card.pictures.map((p) => (
            <View key={p.id} style={[styles.pictureCell, { width: picSize + 16 }]}>
              <PictureView picture={p} size={picSize} />
              {kind === 'alphabet' || card.pictures.length > 1 ? (
                <Text
                  style={[kind === 'alphabet' ? styles.letterCaption : styles.caption, { fontSize: captionFont }]}
                  numberOfLines={2}>
                  {p.label}
                </Text>
              ) : null}
            </View>
          ))
        )}
      </View>
      {/* Each word appears once: under its picture (letters) or as the headline (colors). */}
      <View style={styles.backHeader} />
    </View>
  );
}

const styles = StyleSheet.create({
  hint: { position: 'absolute', bottom: 12, color: UI.chalkDim, fontSize: 18 },
  back: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
  backHeader: { alignSelf: 'stretch', paddingHorizontal: 20, minHeight: 44 },
  backKeyRow: { flexDirection: 'row', alignItems: 'center' },
  backKey: { fontFamily: CHALK_FONT, fontSize: 40, lineHeight: 48, color: UI.ink },
  backSwatch: { width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: UI.ink },
  colorAnswer: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 8 },
  pictures: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 16 },
  pictureCell: { alignItems: 'center', gap: 6 },
  caption: { color: UI.inkSoft, fontWeight: '600', textAlign: 'center' },
  letterCaption: { fontFamily: CHALK_FONT, color: UI.ink, textAlign: 'center' },
  empty: { fontSize: 24, color: UI.inkSoft },
  word: { fontFamily: CHALK_FONT, color: UI.ink, paddingHorizontal: 16 },
});
