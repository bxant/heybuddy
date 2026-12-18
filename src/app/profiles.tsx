import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { Emoji } from '@/components/emoji';
import { LoadProgress } from '@/components/load-progress';
import { ProfileForm } from '@/components/profile-form';
import { Screen } from '@/components/screen';
import { CHALK_FONT, UI } from '@/constants/theme';
import { backupFileName, createBackup, parseBackup, type Backup } from '@/lib/backup';
import { chooseFile, giveFile, readPhoto } from '@/lib/backup-file';
import { goBack } from '@/lib/nav';
import { useAppState } from '@/state/app-state';

const NO_ROOM =
  'That didn’t work, and nothing was changed. This app’s storage on this device is probably full. Remove photos, sets or a profile you don’t need, then try again.';

/** Which panel a message belongs to, so it shows next to the button that caused it. */
type Notice = { at: 'list' | 'new' | 'files'; text: string };

export default function Profiles() {
  const { profiles, profile, profileActions } = useAppState();
  const [editing, setEditing] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [found, setFound] = useState<Backup | null>(null);

  /** Runs a change and says so when it fails. True when it worked. */
  const attempt = async (at: Notice['at'], action: () => Promise<unknown>, problem = NO_ROOM): Promise<boolean> => {
    setNotice(null);
    try {
      await action();
      return true;
    } catch {
      setNotice({ at, text: problem });
      return false;
    }
  };

  const saveProgress = (at: Notice['at'], ids: string[]) =>
    attempt(
      at,
      async () => {
        const contents = await profileActions.read(ids);
        const { text, missingPhotos } = await createBackup(contents, readPhoto);
        if (!(await giveFile(backupFileName(contents), text))) throw new Error('No share sheet');
        if (missingPhotos > 0) {
          const photos = missingPhotos === 1 ? '1 photo' : `${missingPhotos} photos`;
          setNotice({ at, text: `The file was made, but ${photos} could not be read and left out. Add them again to keep them.` });
        }
      },
      'The progress file could not be made. Please try again.',
    );

  const loadProgress = () =>
    attempt(
      'files',
      async () => {
        const text = await chooseFile();
        if (text === null) return;
        const result = parseBackup(text);
        setFound(result.ok ? result.backup : null);
        if (!result.ok) setNotice({ at: 'files', text: result.problem });
      },
      'That file could not be opened. Please try again.',
    );

  const message = (at: Notice['at']) =>
    notice?.at === at ? (
      <Text style={styles.notice} accessibilityRole="alert">
        {notice.text}
      </Text>
    ) : null;

  return (
    <Screen title="Profiles" actions={<BackButton />}>
      <View style={styles.panel}>
        <Text style={styles.h2} accessibilityRole="header">
          Who is learning?
        </Text>
        <Text style={styles.label}>Each profile has its own sets, cards, photos, settings and practice notes.</Text>
        {message('list')}
        {profiles.map((p) => {
          const current = p.id === profile.id;
          if (editing === p.id) {
            return (
              <View key={p.id} style={styles.profile}>
                <ProfileForm
                  name={p.name}
                  avatar={p.avatar}
                  submitLabel="✓ Save changes"
                  onCancel={() => setEditing(null)}
                  onSubmit={async (name, avatar) => {
                    const ok = await attempt('list', () => profileActions.edit(p.id, name, avatar));
                    if (ok) setEditing(null);
                    return ok;
                  }}
                />
              </View>
            );
          }
          return (
            <View key={p.id} style={styles.profile}>
              <View style={styles.who}>
                <Emoji char={p.avatar} size={56} />
                <View style={styles.info}>
                  <Text style={styles.name}>{p.name}</Text>
                  {current ? <Text style={styles.current}>✓ Using now</Text> : null}
                </View>
              </View>
              {confirmDelete === p.id ? (
                <>
                  <Text style={styles.text}>
                    Delete {p.name}, with all of {p.name}’s sets, photos, settings and practice notes? This can’t be undone. To keep a copy, choose
                    “Save progress” first.
                  </Text>
                  <View style={styles.row}>
                    <BigButton
                      variant="danger"
                      label="Delete for good"
                      accessibilityLabel={`Confirm: delete ${p.name}`}
                      onPress={async () => {
                        await attempt('list', () => profileActions.remove(p.id));
                        setConfirmDelete(null);
                      }}
                    />
                    <BigButton variant="quiet" label="Keep" accessibilityLabel={`Keep ${p.name}`} onPress={() => setConfirmDelete(null)} />
                    <BigButton
                      variant="quiet"
                      label="Save progress"
                      accessibilityLabel={`Save progress of ${p.name}`}
                      onPress={() => void saveProgress('list', [p.id])}
                    />
                  </View>
                </>
              ) : (
                <View style={styles.row}>
                  {current ? (
                    <BigButton variant="quiet" label="Needs practice" accessibilityLabel={`Cards ${p.name} needs to practice`} onPress={() => router.push('/practice')} />
                  ) : (
                    <BigButton
                      label="Use"
                      accessibilityLabel={`Use ${p.name}`}
                      onPress={async () => {
                        if (await attempt('list', () => profileActions.use(p.id))) goBack();
                      }}
                    />
                  )}
                  <BigButton
                    variant="quiet"
                    label="Save progress"
                    accessibilityLabel={`Save progress of ${p.name}`}
                    onPress={() => void saveProgress('list', [p.id])}
                  />
                  <BigButton variant="quiet" label="✏️ Edit" accessibilityLabel={`Edit ${p.name}`} onPress={() => setEditing(p.id)} />
                  <BigButton variant="quiet" label="🗑️ Delete" accessibilityLabel={`Delete ${p.name}`} onPress={() => setConfirmDelete(p.id)} />
                </View>
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.panel}>
        <Text style={styles.h2} accessibilityRole="header">
          New profile
        </Text>
        <Text style={styles.label}>A nickname is enough. No real name or photo is needed.</Text>
        {message('new')}
        <ProfileForm submitLabel="➕ Add profile" onSubmit={(name, avatar) => attempt('new', () => profileActions.add(name, avatar))} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.h2} accessibilityRole="header">
          Move to another device
        </Text>
        <Text style={styles.label}>
          “Save progress” makes a file with a profile’s sets, cards, photos, settings and practice notes. On the other device, choose “Load progress” and pick that
          file.
        </Text>
        <Text style={styles.label}>
          Profiles stay on this device. They leave it only in a file you save. Anyone who has the file can see what is in it, so share it with
          care.
        </Text>
        {message('files')}
        {found ? (
          <LoadProgress
            backup={found}
            profiles={profiles}
            onRestore={(content, replaceId) => attempt('files', () => profileActions.restore(content, replaceId))}
            onClose={() => {
              setFound(null);
              setNotice(null);
            }}
          />
        ) : (
          <View style={styles.row}>
            <BigButton label="Load progress" accessibilityHint="Choose a progress file" onPress={() => void loadProgress()} />
            {profiles.length > 1 ? (
              <BigButton
                variant="quiet"
                label="Save everyone’s progress"
                onPress={() =>
                  void saveProgress(
                    'files',
                    profiles.map((p) => p.id),
                  )
                }
              />
            ) : null}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: UI.board, borderRadius: 20, padding: 20, gap: 14 },
  h2: { fontFamily: CHALK_FONT, fontSize: 32, color: UI.chalk },
  label: { color: UI.chalkDim, fontSize: 18 },
  text: { color: UI.chalk, fontSize: 20 },
  notice: { color: UI.accent, fontSize: 20, fontWeight: '600' },
  profile: { backgroundColor: UI.boardDeep, borderRadius: 16, padding: 16, gap: 12 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  info: { flexShrink: 1 },
  name: { color: UI.chalk, fontSize: 26, fontWeight: '700' },
  current: { color: UI.gentle, fontSize: 18, fontWeight: '600' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
