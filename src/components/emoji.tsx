import { Image } from 'expo-image';
import { Text } from 'react-native';

import { EMOJI_ASSETS } from '@/data/emoji-assets';

/**
 * Draws an emoji from the bundled Twemoji SVGs so it looks the same on every
 * device and offline; falls back to the system emoji font for anything not bundled.
 * Decorative by default: give the surrounding control the accessible label.
 */
export function Emoji({ char, size }: { char: string; size: number }) {
  const asset = EMOJI_ASSETS[char];
  if (asset) {
    return (
      <Image
        source={asset}
        style={{ width: size, height: size }}
        contentFit="contain"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
    );
  }
  return (
    <Text style={{ fontSize: size * 0.85, lineHeight: size }} importantForAccessibility="no">
      {char}
    </Text>
  );
}
