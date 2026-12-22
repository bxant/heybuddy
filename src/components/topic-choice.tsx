import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { SIGN_TOPICS, type SignTopicId } from '@/data/asl';

/** One button per topic of ASL signs. On a small screen they are one row that scrolls, so the signs keep their space. */
export function TopicChoice({ topic, onChange }: { topic: SignTopicId; onChange: (topic: SignTopicId) => void }) {
  const { width, height } = useWindowDimensions();
  const roomy = width >= 720 && height >= 900;
  const buttons = SIGN_TOPICS.map((t) => (
    <BigButton
      key={t.id}
      variant="quiet"
      label={t.title}
      accessibilityLabel={`Topic: ${t.title}`}
      selected={t.id === topic}
      onPress={() => onChange(t.id)}
    />
  ));
  if (roomy) return <View style={[styles.row, styles.wrap]}>{buttons}</View>;
  return (
    <ScrollView horizontal style={styles.scroll} contentContainerStyle={styles.row}>
      {buttons}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Only as tall as its buttons: a ScrollView would otherwise share the height with the board.
  scroll: { flexGrow: 0, flexShrink: 0 },
  row: { flexDirection: 'row', gap: 8 },
  wrap: { flexWrap: 'wrap' },
});
