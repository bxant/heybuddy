import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { Emoji } from '@/components/emoji';
import { CONTROL_RADIUS, TAP, UI } from '@/constants/theme';
import { ABOUT_FIELDS, AVATARS, MAX_ABOUT, MAX_PROFILE_NAME, type ProfileInfo } from '@/lib/profiles';

export const NO_ROOM =
  'That didn’t work, and nothing was changed. This app’s storage on this device is probably full. Remove photos, sets or a profile you don’t need, then try again.';

/** What an adult fills in about a learner, for a new profile or an existing one. */
export function ProfileForm({ start = { name: '', avatar: AVATARS[0].emoji }, submitLabel, disabled, onSubmit, onCancel }: {
  start?: ProfileInfo;
  submitLabel: string;
  /** Keeps the submit button off. */
  disabled?: boolean;
  /** Rejects when the profile could not be stored; the form then says so. */
  onSubmit: (info: ProfileInfo) => Promise<void>;
  onCancel?: () => void;
}) {
  const [info, setInfo] = useState(start);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const change = (patch: Partial<ProfileInfo>) => setInfo({ ...info, ...patch });

  const submit = () => {
    setFailed(false);
    setBusy(true);
    onSubmit(info).catch(() => {
      setFailed(true);
      setBusy(false);
    });
  };

  return (
    <View style={styles.form}>
      <TextInput
        value={info.name}
        onChangeText={(name) => change({ name })}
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
            accessibilityState={{ selected: a.emoji === info.avatar }}
            onPress={() => change({ avatar: a.emoji })}
            style={({ pressed }) => [styles.avatar, a.emoji === info.avatar && styles.chosen, pressed && { opacity: 0.8 }]}>
            <Emoji char={a.emoji} size={40} />
          </Pressable>
        ))}
      </View>
      <Text style={styles.label}>
        The rest is optional. It stays on this device and in saved progress files. Leave out full names, addresses and medical records.
      </Text>
      {ABOUT_FIELDS.map(({ key, label }) => (
        <View key={key} style={styles.field}>
          <Text style={styles.fieldLabel}>{label}</Text>
          <TextInput
            value={info[key] ?? ''}
            onChangeText={(text) => change({ [key]: text })}
            maxLength={MAX_ABOUT}
            multiline
            numberOfLines={3}
            accessibilityLabel={label}
            autoComplete="off"
            style={[styles.input, styles.multiline]}
          />
        </View>
      ))}
      {failed ? (
        <Text style={styles.notice} accessibilityRole="alert">
          {NO_ROOM}
        </Text>
      ) : null}
      <View style={styles.row}>
        <BigButton label={submitLabel} disabled={busy || disabled} onPress={submit} />
        {onCancel ? <BigButton variant="quiet" label="Cancel" disabled={busy} onPress={onCancel} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 14, width: '100%' },
  label: { color: UI.chalkDim, fontSize: 18 },
  input: { minHeight: TAP, backgroundColor: UI.paper, color: UI.ink, borderRadius: 14, paddingHorizontal: 16, fontSize: 22 },
  multiline: { fontSize: 20, paddingVertical: 10, textAlignVertical: 'top' },
  field: { gap: 6 },
  fieldLabel: { color: UI.chalk, fontSize: 20, fontWeight: '600' },
  notice: { color: UI.accent, fontSize: 20, fontWeight: '600' },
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
