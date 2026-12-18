import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Emoji } from '@/components/emoji';
import { UI } from '@/constants/theme';
import type { Sign } from '@/lib/word-sets';

/** A small still of a sign (4:3, like its clip). A sign this edition has no clip for shows a camera. */
export function SignStill({ sign, width }: { sign: Sign; width: number }) {
  const size = { width, height: (width * 3) / 4, borderRadius: Math.min(14, width * 0.1) };
  if (sign.media.type === 'video') {
    return <Image source={sign.media.poster} style={size} contentFit="cover" accessible={false} />;
  }
  return (
    <View style={[styles.none, size]}>
      <Emoji char="📷" size={width * 0.35} />
    </View>
  );
}

const styles = StyleSheet.create({
  none: { backgroundColor: UI.board, alignItems: 'center', justifyContent: 'center' },
});
