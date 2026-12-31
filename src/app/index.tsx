import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { HomeStrip } from '@/components/home-strip';
import { homeParts, isPhone, moreItems } from '@/lib/home-parts';
import { useAppState } from '@/state/app-state';

export default function Home() {
  const { builtIn, customSets, profile } = useAppState();
  const { width, height } = useWindowDimensions();
  const phone = isPhone(width, height);
  const parts = useMemo(() => homeParts({ builtIn, customSets, profile, phone }), [builtIn, customSets, profile, phone]);
  const menu = useMemo(() => (phone ? moreItems(profile) : undefined), [profile, phone]);
  return <HomeStrip parts={parts} menu={menu} />;
}
