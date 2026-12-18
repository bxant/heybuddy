import { BigButton } from '@/components/big-button';
import { goBack } from '@/lib/nav';

/** Navigates to the previous screen (home when there is no history). */
export function BackButton() {
  return <BigButton variant="quiet" label="← Back" accessibilityLabel="Go back" onPress={goBack} />;
}
