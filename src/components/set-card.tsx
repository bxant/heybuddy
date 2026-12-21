import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { catalogDeckCard } from '@/components/built-in-cards';
import type { DeckCard } from '@/components/card-deck';
import { CardMediaView } from '@/components/card-media-view';
import { ChalkLetter } from '@/components/chalk-letter';
import { Emoji } from '@/components/emoji';
import { setDeckCard } from '@/components/flip-card';
import { PictureView } from '@/components/picture-view';
import { wordDeckCard } from '@/components/word-card';
import { CHALK_FONT, letterColor, UI } from '@/constants/theme';
import { DECK_MEDIA } from '@/data/card-media';
import { COLOR_BY_ID } from '@/data/colors';
import type { CardMedia } from '@/lib/card-media';
import { catalogCard, catalogDeck, catalogMedia, missingPicture, type CatalogCard } from '@/lib/catalog';
import { LETTERS } from '@/lib/sets';
import type { SetCard } from '@/lib/types';
import { findSign } from '@/lib/word-sets';

/** A card of a set, as it plays. Undefined for a built-in card the app no longer has. */
export function setCardDeckCard(card: SetCard, width: number, height: number): DeckCard | undefined {
  let face: DeckCard | undefined;
  if (card.type === 'own') face = wordDeckCard(card, width, height);
  else if (card.type === 'letter') face = setDeckCard(card.card, 'alphabet', width, height);
  else if (card.type === 'color') face = setDeckCard(card.card, 'colors', width, height);
  else {
    const found = catalogCard(card.deck, card.id);
    face = found && catalogDeckCard(found, width, height);
  }
  return face && { ...face, key: card.key };
}

/** What the editor says about a card: its name, where it comes from, and anything wrong with it. */
export function describeCard(card: SetCard): { title: string; from: string; problem?: string; editable: boolean } {
  switch (card.type) {
    case 'own': {
      const sign = findSign(DECK_MEDIA.asl, card.signId);
      const lost = card.signId && !sign;
      return {
        title: card.word || 'No word',
        from: sign ? `Your card · sign: ${sign.word}` : 'Your card',
        problem: lost ? 'Its sign is not in this version of the app' : undefined,
        editable: true,
      };
    }
    case 'letter':
      return { title: `${card.card.key} · ${card.card.word}`, from: 'Letter card', editable: true };
    case 'color':
      return { title: card.card.word, from: 'Color card', editable: true };
    case 'deck': {
      const found = catalogCard(card.deck, card.id);
      if (!found) return { title: 'Missing card', from: catalogDeck(card.deck)?.title ?? 'Built-in deck', problem: 'This card is no longer in the app, so it is skipped', editable: false };
      return {
        title: found.label,
        from: catalogDeck(found.deck)?.title ?? '',
        problem: missingPicture(found, DECK_MEDIA) ? 'No picture in this version of the app' : undefined,
        editable: false,
      };
    }
  }
}

/** A small, still picture of a card for lists. */
export function CardThumb({ card, size }: { card: SetCard; size: number }) {
  switch (card.type) {
    case 'own': {
      if (card.pictures[0]) return <PictureView picture={card.pictures[0]} size={size} />;
      const sign = findSign(DECK_MEDIA.asl, card.signId);
      if (sign) return <MediaThumb media={sign.media} word={sign.word} size={size} />;
      return <WordThumb text={card.word} size={size} />;
    }
    case 'letter':
      return <LetterThumb letter={card.card.key} size={size} />;
    case 'color':
      return <Swatch hex={COLOR_BY_ID[card.card.key]?.hex} size={size} />;
    case 'deck': {
      const found = catalogCard(card.deck, card.id);
      return found ? <CatalogThumb card={found} size={size} /> : <Box size={size}><Text style={styles.mark}>?</Text></Box>;
    }
  }
}

export function CatalogThumb({ card, size }: { card: CatalogCard; size: number }) {
  const { item } = card;
  switch (item.kind) {
    case 'theme':
      return item.theme.kind === 'colors' ? (
        <Swatch hex={COLOR_BY_ID[item.card.key]?.hex} size={size} />
      ) : (
        <LetterThumb letter={item.card.key} size={size} />
      );
    case 'number':
      return (
        <Box size={size}>
          <Emoji char={item.card.object.emoji} size={size * 0.45} />
          <Text style={[styles.small, { fontSize: size * 0.3 }]}>{item.card.n}</Text>
        </Box>
      );
    case 'math':
      return <WordThumb text={card.label} size={size} />;
    case 'picture':
      return <MediaThumb media={catalogMedia(card, DECK_MEDIA)!} word={card.label} size={size} />;
  }
}

function MediaThumb({ media, word, size }: { media: CardMedia; word: string; size: number }) {
  if (media.type === 'sequence') {
    return (
      <Box size={size} board>
        <CardMediaView media={media} width={size - 4} height={size - 4} word={word} />
      </Box>
    );
  }
  const still = media.type === 'image' ? media.src : media.type === 'video' ? media.poster : null;
  if (still) {
    return <Image source={still} style={{ width: size, height: size, borderRadius: 10, backgroundColor: '#FFFFFF' }} contentFit="contain" accessible={false} />;
  }
  return (
    <Box size={size}>
      <Emoji char={media.type === 'emoji' ? media.emoji : '📷'} size={size * 0.7} />
    </Box>
  );
}

function LetterThumb({ letter, size }: { letter: string; size: number }) {
  return (
    <Box size={size} board>
      <ChalkLetter letter={letter} fontSize={size * 0.6} lineHeight={size * 0.8} color={letterColor(LETTERS.indexOf(letter))} />
    </Box>
  );
}

function WordThumb({ text, size }: { text: string; size: number }) {
  return (
    <Box size={size}>
      <Text style={[styles.word, { fontSize: Math.max(11, Math.min(size * 0.3, (size * 1.6) / Math.max(text.length, 1))) }]} numberOfLines={3}>
        {text}
      </Text>
    </Box>
  );
}

function Swatch({ hex, size }: { hex?: string; size: number }) {
  return <View style={{ width: size, height: size, borderRadius: 10, backgroundColor: hex ?? '#888' }} />;
}

function Box({ size, board, children }: { size: number; board?: boolean; children: React.ReactNode }) {
  return <View style={[styles.box, { width: size, height: size, backgroundColor: board ? UI.boardDeep : UI.paper }]}>{children}</View>;
}

const styles = StyleSheet.create({
  box: { borderRadius: 10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 2 },
  word: { fontFamily: CHALK_FONT, color: UI.ink, textAlign: 'center' },
  small: { color: UI.ink, fontWeight: '700' },
  mark: { color: UI.inkSoft, fontSize: 28, fontWeight: '700' },
});
