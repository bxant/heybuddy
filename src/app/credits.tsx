import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { CreditLink } from '@/components/credit-link';
import { Screen } from '@/components/screen';
import { CHALK_FONT, UI } from '@/constants/theme';
import { DECK_MEDIA } from '@/data/card-media';
import { APP_CREDIT } from '@/data/credit-sources';
import { creditSections, type CreditSection } from '@/lib/credits';

const SECTIONS = creditSections(DECK_MEDIA);

/** Every picture or clip from one source, closed until asked for. */
function Items({ section }: { section: CreditSection }) {
  const [open, setOpen] = useState(false);
  const { items, noun, title } = section;
  if (!noun || items.length === 0) return null;
  const count = items.length === 1 ? `1 ${noun.one}` : `all ${items.length} ${noun.many}`;
  const action = `${open ? 'Hide' : 'Show'} ${count}`;
  return (
    <>
      <BigButton
        variant="quiet"
        label={action}
        accessibilityLabel={`${action} from ${title}`}
        onPress={() => setOpen(!open)}
        style={styles.toggle}
      />
      {open ? (
        <View style={styles.wrap}>
          {items.map((i) =>
            i.url ? (
              <CreditLink key={i.key} label={i.card} detail={i.title} url={i.url} />
            ) : (
              <Text key={i.key} style={styles.text}>{`${i.card}: ${i.title}`}</Text>
            ),
          )}
        </View>
      ) : null}
    </>
  );
}

function Source({ section }: { section: CreditSection }) {
  const { title, use, license, attribution, notes, links } = section;
  return (
    <View style={styles.panel}>
      <Text style={styles.h2} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.text}>{use}</Text>
      {attribution ? <Text style={styles.credit}>{attribution}</Text> : null}
      {notes.map((n) => (
        <Text key={n.label} style={styles.text}>{`${n.label}: ${n.text}`}</Text>
      ))}
      {license && !license.url ? <Text style={styles.text}>{`License: ${license.name}`}</Text> : null}
      <View style={styles.wrap}>
        {license?.url ? <CreditLink label={`License: ${license.name}`} url={license.url} showUrl /> : null}
        {links.map((l) => (
          <CreditLink key={l.url} label={l.label} url={l.url} showUrl />
        ))}
      </View>
      <Items section={section} />
    </View>
  );
}

export default function Credits() {
  return (
    <Screen title="Credits" actions={<BackButton />}>
      <View style={styles.panel}>
        <Text style={styles.h2} accessibilityRole="header">
          heyBuddy!
        </Text>
        <Text style={styles.credit}>{APP_CREDIT.text}</Text>
        <Text style={styles.text}>{APP_CREDIT.copyright}</Text>
        <Text style={styles.text}>The pictures, clips and font below are not under the MIT license. Each keeps its own.</Text>
        <View style={styles.wrap}>
          <CreditLink label="Code on GitHub" url={APP_CREDIT.url} showUrl />
        </View>
      </View>
      {SECTIONS.map((s) => (
        <Source key={s.id} section={s} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: UI.board, borderRadius: 20, padding: 20, gap: 14 },
  h2: { fontFamily: CHALK_FONT, fontSize: 32, color: UI.chalk },
  credit: { color: UI.chalk, fontSize: 20, lineHeight: 30 },
  text: { color: UI.chalkDim, fontSize: 20, lineHeight: 30 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  toggle: { alignSelf: 'flex-start' },
});
