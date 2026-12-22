import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { ClipView } from '@/components/clip-view';
import { Emoji } from '@/components/emoji';
import { CHALK_FONT, SURFACE_RADIUS, UI } from '@/constants/theme';
import type { CardMedia, MediaAsset } from '@/lib/card-media';

type Props = {
  media: CardMedia;
  /** Box the media must fit in. */
  width: number;
  height: number;
  /** The card's word: the placeholder shows it under "Photo coming soon". */
  word: string;
  /** Put pictures on a white rounded plate (for pictograms and emoji drawn for a light background). */
  plate?: boolean;
};

/** Portrait frame for photos of a signer (most sign photos are about 3:4). */
const FRAME_ASPECT = 0.78;
/** Frame for clips (see docs/REPLACING-IMAGES.md). */
const CLIP_ASPECT = 4 / 3;
const ARROW_W = 44;

function Still({ src, width, height }: { src: MediaAsset; width: number; height: number }) {
  return (
    <Image
      source={src}
      style={{ width, height, borderRadius: 16 }}
      contentFit="contain"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

/** Draws a card's media slot: a still, a 2-3 frame sequence, an emoji, a looping clip, or the placeholder. */
export function CardMediaView({ media, width, height, word, plate }: Props) {
  switch (media.type) {
    case 'video': {
      const w = Math.min(width, height * CLIP_ASPECT);
      return <ClipView src={media.src} poster={media.poster} width={w} height={w / CLIP_ASPECT} />;
    }
    case 'image': {
      const side = Math.min(width, height);
      if (plate) {
        return (
          <View style={[styles.plate, { width: side, height: side }]}>
            <Still src={media.src} width={side - 24} height={side - 24} />
          </View>
        );
      }
      const h = Math.min(height, width / FRAME_ASPECT);
      return <Still src={media.src} width={Math.min(width, h * FRAME_ASPECT)} height={h} />;
    }
    case 'sequence': {
      const n = media.frames.length;
      const arrowW = Math.min(ARROW_W, width * 0.12);
      const frameW = Math.min((width - arrowW * (n - 1)) / n, height * FRAME_ASPECT);
      const frameH = frameW / FRAME_ASPECT;
      const pad = Math.min(12, frameW * 0.08);
      return (
        <View style={styles.row}>
          {media.frames.map((src, i) => (
            <View key={i} style={styles.row}>
              {i > 0 ? (
                <Text style={[styles.arrow, { width: arrowW, fontSize: arrowW * 0.9 }]} importantForAccessibility="no">
                  →
                </Text>
              ) : null}
              {/* White behind every frame: line drawings are black on transparent. */}
              <View style={[styles.frame, { width: frameW, height: frameH, borderRadius: Math.min(16, frameW * 0.1) }]}>
                <Still src={src} width={frameW - 2 * pad} height={frameH - 2 * pad} />
              </View>
            </View>
          ))}
        </View>
      );
    }
    case 'emoji': {
      const side = Math.min(width, height);
      return plate ? (
        <View style={[styles.plate, { width: side, height: side }]}>
          <Emoji char={media.emoji} size={side * 0.72} />
        </View>
      ) : (
        <Emoji char={media.emoji} size={side * 0.8} />
      );
    }
    case 'placeholder': {
      const side = Math.min(width, height);
      return (
        <View style={[styles.placeholder, { width: side, height: side }]}>
          <Emoji char="📷" size={Math.min(96, side * 0.28)} />
          <Text style={[styles.soon, { fontSize: Math.min(30, side / 10) }]}>Photo coming soon</Text>
          <Text style={[styles.word, { fontSize: Math.min(64, side / 5) }]} numberOfLines={2} adjustsFontSizeToFit>
            {word}
          </Text>
        </View>
      );
    }
  }
}

const styles = StyleSheet.create({
  plate: {
    backgroundColor: '#FFFFFF',
    borderRadius: SURFACE_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  frame: { backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  arrow: { textAlign: 'center', color: UI.accent, fontWeight: '700' },
  // A soft chalk wash instead of a dashed rim, so it reads on board, green and navy cards alike.
  placeholder: {
    backgroundColor: 'rgba(247, 244, 234, 0.08)',
    borderRadius: SURFACE_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
  },
  soon: { color: UI.chalkDim, textAlign: 'center' },
  word: { fontFamily: CHALK_FONT, color: UI.chalk, textAlign: 'center' },
});
