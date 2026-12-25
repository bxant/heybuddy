import { useRef, type Ref } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, type HostInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Emoji } from '@/components/emoji';
import { SURFACE, TAP, UI } from '@/constants/theme';
import type { HomeItem } from '@/lib/home-parts';

/** Room kept under the panel for the bar. The button stays in sight, and a second tap on it closes the menu again. */
const ABOVE_BAR = 92;

type Props = {
  ref?: Ref<HostInstance>;
  items: HomeItem[];
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChoose: (item: HomeItem) => void;
};

/**
 * The things for adults, on a phone: a small three-line button for the corner of the bar under the home strip, and the
 * panel it opens. The panel appears and goes without moving. Tapping outside it, Escape and the back button close it.
 */
export function HomeMenu({ ref, items, open, onOpen, onClose, onChoose }: Props) {
  const insets = useSafeAreaInsets();
  const first = useRef<HostInstance>(null);
  return (
    <>
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel="Menu: profile, edit sets and credits"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPress={onOpen}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        {[0, 1, 2].map((line) => (
          <View key={line} style={styles.line} />
        ))}
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="none"
        aria-label="Menu"
        supportedOrientations={['portrait', 'landscape']}
        // A panel that scrolls, with very large text, would take the focus itself.
        onShow={() => {
          if (Platform.OS === 'web') (first.current as unknown as HTMLElement)?.focus();
        }}
        onRequestClose={onClose}>
        <View
          id="home-menu"
          style={[
            styles.page,
            { paddingTop: insets.top + 12, paddingBottom: insets.bottom + ABOVE_BAR, paddingLeft: insets.left + 12, paddingRight: insets.right + 12 },
          ]}>
          <View style={styles.panel}>
            <ScrollView contentContainerStyle={styles.rows}>
              {items.map((item, i) => (
                <Pressable
                  key={item.key}
                  ref={i ? undefined : first}
                  accessibilityRole="button"
                  accessibilityLabel={item.a11y}
                  onPress={() => onChoose(item)}
                  style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
                  <Emoji char={item.icon} size={30} />
                  <View style={styles.words}>
                    {item.menuTitle ? <Text style={styles.title}>{item.menuTitle}</Text> : null}
                    <Text style={styles.name}>{item.label}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          {/* After the panel, so Tab reaches the entries first. */}
          <Pressable accessibilityRole="button" accessibilityLabel="Close menu" onPress={onClose} style={styles.outside} />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: { width: TAP, height: TAP, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 5 },
  pressed: { opacity: 0.7 },
  line: { width: 24, height: 3, borderRadius: 2, backgroundColor: UI.chalk },
  page: { flex: 1, alignItems: 'flex-end', justifyContent: 'flex-end' },
  outside: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.45)' },
  panel: { ...SURFACE, zIndex: 1, flexShrink: 1, width: 300, maxWidth: '100%' },
  rows: { padding: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: TAP, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 },
  rowPressed: { backgroundColor: UI.raised },
  words: { flex: 1 },
  title: { color: UI.chalkDim, fontSize: 15, fontWeight: '600' },
  name: { color: UI.chalk, fontSize: 20, fontWeight: '700' },
});
