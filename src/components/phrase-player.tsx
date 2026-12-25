import { useEventListener } from 'expo';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { CardMediaView } from '@/components/card-media-view';
import { Screen } from '@/components/screen';
import { SignOrder } from '@/components/sign-order';
import { CHALK_FONT, SURFACE_RADIUS, TAP, UI } from '@/constants/theme';
import type { MediaAsset } from '@/lib/card-media';
import { CLIP_LAYER, PHRASE_START, playFrom, POSTER_LAYER, signEnded } from '@/lib/phrase';
import type { PlayableSentence } from '@/lib/sentences';
import type { Sign } from '@/lib/word-sets';

/** A still moment before each sign, so one sign does not run into the next. */
const START_MS = 300;
/** How long a sign without a clip stays up. */
const STILL_MS = 2000;
/** Moves on if a clip never reports its end. Every clip is much shorter. */
const STUCK_MS = 12000;

type Size = { width: number; height: number };

type Props = {
  title: string;
  phrase: Sign[];
  /** What the other person could answer. */
  replies?: PlayableSentence[];
  onReply?: (reply: PlayableSentence) => void;
  onDone: () => void;
};

/**
 * A phrase in ASL: each sign's clip once, in order, large, with its word under it. Then it offers the replies, or
 * stops on the last sign when there are none. A tap on a word plays the phrase from that sign.
 * Only the clip that is playing is loaded.
 * The learner asked for this movement, so it also plays with reduce motion on; nothing repeats by itself.
 */
export function PhrasePlayer({ title, phrase, replies = [], onReply, onDone }: Props) {
  const { width: winW, height: winH } = useWindowDimensions();
  const [at, setAt] = useState(PHRASE_START);
  const [body, setBody] = useState<Size | null>(null);
  const [area, setArea] = useState<Size | null>(null);
  const answering = at.step === phrase.length && replies.length > 0;
  const shown = Math.min(at.step, phrase.length - 1);
  const sign = phrase[shown];
  const next = () => setAt((now) => signEnded(now, at, phrase.length));
  // On a phone on its side the words and buttons go beside the clip: under it they left almost no height for it.
  const beside = winH < 500 && winW > winH;

  // Under the clip, the words may take its height down to CLIP_SHARE of the player.
  const clipMin = body && !beside ? WORD_H + GAP + Math.min(body.height * CLIP_SHARE, (body.width * 3) / 4, CLIP_MAX_H) : 0;
  const room = body ? Math.max(TAP, body.height - clipMin - GAP - BUTTON_H) : 0;

  const height = area ? Math.min(area.height - WORD_H, (area.width * 3) / 4, CLIP_MAX_H) : 0;
  const box = { width: (height * 4) / 3, height };
  // adjustsFontSizeToFit does nothing on web, where "Understand" was cut off on a small phone.
  const wordSize = area ? Math.min(56, area.width / (sign.word.length * 0.55)) : 56;

  return (
    <Screen title={title} titleSize={32} scroll={false}>
      <View style={[styles.body, beside && styles.beside]} onLayout={(e) => setBody(e.nativeEvent.layout)}>
        <View style={styles.stage} onLayout={(e) => setArea(e.nativeEvent.layout)}>
          {answering ? (
            <ScrollView style={styles.answers} contentContainerStyle={styles.answerList}>
              <Text style={styles.prompt} accessibilityLiveRegion="polite">
                Choose an answer
              </Text>
              {replies.map((r) => (
                <BigButton key={r.id} label={r.english} onPress={() => onReply?.(r)} />
              ))}
            </ScrollView>
          ) : height > 0 ? (
            <>
              {sign.media.type === 'video' ? (
                <ClipOnce key={`${at.play}-${shown}`} src={sign.media.src} poster={sign.media.poster} {...box} onEnd={next} />
              ) : (
                <StillOnce key={`${at.play}-${shown}`} sign={sign} {...box} onEnd={next} />
              )}
              <Text style={[styles.word, { fontSize: wordSize }]} accessibilityLiveRegion="polite" numberOfLines={1} adjustsFontSizeToFit>
                {sign.word}
              </Text>
            </>
          ) : null}
        </View>
        <View style={[styles.controls, beside && styles.half]}>
          {phrase.length > 1 && body ? (
            // The signs in ASL order, so they can be compared with the English above.
            <SignOrder
              phrase={phrase}
              current={answering ? null : shown}
              play={at.play}
              room={room}
              onPlay={(i) => setAt((now) => playFrom(now, i))}
            />
          ) : null}
          <View style={styles.row}>
            <BigButton
              variant="quiet"
              label="🔁 Again"
              accessibilityLabel="Play the phrase again"
              onPress={() => setAt((now) => playFrom(now, 0))}
              style={styles.button}
            />
            <BigButton label="✓ Done" accessibilityLabel="Done: go back" onPress={onDone} style={styles.button} />
          </View>
        </View>
      </View>
    </Screen>
  );
}

