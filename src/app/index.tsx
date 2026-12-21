import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Emoji } from '@/components/emoji';
import { BigButton } from '@/components/big-button';
import { Screen } from '@/components/screen';
import { BEHAVIOR, CHALK_FONT, letterColor, SURFACE, UI } from '@/constants/theme';
import { resolveSet } from '@/lib/practice';
import { setIcon } from '@/lib/set-icon';
import type { CardSet } from '@/lib/types';
import { useAppState } from '@/state/app-state';

function deckIcon(set: CardSet): string {
  if (set.kind === 'colors') return '🎨';
  return set.cards[0]?.pictures[0]?.emoji ?? '🔤';
}

/** Home deck tile: every tile is the same board slab; the deck's color is carried only by its chalk title. */
function Tile({ icon, title, subtitle, color, onPress, a11y, width }: {
  width: number;
  icon: string;
  title: string;
  subtitle?: string;
  color: string;
  onPress: () => void;
  a11y: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, { width }, pressed && { opacity: 0.85 }]}>
      <View style={styles.iconDisc}>
        <Emoji char={icon} size={60} />
      </View>
      {/* Shrink long titles (Essentials, Numbers) so they stay inside narrow phone tiles. */}
      <Text style={[styles.tileTitle, { color, fontSize: Math.min(40, (width - 40) / (title.length * 0.6)) }]} numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? <Text style={styles.tileSub}>{subtitle}</Text> : null}
    </Pressable>
  );
}

/** A home section: a chalk heading over a row of tiles. Every section looks the same and nothing boxes it. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.sectionBlock}>
      <Text style={styles.section} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.grid}>{children}</View>
    </View>
  );
}

export default function Home() {
  const { builtIn, customSets, profile } = useAppState();
  const { width: winW } = useWindowDimensions();
  // Two tiles per row on phones, fixed-size tiles on wider screens.
  const tileW = winW < 480 ? Math.floor((winW - 40 - 16) / 2) : 200;
  const alphabet = builtIn.filter((s) => s.kind === 'alphabet');
  const colors = builtIn.filter((s) => s.kind === 'colors');

  return (
    <Screen
      title="heyBuddy!"
      actions={
        <>
          <BigButton
            variant="quiet"
            label={`${profile.avatar} ${profile.name}`}
            accessibilityLabel={`Profile: ${profile.name}. Change learner`}
            onPress={() => router.push('/profiles')}
          />
          <BigButton
            variant="quiet"
            label="✏️ Make & edit sets"
            accessibilityLabel="Make and edit card sets"
            onPress={() => router.push('/caregiver')}
          />
          <BigButton
            variant="quiet"
            label="Credits"
            accessibilityLabel="Credits: who made the pictures, clips and app"
            onPress={() => router.push('/credits')}
          />
        </>
      }>
      <Section title="Letters and colors">
        {alphabet.map((s, i) => (
          <Tile
            width={tileW}
            key={s.id}
            icon={deckIcon(s)}
            title="ABC"
            subtitle={s.name.replace('ABC · ', '')}
            color={letterColor(i)}
            a11y={`Alphabet cards, ${s.name.replace('ABC · ', '')} pictures`}
            onPress={() => router.push(`/deck/${s.id}`)}
          />
        ))}
        {colors.map((s) => (
          <Tile
            width={tileW}
            key={s.id}
            icon="🎨"
            title="Colors"
            color={letterColor(2)}
            a11y="Color cards"
            onPress={() => router.push(`/deck/${s.id}`)}
          />
        ))}
      </Section>

      <Section title="Math">
        <Tile
          width={tileW}
          icon="🍒"
          title="Numbers"
          subtitle="Count 1 to 10"
          color={letterColor(1)}
          a11y="Numbers: counting cards from 1 to 10"
          onPress={() => router.push('/numbers')}
        />
        <Tile
          width={tileW}
          icon="🍎"
          title="Math"
          subtitle="Add and take away"
          color={letterColor(3)}
          a11y="Math: adding and taking away with pictures"
          onPress={() => router.push('/math')}
        />
      </Section>

      <Section title="Behavior">
        <Tile
          width={tileW}
          icon="🙏"
          title="Okay"
          subtitle="Green cards"
          color={BEHAVIOR.okay.chalk}
          a11y="Okay behaviors: green cards"
          onPress={() => router.push('/cards/okay-behaviors')}
        />
        <Tile
          width={tileW}
          icon="✋"
          title="Not okay"
          subtitle="Navy cards"
          color={BEHAVIOR.notOkay.chalk}
          a11y="Not-okay behaviors: navy cards"
          onPress={() => router.push('/cards/not-okay-behaviors')}
        />
      </Section>

      <Section title="ASL">
        <Tile
          width={tileW}
          icon="🤟"
          title="Signs"
          subtitle="Sign language"
          color={letterColor(5)}
          a11y="A S L: sign language cards"
          onPress={() => router.push('/cards/asl')}
        />
        <Tile
          width={tileW}
          icon="🔤"
          title="ABC"
          subtitle="Sign letters"
          color={letterColor(6)}
          a11y="A S L alphabet: sign language letters A to Z"
          onPress={() => router.push('/cards/asl-alphabet')}
        />
        <Tile
          width={tileW}
          icon="🗣️"
          title="Talk"
          subtitle="Make a phrase"
          color={letterColor(7)}
          a11y="Talk board: make a phrase in A S L"
          onPress={() => router.push('/talk')}
        />
      </Section>

      {customSets.length > 0 ? (
        <Section title="My sets">
          {customSets.map((set) => resolveSet(set, customSets)).map((s, i) => (
            <Tile
              width={tileW}
              key={s.id}
              icon={setIcon(s)}
              title={s.name}
              subtitle={`${s.cards.length} ${s.cards.length === 1 ? 'card' : 'cards'}`}
              color={letterColor(i + 4)}
              a11y={`My set ${s.name}`}
              onPress={() => router.push(`/deck/${s.id}`)}
            />
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionBlock: { gap: 12 },
  section: { fontFamily: CHALK_FONT, fontSize: 30, color: UI.chalkDim },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  tile: {
    ...SURFACE,
    minHeight: 180,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  iconDisc: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: UI.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: { fontFamily: CHALK_FONT, fontSize: 40, textAlign: 'center' },
  tileSub: { color: UI.chalk, fontSize: 20, textAlign: 'center' },
});
