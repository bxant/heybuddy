/**
 * Behavior cards: okay behaviors (green) and not-okay behaviors (navy).
 *
 * Words and order live here; each card's picture comes from its deck's media manifest
 * (assets/cards/<deck id>/manifest.ts), so a picture can be swapped without touching this file.
 *
 * Safety rule: cards never show or name self-injury, blood or an injury.
 */

export type BehaviorCard = {
  /** Stable id, also the key in the deck's media manifest. */
  id: string;
  /** Short plain-language label, shown on the back. */
  label: string;
};

export type NotOkayBehaviorCard = BehaviorCard & {
  /** Id of the okay behavior to do instead. The card flips to it: navy front, green back. Every card has one. */
  insteadId: string;
};

/** Okay behaviors, coping and calming ones first (feeling -> coping card -> calm). */
export const OKAY_BEHAVIORS: BehaviorCard[] = [
  { id: 'squeeze-pillow', label: 'Squeeze a pillow' },
  { id: 'press-hands', label: 'Press hands together' },
  { id: 'ask-break', label: 'Ask for a break' },
  { id: 'deep-breaths', label: 'Take deep breaths' },
  { id: 'gentle-hands', label: 'Gentle hands' },
  { id: 'quiet-voice', label: 'Quiet voice' },
  { id: 'wait-turn', label: 'Wait my turn' },
  { id: 'sit-down', label: 'Sit down' },
  { id: 'share', label: 'Share' },
  { id: 'feet-on-floor', label: 'Feet on the floor' },
  { id: 'walking-feet', label: 'Walking feet' },
  { id: 'listen', label: 'Listen' },
];

export const NOT_OKAY_BEHAVIORS: NotOkayBehaviorCard[] = [
  { id: 'hitting', label: 'Hitting', insteadId: 'gentle-hands' },
  { id: 'kicking', label: 'Kicking', insteadId: 'feet-on-floor' },
  { id: 'pushing', label: 'Pushing', insteadId: 'gentle-hands' },
  { id: 'throwing', label: 'Throwing things', insteadId: 'ask-break' },
  { id: 'yelling', label: 'Yelling', insteadId: 'quiet-voice' },
  { id: 'grabbing', label: 'Grabbing', insteadId: 'wait-turn' },
  { id: 'biting', label: 'Biting others', insteadId: 'press-hands' },
  { id: 'spitting', label: 'Spitting', insteadId: 'deep-breaths' },
  { id: 'running-away', label: 'Running away', insteadId: 'walking-feet' },
  { id: 'breaking-things', label: 'Breaking things', insteadId: 'squeeze-pillow' },
];

export function okayBehavior(id: string): BehaviorCard {
  const card = OKAY_BEHAVIORS.find((c) => c.id === id);
  if (!card) throw new Error(`No okay behavior "${id}"`);
  return card;
}
