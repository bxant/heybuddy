import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { Emoji } from '@/components/emoji';
import { UI } from '@/constants/theme';
import type { Backup } from '@/lib/backup';
import { PRACTICE_SET_ID, practiceGroups } from '@/lib/practice';
import type { Profile, ProfileContent } from '@/lib/profiles';

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** The learner found in a progress file. It can become a new profile, or replace one after a confirmation. */
export function LoadProgress({ backup, profiles, onRestore, onClose }: {
  backup: Backup;
  /** The profiles on this device. */
  profiles: Profile[];
  /** Resolves to true when the profile is stored. */
  onRestore: (content: ProfileContent, replaceId?: string) => Promise<boolean>;
  onClose: () => void;
}) {
  /** What happened to the learner, once loaded. */
  const [loaded, setLoaded] = useState<string | null>(null);
  const [replacing, setReplacing] = useState<{ target?: Profile } | null>(null);
  const [busy, setBusy] = useState(false);
  const saved = new Date(backup.savedAt);
  const p = backup.profile;
  // The practice set only points to cards that are counted elsewhere.
  const sets = p.sets.filter((s) => s.id !== PRACTICE_SET_ID);
  const cards = sets.reduce((n, s) => n + s.cards.length, 0);
  const noted = practiceGroups(p.practice, p.sets).reduce((n, g) => n + g.cards.length, 0);
  const target = replacing?.target;

  const restore = async (into?: Profile) => {
    setBusy(true);
    if (await onRestore(p, into?.id)) setLoaded(into ? `✓ Loaded in place of ${into.name}` : '✓ Added as a new profile');
    setReplacing(null);
    setBusy(false);
  };

  return (
    <View style={styles.box}>
      <Text style={styles.label}>
        {Number.isNaN(saved.getTime()) ? 'In this file:' : `In this file, saved on ${saved.toLocaleDateString()}:`}
      </Text>
      <View style={styles.learner}>
        <View style={styles.row}>
          <Emoji char={p.avatar} size={44} />
          <View style={styles.info}>
            <Text style={styles.name}>{p.name}</Text>
            <Text style={styles.label}>
              {plural(sets.length, 'set')}, {plural(cards, 'card')}
              {noted > 0 ? `, ${plural(noted, 'card')} noted for practice` : ''}
            </Text>
          </View>
        </View>
        {loaded ? (
          <Text style={styles.done} accessibilityLiveRegion="polite">
            {loaded}
          </Text>
        ) : !replacing ? (
          <View style={styles.row}>
            <BigButton label="➕ Add as new" accessibilityLabel={`Add ${p.name} as a new profile`} disabled={busy} onPress={() => void restore()} />
            <BigButton
              variant="quiet"
              label="Replace a profile"
              accessibilityLabel={`Replace a profile on this device with ${p.name}`}
              disabled={busy}
              onPress={() => setReplacing({})}
            />
          </View>
        ) : target ? (
          <>
            <Text style={styles.text}>
              Replace {target.name} with {p.name} from the file? The profile information, sets, photos, settings and
              practice notes {target.name} has on this device will be deleted.
            </Text>
            <View style={styles.row}>
              <BigButton
                variant="danger"
                label={`Replace ${target.name}`}
                accessibilityLabel={`Confirm: replace ${target.name}`}
                disabled={busy}
                onPress={() => void restore(target)}
              />
              <BigButton variant="quiet" label={`Keep ${target.name}`} disabled={busy} onPress={() => setReplacing(null)} />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.text}>Which profile on this device should {p.name} replace?</Text>
            <View style={styles.row}>
              {profiles.map((q) => (
                <BigButton
                  key={q.id}
                  variant="quiet"
                  label={`${q.avatar} ${q.name}`}
                  accessibilityLabel={`Replace ${q.name}`}
                  onPress={() => setReplacing({ target: q })}
                />
              ))}
              <BigButton variant="quiet" label="Cancel" onPress={() => setReplacing(null)} />
            </View>
          </>
        )}
      </View>
      <View style={styles.row}>
        <BigButton variant="quiet" label={loaded ? 'Close' : 'Cancel'} disabled={busy} onPress={onClose} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 14 },
  learner: { backgroundColor: UI.boardDeep, borderRadius: 16, padding: 16, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
  info: { flexShrink: 1 },
  name: { color: UI.chalk, fontSize: 24, fontWeight: '700' },
  label: { color: UI.chalkDim, fontSize: 18 },
  text: { color: UI.chalk, fontSize: 20 },
  done: { color: UI.gentle, fontSize: 20, fontWeight: '600' },
});
