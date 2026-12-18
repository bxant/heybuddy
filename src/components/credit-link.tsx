import { Linking, Platform, Pressable, StyleSheet, Text } from 'react-native';

import { CONTROL_RADIUS, TAP, UI } from '@/constants/theme';

/** A real link in a new tab on web, so the app stays open behind it; the system browser on native. */
const opens = (url: string) =>
  Platform.OS === 'web'
    ? { href: url, hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } }
    : { onPress: () => void Linking.openURL(url).catch(() => {}) };

/**
 * A link to a web page outside the app. `detail` is a second line; with `showUrl` it is the address, so it can be read
 * offline.
 */
export function CreditLink({ label, url, detail, showUrl }: { label: string; url: string; detail?: string; showUrl?: boolean }) {
  const second = showUrl ? url : detail;
  return (
    <Pressable
      {...opens(url)}
      accessibilityRole="link"
      accessibilityLabel={detail ? `${label}: ${detail}` : label}
      accessibilityHint="Opens a web page"
      style={styles.link}>
      <Text style={styles.label}>{label}</Text>
      {second ? <Text style={styles.detail}>{second}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: TAP,
    maxWidth: '100%',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: CONTROL_RADIUS,
    backgroundColor: UI.raised,
    justifyContent: 'center',
  },
  label: { color: UI.chalk, fontSize: 20, fontWeight: '700', textDecorationLine: 'underline' },
  detail: { color: UI.chalkDim, fontSize: 18, flexShrink: 1 },
});
