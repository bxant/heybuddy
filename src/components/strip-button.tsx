import type { Ref } from 'react';
import { Pressable, StyleSheet, Text, View, type HostInstance } from 'react-native';

import { Emoji } from '@/components/emoji';
import { UI } from '@/constants/theme';
import { mix } from '@/lib/color';
import type { HomeItem } from '@/lib/home-parts';
import { DEPTH, fitLabel, LABEL_GAP, PICTURE, type Place, type Strip } from '@/lib/strip';

type Props = {
  ref?: Ref<HostInstance>;
  item: HomeItem;
  place: Place;
  strip: Strip;
  tint: string;
  textScale: number;
  onPress: () => void;
  onFocus: (target: unknown) => void;
};

/** One thing to open from home: a big round switch with its picture on top and one short label. It sinks when pressed. */
export function StripButton({ ref, item, place, strip, tint, textScale, onPress, onFocus }: Props) {
  const { size, width } = place;
  const depth = Math.round(size * DEPTH);
  const side = mix(tint, '#000000', 0.32);
  const font = fitLabel(item.label, width, strip.labelFont, textScale);
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={item.a11y}
      onPress={onPress}
      onFocus={(e) => onFocus(e.target)}
      style={[styles.place, { left: place.x, top: place.y, width, height: size + strip.labelHeight }]}>
      {({ pressed }) => (
        <>
          <View
            style={[
              styles.cap,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: tint,
                transform: [{ translateY: pressed ? depth * 0.8 : 0 }],
                boxShadow: pressed
                  ? `0 ${depth * 0.2}px 0 ${side}, 0 ${depth * 0.6}px ${depth}px rgba(0,0,0,0.4), inset 0 ${depth * 0.6}px ${depth * 1.5}px rgba(0,0,0,0.14)`
                  : `0 ${depth}px 0 ${side}, 0 ${depth * 2.4}px ${depth * 3}px rgba(0,0,0,0.38), inset 0 ${-depth}px ${depth * 2}px rgba(0,0,0,0.08), inset 0 ${depth * 0.35}px 0 rgba(255,255,255,0.6)`,
              },
            ]}>
            <View style={styles.picture}>
              <Emoji char={item.icon} size={Math.round(size * PICTURE)} />
            </View>
          </View>
          <Text numberOfLines={2} style={[styles.label, { width, marginTop: depth + LABEL_GAP, fontSize: font, lineHeight: font * 1.2 }]}>
            {item.label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', alignItems: 'center', borderRadius: 32 },
  cap: { alignItems: 'center', justifyContent: 'center' },
  // A soft edge, so a pale picture stands out from its button.
  picture: { filter: 'drop-shadow(0 2px 3px rgba(40,25,0,0.55))' },
  label: { fontWeight: '700', color: UI.chalk, textAlign: 'center' },
});
