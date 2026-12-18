import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Emoji } from '@/components/emoji';

import type { Picture } from '@/lib/types';

/** Renders a card picture (emoji illustration or photo) at a square size. */
export function PictureView({ picture, size }: { picture: Picture; size: number }) {
  if (picture.uri) {
    return (
      <Image
        source={{ uri: picture.uri }}
        style={{ width: size, height: size, borderRadius: 16 }}
        contentFit="cover"
        accessibilityLabel={picture.label}
      />
    );
  }
  return (
    <View style={[styles.box, { width: size, height: size }]} accessible accessibilityLabel={picture.label}>
      <Emoji char={picture.emoji ?? '❓'} size={size * 0.9} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
