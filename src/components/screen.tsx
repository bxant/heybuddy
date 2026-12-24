import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CHALK_FONT, UI } from '@/constants/theme';

/** Chalkboard page shell with a big title and optional header actions. */
export function Screen({
  title,
  titleSize = 44,
  actions,
  children,
  scroll = true,
}: {
  title: string;
  /** Smaller for a title that is a whole sentence. */
  titleSize?: number;
  actions?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
}) {
  const body = (
    <>
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: titleSize }]} accessibilityRole="header">
          {title}
        </Text>
        {actions ? <View style={styles.actions}>{actions}</View> : null}
      </View>
      {children}
    </>
  );
  return (
    <SafeAreaView style={styles.root}>
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.content, styles.grow]}>{body}</ScrollView>
      ) : (
        <View style={[styles.content, styles.fill]}>{body}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: UI.boardDeep },
  content: { padding: 20, gap: 20, width: '100%', maxWidth: 960, alignSelf: 'center' },
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 },
  title: { fontFamily: CHALK_FONT, color: UI.chalk },
  actions: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', flexShrink: 1, maxWidth: '100%' },
});
