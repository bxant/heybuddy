import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { Emoji } from '@/components/emoji';
import { CONTROL_RADIUS, TAP, UI } from '@/constants/theme';
import { AVATARS, MAX_PROFILE_NAME } from '@/lib/profiles';

/** Nickname and picture of a learner, for a new profile or an existing one. */
export function ProfileForm({ name: startName = '', avatar: startAvatar = AVATARS[0].emoji, submitLabel, onSubmit, onCancel }: {
  name?: string;
  avatar?: string;
  submitLabel: string;
  /** Resolves to true when stored; the form then starts over. */
  onSubmit: (name: string, avatar: string) => Promise<boolean>;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(startName);
  const [avatar, setAvatar] = useState(startAvatar);

  const submit = async () => {
    if (!(await onSubmit(name, avatar))) return;
    setName('');
    setAvatar(AVATARS[0].emoji);
  };

  return (
    <View style={styles.form}>
      <TextInput
        value={name}
        onChangeText={setName}
        maxLength={MAX_PROFILE_NAME}
        placeholder="Nickname"
        placeholderTextColor={UI.inkSoft}
        accessibilityLabel="Nickname"
        autoComplete="off"
        style={styles.input}
      />
      <Text style={styles.label}>Choose a picture</Text>
      <View style={styles.avatars}>
        {AVATARS.map((a) => (
          <Pressable
            key={a.emoji}
            accessibilityRole="button"
            accessibilityLabel={a.label}
            accessibilityState={{ selected: a.emoji === avatar }}
            onPress={() => setAvatar(a.emoji)}
            style={({ pressed }) => [styles.avatar, a.emoji === avatar && styles.chosen, pressed && { opacity: 0.8 }]}>
            <Emoji char={a.emoji} size={40} />
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        <BigButton label={submitLabel} onPress={() => void submit()} />
        {onCancel ? <BigButton variant="quiet" label="Cancel" onPress={onCancel} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 14, width: '100%' },
  label: { color: UI.chalkDim, fontSize: 18 },
  input: { minHeight: TAP, backgroundColor: UI.paper, color: UI.ink, borderRadius: 14, paddingHorizontal: 16, fontSize: 22 },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  avatar: {
    width: TAP,
    height: TAP,
    borderRadius: CONTROL_RADIUS,
    backgroundColor: UI.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chosen: { backgroundColor: UI.chalk },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
