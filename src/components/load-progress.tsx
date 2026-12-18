import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { Emoji } from '@/components/emoji';
import { UI } from '@/constants/theme';
import type { Backup } from '@/lib/backup';
import type { Profile, ProfileContent } from '@/lib/profiles';

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** The learners found in a progress file. Each can become a new profile, or replace one after a confirmation. */
export function LoadProgress({ backup, profiles, onRestore, onClose }: {
  backup: Backup;
  /** The profiles on this device. */
  profiles: Profile[];
  /** Resolves to true when the profile is stored. */
  onRestore: (content: ProfileContent, replaceId?: string) => Promise<boolean>;
  onClose: () => void;
}) {
  /** What happened to each learner of the file, by position. */
  const [loaded, setLoaded] = useState<Record<number, string>>({});
  const [replacing, setReplacing] = useState<{ index: number; target?: Profile } | null>(null);
  const [busy, setBusy] = useState(false);
  const saved = new Date(backup.savedAt);
  const waiting = backup.profiles.map((_, i) => i).filter((i) => !loaded[i]);

  const restore = async (indexes: number[], target?: Profile) => {
    setBusy(true);
    for (const i of indexes) {
      if (!(await onRestore(backup.profiles[i], target?.id))) break;
      setLoaded((l) => ({ ...l, [i]: target ? `✓ Loaded in place of ${target.name}` : '✓ Added as a new profile' }));
    }
    setReplacing(null);
    setBusy(false);
  };

  return (
    <View style={styles.box}>
      <Text style={styles.label}>
        {Number.isNaN(saved.getTime()) ? 'In this file:' : `In this file, saved on ${saved.toLocaleDateString()}:`}
      </Text>
      {backup.profiles.map((p, i) => {
        const cards = p.sets.reduce((n, s) => n + s.cards.length, 0);
        const target = replacing?.index === i ? replacing.target : undefined;
        return (
          <View key={i} style={styles.learner}>
            <View style={styles.row}>
              <Emoji char={p.avatar} size={44} />
              <View style={styles.info}>
                <Text style={styles.name}>{p.name}</Text>
                <Text style={styles.label}>
                  {plural(p.sets.length, 'set')}, {plural(cards, 'card')}
                  {p.practice.length > 0 ? `, ${plural(p.practice.length, 'card')} noted for practice` : ''}
                </Text>
              </View>
            </View>
            {loaded[i] ? (
              <Text style={styles.done} accessibilityLiveRegion="polite">
                {loaded[i]}
              </Text>
            ) : replacing?.index !== i ? (
              <View style={styles.row}>
                <BigButton label="➕ Add as new" accessibilityLabel={`Add ${p.name} as a new profile`} disabled={busy} onPress={() => void restore([i])} />
                <BigButton
                  variant="quiet"
                  label="Replace a profile"
                  accessibilityLabel={`Replace a profile on this device with ${p.name}`}
                  disabled={busy}
                  onPress={() => setReplacing({ index: i })}
                />
              </View>
            ) : target ? (
              <>
                <Text style={styles.text}>
                  Replace {target.name} with {p.name} from the file? The sets, photos, settings and practice notes {target.name} has
                  on this device will be deleted.
                </Text>
                <View style={styles.row}>
                  <BigButton
                    variant="danger"
                    label={`Replace ${target.name}`}
                    accessibilityLabel={`Confirm: replace ${target.name}`}
                    disabled={busy}
                    onPress={() => void restore([i], target)}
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
                      onPress={() => setReplacing({ index: i, target: q })}
                    />
                  ))}
                  <BigButton variant="quiet" label="Cancel" onPress={() => setReplacing(null)} />
                </View>
              </>
            )}
          </View>
        );
      })}
      <View style={styles.row}>
        {waiting.length > 1 ? (
          <BigButton label="➕ Add all as new" accessibilityLabel="Add all as new profiles" disabled={busy} onPress={() => void restore(waiting)} />
        ) : null}
        <BigButton variant="quiet" label={waiting.length > 0 ? 'Cancel' : 'Close'} disabled={busy} onPress={onClose} />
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
