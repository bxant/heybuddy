import { useEventListener } from 'expo';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { CardMediaView } from '@/components/card-media-view';
import { Screen } from '@/components/screen';
import { SignStill } from '@/components/sign-still';
import { CHALK_FONT, SURFACE_RADIUS, UI } from '@/constants/theme';
import type { MediaAsset } from '@/lib/card-media';
import { CLIP_LAYER, phraseText, POSTER_LAYER } from '@/lib/phrase';
import type { Sign } from '@/lib/word-sets';

/** A still moment before each sign, so one sign does not run into the next. */
const START_MS = 300;
/** How long a sign without a clip stays up. */
const STILL_MS = 2000;
/** Moves on if a clip never reports its end. Every clip is much shorter. */
const STUCK_MS = 12000;

type Size = { width: number; height: number };

/**
 * A phrase in ASL: each sign's clip once, in order, large, with its word under it. It stops on the last sign.
 * Pressing Sign it asked for this movement, so it also plays with reduce motion on; nothing repeats by itself.
 */
export function PhrasePlayer({ phrase, onDone }: { phrase: Sign[]; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(0);
  const [area, setArea] = useState<Size | null>(null);
  const sign = phrase[step];
  const next = () => setStep((s) => Math.min(s + 1, phrase.length - 1));

  const height = area ? Math.min(area.height - WORD_H, (area.width * 3) / 4, 540) : 0;
  const box = { width: (height * 4) / 3, height };
  const still = Math.min(88, area ? (area.width - 8 * (phrase.length - 1)) / phrase.length : 0);

  return (
    <Screen title="Talk board" scroll={false}>
      <View style={styles.stage} onLayout={(e) => setArea(e.nativeEvent.layout)}>
        {height > 0 ? (
          <>
            {sign.media.type === 'video' ? (
              <ClipOnce key={`${round}-${step}`} src={sign.media.src} poster={sign.media.poster} {...box} onEnd={next} />
            ) : (
              <StillOnce key={`${round}-${step}`} sign={sign} {...box} onEnd={next} />
            )}
            <Text style={styles.word} accessibilityLiveRegion="polite" numberOfLines={1} adjustsFontSizeToFit>
              {sign.word}
            </Text>
          </>
        ) : null}
      </View>
      {phrase.length > 1 ? (
        <View style={styles.row} accessible accessibilityLabel={phraseText(phrase)}>
          {phrase.map((s, i) => (
            <View key={i} style={i === step ? null : styles.waiting}>
              <SignStill sign={s} width={still} />
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.row}>
        <BigButton
          variant="quiet"
          label="🔁 Again"
          accessibilityLabel="Play the phrase again"
          onPress={() => {
            setStep(0);
            setRound((r) => r + 1);
          }}
          style={styles.button}
        />
        <BigButton label="✓ Done" accessibilityLabel="Done: start a new phrase" onPress={onDone} style={styles.button} />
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

const styles = StyleSheet.create({
  stage: { flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center' },
  clip: { borderRadius: SURFACE_RADIUS, overflow: 'hidden' },
  word: { fontFamily: CHALK_FONT, color: UI.chalk, fontSize: 56, lineHeight: WORD_H, height: WORD_H, textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  waiting: { opacity: 0.4 },
  button: { minHeight: 80, flexGrow: 1, maxWidth: 280 },
});
