import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { PhrasePlayer } from '@/components/phrase-player';
import { Screen } from '@/components/screen';
import { TopicChoice } from '@/components/topic-choice';
import { UI } from '@/constants/theme';
import { DECK_MEDIA } from '@/data/card-media';
import { playableTopics, repliesTo, type PlayableSentence } from '@/lib/sentences';

const TOPICS = playableTopics(DECK_MEDIA.asl);

/** Choose a sentence, watch it in ASL, then answer it. */
export default function TalkBoard() {
  const [topic, setTopic] = useState(TOPICS[0]?.id);
  const [sentence, setSentence] = useState<PlayableSentence | null>(null);

  if (sentence) {
    return (
      <PhrasePlayer
        key={sentence.id}
        title={sentence.english}
        phrase={sentence.phrase}
        replies={repliesTo(DECK_MEDIA.asl, sentence.id)}
        onReply={setSentence}
        onDone={() => setSentence(null)}
      />
    );
  }

  return (
    <Screen
      title="Talk board"
      actions={
        <>
          <BackButton />
          <BigButton
            variant="quiet"
            label="Make your own"
            accessibilityLabel="Make your own phrase from single signs"
            onPress={() => router.push('/make-phrase')}
          />
        </>
      }>
      <Text style={styles.note}>
        {TOPICS.length > 0
          ? 'For adults: separate sign clips, played in order. Facial expression and flow are missing.'
          : 'This version of the app leaves out the sign clips, so it has no sentences to play.'}
      </Text>
      {TOPICS.length > 0 ? <TopicChoice topics={TOPICS} topic={topic} onChange={setTopic} /> : null}
      <View style={styles.list}>
        {TOPICS.find((t) => t.id === topic)?.sentences.map((s) => (
          <BigButton key={s.id} variant="quiet" label={s.english} onPress={() => setSentence(s)} style={styles.sentence} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { color: UI.chalkDim, fontSize: 16, lineHeight: 22 },
  list: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  // One column on a phone, two on a wide screen.
  sentence: { flexGrow: 1, flexBasis: 320 },
});
