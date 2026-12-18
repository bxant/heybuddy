import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BigButton } from '@/components/big-button';
import { UI } from '@/constants/theme';
import { useAppState } from '@/state/app-state';

/** Says plainly that changes are not stored: the last one, until a save works again, or any, when the profile could not be read. */
export function SaveWarning() {
  const { saveFailed, readFailed, retrySave } = useAppState();
  if (readFailed) {
    return (
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.bar} accessibilityRole="alert">
        <Text style={styles.text}>
          This profile’s sets and notes could not be read. What is stored was not changed, and nothing you change now will be
          saved. Close the app and open it again, or use another profile.
        </Text>
      </SafeAreaView>
    );
  }
  if (!saveFailed) return null;
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.bar} accessibilityRole="alert">
      <Text style={styles.text}>
        Not saved. This app’s storage on this device is probably full. Remove a photo or delete a set you don’t need.
        Until it saves, your latest changes will be lost if you close or reload the app.
      </Text>
      <BigButton label="Try again" accessibilityLabel="Try saving again" onPress={() => void retrySave()} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: UI.accent,
    padding: 16,
    gap: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: UI.ink, fontSize: 18, fontWeight: '600', flexShrink: 1, flexGrow: 1, flexBasis: 260, maxWidth: 700 },
});
