/**
 * Faces and labels of the built-in decks' cards. The decks' own screens and "My sets" both draw their
 * cards from here, so a card looks the same wherever it appears.
 */
import { StyleSheet, Text, View } from 'react-native';

import type { DeckCard } from '@/components/card-deck';
import { CardMediaView } from '@/components/card-media-view';
import { ChalkLetter } from '@/components/chalk-letter';
import { CountPictures, PER_ROW, rowsOf } from '@/components/count-pictures';
import { Emoji } from '@/components/emoji';
import { setDeckCard } from '@/components/flip-card';
import { CHALK_FONT, letterColor, UI } from '@/constants/theme';
import { DECK_MEDIA } from '@/data/card-media';
import { isPlaceholder, mediaFor } from '@/lib/card-media';
import type { CatalogCard } from '@/lib/catalog';
import { answerText, equationText, problemText, signOf, type MathProblem } from '@/lib/math';
import { countPhrase, numberBackText, type NumberCard } from '@/lib/numbers';
import { pictureBackText, type PictureCard, type PictureDeck } from '@/lib/picture-decks';
import { LETTERS } from '@/lib/sets';
import { fitFontSize } from '@/lib/word-sets';

/** A built-in card, as its own deck shows it. */
export function catalogDeckCard(card: CatalogCard, width: number, height: number): DeckCard {
  const { item } = card;
  switch (item.kind) {
    case 'theme':
      return setDeckCard(item.card, item.theme.kind, width, height);
    case 'number':
      return numberCard(item.card, width, height);
    case 'math':
      return mathCard(item.problem, 0, width, height);
    case 'picture':
      return pictureCard(item.deck, item.card, width, height);
  }
}

/** Front and back of one request, ASL sign or ASL letter card. */
export function pictureCard(deck: PictureDeck, card: PictureCard, width: number, height: number): DeckCard {
  const media = mediaFor(DECK_MEDIA[deck.id], card.id);
  const placeholder = isPlaceholder(media);
  const letter = deck.kind === 'asl-letter';
  const request = deck.kind === 'request';
  const what = request ? 'A picture' : letter ? 'An A S L letter' : 'An A S L sign';
  const box = { w: width - 56, h: height - 110 };

  return {
    key: card.id,
    frontLabel: placeholder
      ? `${card.label}. The ${deck.kind === 'asl' ? 'sign photo' : 'picture'} is coming soon. Tap to flip.`
      : `${what}. Tap to flip and see what it is.`,
    backLabel: `${pictureBackText(card)} Tap to flip back.`,
    clipSide: media.type === 'video' ? 'front' : undefined,
    // An ASL letter flips to the chalkboard, like the front of an ABC card.
    backBackground: letter ? UI.board : undefined,
    front: (
      <>
        <CardMediaView media={media} width={box.w} height={box.h} word={card.label} plate={request || letter} />
        <Text style={styles.hint}>tap to flip</Text>
      </>
    ),
    back: letter ? (
      <ChalkLetter
        letter={card.label}
        fontSize={height * 0.62}
        lineHeight={height * 0.8}
        color={letterColor(LETTERS.indexOf(card.label))}
      />
    ) : card.sentence ? (
      <SentenceBack label={card.label} sentence={card.sentence} width={width} height={height} />
    ) : (
      <SignBack card={card} width={width} height={height} />
    ),
  };
}

/** Back of a request card: its word, large, and the sentence that explains it. */
function SentenceBack({ label, sentence, width, height }: { label: string; sentence: string; width: number; height: number }) {
  const inner = width - 48;
  const sentenceSize = fitFontSize(sentence, inner, height * 0.3, 36);
  return (
    <View style={styles.back}>
      <Text style={[styles.label, { fontSize: fitFontSize(label, inner, height * 0.45, 112), color: UI.ink }]}>{label}</Text>
      <Text style={[styles.sentence, { fontSize: sentenceSize, lineHeight: sentenceSize * 1.25 }]}>{sentence}</Text>
    </View>
  );
}

function SignBack({ card, width, height }: { card: PictureCard; width: number; height: number }) {
  const wordSize = Math.min(height * 0.2, (width - 60) / Math.max(card.label.length * 0.55, 3), 120);
  return (
    <View style={styles.back}>
      <Text style={[styles.label, { fontSize: wordSize, color: UI.ink }]}>{card.label}</Text>
      {card.emoji ? <Emoji char={card.emoji} size={Math.min(140, height * 0.28)} /> : null}
    </View>
  );
}