export function ClipOnce({ src, poster, width, height, onEnd }: Size & { src: MediaAsset; poster: MediaAsset; onEnd: () => void }) {
  const [failed, setFailed] = useState(false);
  const player = useVideoPlayer(src, (p) => {
    p.muted = true;
    p.audioMixingMode = 'mixWithOthers';
  });
  const end = useRef(onEnd);
  end.current = onEnd;

  useEventListener(player, 'playToEnd', () => end.current());
  useEventListener(player, 'statusChange', ({ status }) => setFailed(status === 'error'));

  useEffect(() => {
    if (failed) return;
    const start = setTimeout(() => player.replay(), START_MS);
    return () => clearTimeout(start);
  }, [player, failed]);

  // A clip that can't play shows its still for a moment, and the phrase goes on.
  useEffect(() => {
    const timer = setTimeout(() => end.current(), failed ? STILL_MS : STUCK_MS);
    return () => clearTimeout(timer);
  }, [failed]);

  return (
    <View style={[styles.clip, { width, height }]} aria-hidden importantForAccessibility="no-hide-descendants">
      {/* Under the clip, so there is no blank moment while it loads. Both layers are positioned: see CLIP_LAYER. */}
      <Image source={poster} style={POSTER_LAYER} contentFit="contain" />
      {failed ? null : (
        <VideoView
          player={player}
          style={[CLIP_LAYER, { width, height }]}
          contentFit="contain"
          nativeControls={false}
          playsInline
          fullscreenOptions={{ enable: false }}
          allowsPictureInPicture={false}
          surfaceType="textureView"
        />
      )}
    </View>
  );
}

/** A sign without a clip: its usual card media (drawings, or "Photo coming soon") for a moment. */
function StillOnce({ sign, width, height, onEnd }: Size & { sign: Sign; onEnd: () => void }) {
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    const timer = setTimeout(() => end.current(), STILL_MS);
    return () => clearTimeout(timer);
  }, []);
  return <CardMediaView media={sign.media} width={width} height={height} word={sign.word} />;
}

const WORD_H = 84;
const BUTTON_H = 80;
const GAP = 8;
const CLIP_MAX_H = 540;
/** The least of the player's height that the clip keeps when a phrase has many words. */
const CLIP_SHARE = 0.4;

const styles = StyleSheet.create({
  body: { flex: 1, minHeight: 0, gap: GAP },
  beside: { flexDirection: 'row', alignItems: 'stretch', gap: 20 },
  controls: { gap: GAP, justifyContent: 'center' },
  half: { flex: 1, minWidth: 0 },
  stage: { flex: 1, minHeight: 0, minWidth: 0, alignItems: 'center', justifyContent: 'center' },
  clip: { borderRadius: SURFACE_RADIUS, overflow: 'hidden' },
  word: { fontFamily: CHALK_FONT, color: UI.chalk, lineHeight: WORD_H, height: WORD_H, textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  answers: { alignSelf: 'stretch' },
  answerList: { flexGrow: 1, justifyContent: 'center', alignItems: 'stretch', gap: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  prompt: { color: UI.chalkDim, fontSize: 22, textAlign: 'center' },
  button: { minHeight: BUTTON_H, flexGrow: 1, maxWidth: 280 },
});
