import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { CardMediaView } from '@/components/card-media-view';
import { Emoji } from '@/components/emoji';
import { UI } from '@/constants/theme';
import type { Sign } from '@/lib/word-sets';

/** A small still of a sign (4:3, like its clip). A sign without a clip shows its pictures, or a camera when this edition has none. */
export function SignStill({ sign, width }: { sign: Sign; width: number }) {
  const size = { width, height: (width * 3) / 4, borderRadius: Math.min(14, width * 0.1) };
  if (sign.media.type === 'video') {
    return <Image source={sign.media.poster} style={size} contentFit="cover" accessible={false} />;
  }
  return (
    <View style={[styles.none, size]}>
      {sign.media.type === 'placeholder' ? (
        <Emoji char="📷" size={width * 0.35} />
      ) : (
        <CardMediaView media={sign.media} width={width * 0.94} height={width * 0.7} word={sign.word} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  none: { backgroundColor: UI.board, alignItems: 'center', justifyContent: 'center' },
});
