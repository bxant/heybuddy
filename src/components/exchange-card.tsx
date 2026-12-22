import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Emoji } from '@/components/emoji';
import { UI } from '@/constants/theme';
import { CARD_RATIO, labelSize, type ExchangeCard } from '@/lib/exchange';

/** A picture to give: its word under it, on white. It looks the same at every size. */
export function ExchangeCardView({ card, width }: { card: ExchangeCard; width: number }) {
  const { media, label } = card;
  const side = width * 0.78;
  const fontSize = labelSize(label, width);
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
        {/* Already sized to its card: the phone's text size would split or cut off the word. */}
        <Text style={[styles.word, { fontSize, lineHeight: fontSize * 1.15 }]} numberOfLines={2} allowFontScaling={false}>
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', alignItems: 'center', overflow: 'hidden' },
  picture: { alignItems: 'center', justifyContent: 'center' },
  wordBox: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', paddingHorizontal: '4%' },
  word: { color: UI.ink, fontWeight: '700', textAlign: 'center' },
});
