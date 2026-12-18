/** Keyboard shortcuts on a card deck (web): ← previous, → next, Space flips. */

export type DeckKeyAction = 'previous' | 'next' | 'flip';

export type DeckKeyContext = {
  /** The key event comes from a text field or other editable element. */
  typing: boolean;
  /** Ctrl / Alt / Meta held: leave browser shortcuts alone. */
  modifier: boolean;
  index: number;
  count: number;
  /** The "All done" screen is showing (no card, no arrows). */
  finished: boolean;
};

export function isSpace(key: string): boolean {
  return key === ' ' || key === 'Spacebar';
}

/** What a key press should do, or null to let the browser handle it. Same limits as the arrow buttons. */
export function deckKeyAction(key: string, c: DeckKeyContext): DeckKeyAction | null {
  if (c.typing || c.modifier || c.finished || c.count === 0) return null;
  if (key === 'ArrowLeft') return c.index > 0 ? 'previous' : null;
  if (key === 'ArrowRight') return 'next';
  if (isSpace(key)) return 'flip';
  return null;
}

/** True for inputs, text areas, selects and contentEditable elements. */
export function isEditableTarget(target: unknown): boolean {
  const el = target as { tagName?: string; isContentEditable?: boolean } | null;
  if (!el || typeof el.tagName !== 'string') return false;
  const tag = el.tagName.toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true;
}
