import { router, useNavigation } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { Emoji } from '@/components/emoji';
import { LoadProgress } from '@/components/load-progress';
import { NO_ROOM, ProfileForm } from '@/components/profile-form';
import { Screen } from '@/components/screen';
import { CHALK_FONT, UI } from '@/constants/theme';
import { backupFileName, createBackup, parseBackup, type Backup } from '@/lib/backup';
import { chooseFile, giveFile, readPhoto } from '@/lib/backup-file';
import { goBack } from '@/lib/nav';
import { ABOUT_FIELDS } from '@/lib/profiles';
import { useAppState } from '@/state/app-state';

/** Which panel a message belongs to, so it shows next to the button that caused it. */
type Notice = { at: 'list' | 'files'; text: string };

export default function Profiles() {
  const { profiles, profile, profileActions } = useAppState();
  const navigation = useNavigation();
  const [switching, setSwitching] = useState(false);
  /** Counts the profiles added, to give each new one an empty form. */
  const [added, setAdded] = useState(0);
  /** True for a moment after adding, so a double tap does not add an empty profile too. */
  const [justAdded, setJustAdded] = useState(false);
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

  const saveProgress = (at: Notice['at'], id: string) =>
    attempt(
      at,
      async () => {
        const content = await profileActions.read(id);
        const { text, missingPhotos } = await createBackup(content, readPhoto);
        if (!(await giveFile(backupFileName(content.name), text))) throw new Error('No share sheet');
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
          return (
            <View key={p.id} style={styles.profile}>
              <View style={styles.who}>
                <Emoji char={p.avatar} size={56} />
                <View style={styles.info}>
                  <Text style={styles.name}>{p.name}</Text>
                  {current ? <Text style={styles.current}>✓ Using now</Text> : null}
                </View>
              </View>
              {ABOUT_FIELDS.map(({ key, label }) =>
                p[key] ? (
                  <View key={key}>
                    <Text style={styles.label}>{label}</Text>
                    <Text style={styles.text}>{p[key]}</Text>
                  </View>
                ) : null,
              )}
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
                      onPress={() => void saveProgress('list', p.id)}
                    />
                  </View>
                </>
              ) : (
                <View style={styles.row}>
                  {current ? null : (
                    <BigButton
                      label="Use"
                      accessibilityLabel={`Use ${p.name}`}
                      disabled={switching}
                      onPress={async () => {
                        setSwitching(true);
                        if ((await attempt('list', () => profileActions.use(p.id))) && navigation.isFocused()) goBack();
                        else setSwitching(false);
                      }}
                    />
                  )}
                  <BigButton
                    variant={current ? 'primary' : 'quiet'}
                    label="✏️ Edit profile"
                    accessibilityLabel={`Edit profile of ${p.name}`}
                    onPress={() => router.push(`/profile/${p.id}`)}
                  />
                  {current ? (
                    <BigButton variant="quiet" label="Needs practice" accessibilityLabel={`Cards ${p.name} needs to practice`} onPress={() => router.push('/practice')} />
                  ) : null}
                  <BigButton
                    variant="quiet"
                    label="Save progress"
                    accessibilityLabel={`Save progress of ${p.name}`}
                    onPress={() => void saveProgress('list', p.id)}
                  />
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
        <ProfileForm
          key={added}
          submitLabel="➕ Add profile"
          disabled={justAdded}
          onSubmit={async (info) => {
            await profileActions.add(info);
            setAdded((n) => n + 1);
            setJustAdded(true);
            setTimeout(() => setJustAdded(false), 1000);
          }}
        />
      </View>

      <View style={styles.panel}>
        <Text style={styles.h2} accessibilityRole="header">
          Move to another device
        </Text>
        <Text style={styles.label}>
          “Save progress” makes a file with a profile’s information, sets, cards, photos, settings and practice notes. On the other device,
          choose “Load progress” and pick that file.
        </Text>
        <Text style={styles.label}>
          The app itself never sends a profile anywhere. The only export it makes is the file you save. Anyone who has the file can see what is
          in it, so share it with care.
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