export function numberCard(card: NumberCard, width: number, height: number): DeckCard {
  // Front: that many objects in rows of five; as big as the card allows.
  const size = Math.min(96, (width - 60) / (Math.min(PER_ROW, card.n) * 1.16), (height - 90) / (rowsOf(card.n) * 1.16));
  const numeralSize = Math.min(height * 0.5, 300);
  return {
    key: `${card.n}`,
    frontLabel: `Some ${card.object.many} to count. Tap to flip and see the number.`,
    backLabel: `${numberBackText(card)} Tap to flip back.`,
    front: (
      <>
        <CountPictures emoji={card.object.emoji} count={card.n} size={size} />
        <Text style={styles.numHint}>tap to flip</Text>
      </>
    ),
    back: (
      <View style={styles.numBack}>
        <Text
          style={[styles.numeral, { fontSize: numeralSize, lineHeight: numeralSize * 1.1, color: UI.ink }]}
          importantForAccessibility="no">
          {card.n}
        </Text>
        <Text style={[styles.numWord, { fontSize: Math.min(56, width / 10), color: UI.inkSoft }]}>
          {countPhrase(card)}
        </Text>
      </View>
    ),
  };
}

/** Front: the problem as pictures, two groups with a big sign between. */
function MathFront({ p, width, height }: { p: MathProblem; width: number; height: number }) {
  const inner = width - 60;
  const signSize = Math.min(110, height * 0.22);
  const MAX = 110;
  // Side by side (like 🍎🍎 + 🍎) or stacked: use whichever lets the pictures be bigger.
  const rowSize = Math.min(
    MAX,
    (inner - signSize - 24) / ((Math.min(PER_ROW, p.a) + Math.min(PER_ROW, p.b)) * 1.16),
    (height - 80) / (Math.max(rowsOf(p.a), rowsOf(p.b)) * 1.16),
  );
  const colSize = Math.min(
    MAX,
    inner / (Math.min(PER_ROW, Math.max(p.a, p.b)) * 1.16),
    (height - 80 - signSize) / ((rowsOf(p.a) + rowsOf(p.b)) * 1.16),
  );
  const wide = rowSize >= colSize;
  const size = wide ? rowSize : colSize;
  return (
    <>
      <View style={[styles.problem, { flexDirection: wide ? 'row' : 'column' }]}>
        <CountPictures emoji={p.object.emoji} count={p.a} size={size} />
        <ChalkLetter letter={signOf(p)} fontSize={signSize} lineHeight={signSize * 0.8} color={UI.accent} />
        <CountPictures emoji={p.object.emoji} count={p.b} size={size} />
      </View>
      <Text style={styles.mathHint}>tap to flip</Text>
    </>
  );
}

/** Back: the total as pictures with the numbers in parentheses underneath. */
function MathBack({ p, width, height }: { p: MathProblem; width: number; height: number }) {
  const eqSize = Math.min(64, width / 9);
  const size = Math.min(
    110,
    (width - 60) / (Math.max(1, Math.min(PER_ROW, p.answer)) * 1.16),
    (height - 80 - eqSize * 1.6) / (rowsOf(p.answer) * 1.16),
  );
  return (
    <View style={styles.backFace}>
      <CountPictures emoji={p.object.emoji} count={p.answer} size={size} />
      <Text style={[styles.equation, { fontSize: eqSize }]}>{equationText(p)}</Text>
    </View>
  );
}

export function mathCard(p: MathProblem, index: number, width: number, height: number): DeckCard {
  return {
    key: `${index}`,
    frontLabel: `${problemText(p)} Tap to flip and see the answer.`,
    backLabel: `${answerText(p)} Tap to flip back.`,
    front: <MathFront p={p} width={width} height={height} />,
    back: <MathBack p={p} width={width} height={height} />,
  };
}

const styles = StyleSheet.create({
  hint: { position: 'absolute', bottom: 12, color: UI.chalkDim, fontSize: 18 },
  back: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 16 },
  label: { fontFamily: CHALK_FONT, textAlign: 'center' },

  sentence: { color: UI.ink, textAlign: 'center' },

  numHint: { position: 'absolute', bottom: 12, color: UI.chalkDim, fontSize: 18 },
  numBack: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 10 },
  numeral: { fontFamily: CHALK_FONT, textAlign: 'center' },
  numWord: { fontFamily: CHALK_FONT, textAlign: 'center' },

  problem: { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 10 },
  mathHint: { position: 'absolute', bottom: 12, color: UI.chalkDim, fontSize: 18 },
  backFace: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 10 },
  equation: { fontFamily: CHALK_FONT, color: UI.ink, textAlign: 'center' },
});
