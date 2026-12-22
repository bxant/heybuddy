import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { CardMediaView } from '@/components/card-media-view';
import { ClipPlayback } from '@/components/clip-view';
import { PlayClipButton } from '@/components/deck-controls';
import { TopicChoice } from '@/components/topic-choice';
import { TAP, UI } from '@/constants/theme';
import { SIGN_TOPICS, type SignTopicId } from '@/data/asl';
import { DECK_MEDIA } from '@/data/card-media';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { isSearching, leavesOutMostSigns, pickerSigns, type Sign } from '@/lib/word-sets';

const PREVIEW = { width: 280, height: 210 };
const THUMB = { width: 120, height: 90 };

/** One sign, playing as it does on a card: calm loop, or only on request with reduce motion. */
export function SignPreview({ sign }: { sign: Sign }) {
  const reduceMotion = useReduceMotion();
  const [requests, setRequests] = useState(0);
  return (
    <View style={styles.preview}>
      <ClipPlayback value={{ showing: true, reduceMotion, requests }}>
        <CardMediaView key={sign.id} media={sign.media} {...PREVIEW} word={sign.word} />
      </ClipPlayback>
      <Text style={styles.name}>{sign.word}</Text>
      {reduceMotion && sign.media.type === 'video' ? <PlayClipButton onPress={() => setRequests((n) => n + 1)} /> : null}
    </View>
  );
}

/** Search all of the app's ASL word signs or choose a topic, look at one, then use it. */
export function SignPicker({ onUse }: { onUse: (signId: string) => void }) {
  const [query, setQuery] = useState('');
  const [looking, setLooking] = useState<Sign | null>(null);
  const [topic, setTopic] = useState<SignTopicId>('asking');
  const searching = isSearching(query);
  const signs = pickerSigns(DECK_MEDIA.asl, query, topic);

  return (
    <View style={styles.picker}>
      {leavesOutMostSigns(DECK_MEDIA.asl) ? (
        <Text style={styles.label}>This version of the app leaves out most signs. Cards still show their word and pictures.</Text>
      ) : null}
      {looking ? (
        <View style={styles.looking}>
          <SignPreview sign={looking} />
          <BigButton
            label="Use this sign"
            accessibilityLabel={`Use the sign for ${looking.word}`}
            onPress={() => onUse(looking.id)}
          />
        </View>
      ) : null}
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search every sign"
        placeholderTextColor={UI.inkSoft}
        accessibilityLabel="Search every sign"
        autoCorrect={false}
        style={styles.input}
      />
      {/* A search looks in every topic, so there is no topic to choose then. */}
      {searching ? null : <TopicChoice topics={SIGN_TOPICS} topic={topic} onChange={setTopic} />}
      {signs.length === 0 ? (
        <Text style={styles.label} accessibilityLiveRegion="polite">
          {searching
            ? 'No sign found. Try another word, or clear the search to choose a topic.'
            : 'This topic has no signs to show. Choose another topic.'}
        </Text>
      ) : null}
      <View style={styles.grid}>
        {signs.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={`Look at the sign for ${s.word}`}
            accessibilityState={{ selected: looking?.id === s.id }}
            onPress={() => setLooking(s)}
            style={[styles.item, looking?.id === s.id && styles.itemActive]}>
            {s.media.type === 'video' ? (
              <Image source={s.media.poster} style={[THUMB, styles.thumb]} contentFit="cover" accessible={false} />
            ) : (
              <CardMediaView media={s.media} {...THUMB} word={s.word} />
            )}
            <Text style={styles.itemName}>{s.word}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: UI.chalkDim, fontSize: 18 },
  preview: { alignItems: 'center', gap: 8 },
  name: { color: UI.chalk, fontSize: 24, fontWeight: '700' },
  picker: { gap: 14 },
  looking: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 20 },
  input: {
    minHeight: TAP,
    backgroundColor: UI.paper,
    color: UI.ink,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 22,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  // The clear border keeps every item the same size when the selected one gets its ring.
  item: {
    backgroundColor: UI.raised,
    borderRadius: 14,
    borderWidth: 4,
    borderColor: 'transparent',
    padding: 4,
    width: THUMB.width + 16,
    alignItems: 'center',
    gap: 4,
  },
  itemActive: { borderColor: UI.accent },
  thumb: { borderRadius: 8 },
  itemName: { color: UI.chalk, fontSize: 18, textAlign: 'center' },
});
