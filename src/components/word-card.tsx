import { StyleSheet, Text, View } from 'react-native';

import type { DeckCard } from '@/components/card-deck';
import { CardMediaView } from '@/components/card-media-view';
import { PictureView } from '@/components/picture-view';
import { CHALK_FONT, UI } from '@/constants/theme';
import { DECK_MEDIA } from '@/data/card-media';
import type { Card } from '@/lib/types';
import { findSign, fitFontSize, signMeaning, type Sign } from '@/lib/word-sets';

/** A card from a words set: the word and its pictures on the front, the ASL sign on the back. */
export function wordDeckCard(card: Card, width: number, height: number): DeckCard {
  const sign = findSign(DECK_MEDIA.asl, card.signId);
  const meaning = sign && signMeaning(card.word, sign);
  const face = <WordFace card={card} width={width} height={height} />;
  const name = card.word || 'A picture card';
  return {
    key: card.key,
    frontLabel: `${name}. Tap to flip${sign ? ' and see the sign' : ''}.`,
    backLabel: sign ? `The A S L sign for ${sign.word}. Tap to flip back.` : `${name}. No sign yet. Tap to flip back.`,
    clipSide: sign?.media.type === 'video' ? 'back' : undefined,
    frontBackground: UI.paper,
    front: (
      <>
        {face}
        <Text style={styles.hint}>tap to flip</Text>
      </>
    ),
    // Signs sit on the chalkboard, as in the ASL deck. Without a sign, the back repeats the word and pictures.
    backBackground: sign ? UI.board : undefined,
    back: sign ? <SignFace sign={sign} meaning={meaning} width={width} height={height} /> : face,
  };
}

function WordFace({ card, width, height }: { card: Card; width: number; height: number }) {
  const n = card.pictures.length;
  const boxW = width - 48;
  const boxH = height - 88; // clear of the hint
  const pic = n > 0 ? Math.min((boxW - 16 * (n - 1)) / n, boxH * (card.word ? 0.5 : 0.9), 240) : 0;
  const textH = boxH - (n > 0 ? pic + 16 : 0);
  const size = fitFontSize(card.word, boxW, textH, 120);
  return (
    <View style={[styles.face, { width: boxW }]}>
      {card.word ? <Text style={[styles.word, { fontSize: size, lineHeight: size * 1.2 }]}>{card.word}</Text> : null}
      {n > 0 ? (
        <View style={styles.pictures}>
          {card.pictures.map((p) => (
            <PictureView key={p.id} picture={p} size={pic} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function SignFace({ sign, meaning, width, height }: { sign: Sign; meaning?: string; width: number; height: number }) {
  return (
    <View style={styles.face}>
      <CardMediaView media={sign.media} width={width - 48} height={height - (meaning ? 100 : 48)} word={sign.word} />
      {meaning ? <Text style={styles.meaning}>{meaning}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  face: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  word: { fontFamily: CHALK_FONT, color: UI.ink, textAlign: 'center' },
  pictures: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  hint: { position: 'absolute', bottom: 12, color: UI.inkSoft, fontSize: 18 },
  meaning: { color: UI.chalk, fontSize: 26, lineHeight: 34, fontWeight: '600', textAlign: 'center' },
});
