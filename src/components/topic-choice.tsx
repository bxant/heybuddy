import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BigButton } from '@/components/big-button';

type Props<Id extends string> = {
  topics: readonly { id: Id; title: string }[];
  topic: Id;
  onChange: (topic: Id) => void;
};

/** One button per topic of ASL signs or sentences. On a small screen they are one row that scrolls, so the rest keeps its space. */
export function TopicChoice<Id extends string>({ topics, topic, onChange }: Props<Id>) {
  const { width, height } = useWindowDimensions();
  // Up to 10 topics take two rows on a wide screen, so a laptop shows them all; the 16 sign topics need more height.
  const roomy = width >= 720 && height >= (topics.length <= 10 ? 600 : 900);
  const buttons = topics.map((t) => (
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
