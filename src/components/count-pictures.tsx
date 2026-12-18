import { StyleSheet, View } from 'react-native';

import { Emoji } from '@/components/emoji';

/** Pictures are laid out in rows of this many, so counts are easy to see. */
export const PER_ROW = 5;

export function rowsOf(n: number): number {
  return Math.max(1, Math.ceil(n / PER_ROW));
}

/** A count shown as the same picture repeated in rows of five; zero shows an empty jar. */
export function CountPictures({ emoji, count, size }: { emoji: string; count: number; size: number }) {
  if (count === 0) return <Emoji char="🫙" size={size * 1.3} />;
  const rows: number[][] = [];
  for (let i = 0; i < count; i += PER_ROW) {
    rows.push(Array.from({ length: Math.min(PER_ROW, count - i) }, (_, k) => i + k));
  }
  return (
    <View style={styles.pics}>
      {rows.map((row, r) => (
        <View key={r} style={styles.picRow}>
          {row.map((i) => (
            <View key={i} style={{ padding: size * 0.08 }}>
              <Emoji char={emoji} size={size} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pics: { alignItems: 'center' },
  picRow: { flexDirection: 'row' },
});
