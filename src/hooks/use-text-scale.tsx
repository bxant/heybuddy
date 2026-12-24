import { useState } from 'react';
import { Text, useWindowDimensions } from 'react-native';

import { CHALK_FONT } from '@/constants/theme';

/** Height of a line of the chalk font at font size 100, from the font's own metrics. */
const LINE = 117;

/**
 * How much larger than normal the device draws text (1 = normal). Phone browsers can enlarge text without saying so, so
 * this measures a hidden line of the chalk font: render `probe` somewhere on the screen.
 */
export function useTextScale() {
  const { fontScale } = useWindowDimensions();
  const [measured, setMeasured] = useState(1);
  const probe = (
    <Text
      aria-hidden
      onLayout={(e) => {
        const scale = e.nativeEvent.layout.height / LINE;
        if (scale > 0) setMeasured(Math.round(scale * 20) / 20);
      }}
      style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', fontFamily: CHALK_FONT, fontSize: 100 }}>
      A
    </Text>
  );
  return { scale: Math.max(1, Math.min(3, fontScale > 1 ? fontScale : measured)), probe };
}
