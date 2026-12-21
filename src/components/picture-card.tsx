import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Emoji } from '@/components/emoji';
import { UI } from '@/constants/theme';
import { CARD_RATIO, type BoardCard } from '@/lib/picture-board';

/** A card of the picture board: its picture with its word under it, on white. It looks the same at every size. */
export function PictureCard({ card, width }: { card: BoardCard; width: number }) {
  const { media, label } = card;
  const side = width * 0.78;
  const words = label.split(' ');
  // Two words may take two lines. The longest word always fits on one.
  const fontSize = Math.min(width * (words.length > 1 ? 0.165 : 0.2), (width * 0.9) / (Math.max(...words.map((w) => w.length)) * 0.6));
  return (
    <View style={[styles.card, { width, height: width * CARD_RATIO, borderRadius: width * 0.1, paddingTop: width * 0.06 }]}>
      <View style={[styles.picture, { width: side, height: side }]}>
        {media.type === 'image' ? (
          <Image source={media.src} style={{ width: side, height: side }} contentFit="contain" accessible={false} />
        ) : (
          // A picture this edition leaves out shows a camera, as on the talk board.
          <Emoji char={media.type === 'emoji' ? media.emoji : '📷'} size={side * 0.84} />
        )}
      </View>
      <View style={styles.wordBox}>
        <Text style={[styles.word, { fontSize, lineHeight: fontSize * 1.15 }]} numberOfLines={2}>
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', alignItems: 'center', overflow: 'hidden' },
  picture: { alignItems: 'center', justifyContent: 'center' },
  wordBox: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  word: { color: UI.ink, fontWeight: '700', textAlign: 'center' },
});
