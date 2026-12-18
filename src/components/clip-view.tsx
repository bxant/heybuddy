import { useEventListener } from 'expo';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { createContext, useContext, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { SURFACE_RADIUS } from '@/constants/theme';
import type { MediaAsset } from '@/lib/card-media';

/** A still moment before the first play, so a new card never starts with sudden movement. */
const START_MS = 400;
/** Rest between repeats. */
const REST_MS = 1500;

/** How the deck wants clips to play. CardDeck provides it. */
export const ClipPlayback = createContext({
  /** The side with the clip is facing the learner. */
  showing: true,
  /** Show the still poster, and play only when asked. */
  reduceMotion: false,
  /** Goes up by one each time the play button is pressed (reduce motion only). */
  requests: 0,
});

/** A short silent clip that loops with a rest between repeats. With reduce motion it plays once per request. */
export function ClipView({ src, poster, width, height }: { src: MediaAsset; poster: MediaAsset; width: number; height: number }) {
  const { showing, reduceMotion, requests } = useContext(ClipPlayback);
  const [handled, setHandled] = useState(requests);
  const [failed, setFailed] = useState(false);
  const player = useVideoPlayer(src, (p) => {
    p.muted = true;
    p.audioMixingMode = 'mixWithOthers'; // never interrupt music or a screen reader
  });
  const playing = showing && (!reduceMotion || requests > handled);

  // Each finished pass is counted, so the effect below runs again for the next one.
  const [passes, setPasses] = useState(0);
  useEventListener(player, 'playToEnd', () => {
    if (reduceMotion) setHandled(requests);
    else setPasses((n) => n + 1);
  });
  useEventListener(player, 'statusChange', ({ status }) => setFailed(status === 'error'));

  useEffect(() => {
    if (!playing) {
      player.pause();
      return;
    }
    const timer = setTimeout(() => player.replay(), reduceMotion ? 0 : passes > 0 ? REST_MS : START_MS);
    return () => clearTimeout(timer);
  }, [player, playing, reduceMotion, passes]);

  // Flipping the card ends a requested play (it must not start again by itself on the way back), and the
  // next look starts afresh, without the rest between repeats.
  useEffect(() => {
    if (showing) return;
    setHandled(requests);
    setPasses(0);
  }, [showing, requests]);

  return (
    <View style={[styles.box, { width, height }]} aria-hidden importantForAccessibility="no-hide-descendants">
      <VideoView
        player={player}
        style={{ width, height }}
        contentFit="contain"
        nativeControls={false}
        playsInline
        fullscreenOptions={{ enable: false }}
        allowsPictureInPicture={false}
        surfaceType="textureView"
      />
      {failed || (reduceMotion && !playing) ? <Image source={poster} style={StyleSheet.absoluteFill} contentFit="contain" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: SURFACE_RADIUS, overflow: 'hidden' },
});
