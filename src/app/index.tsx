import { useMemo } from 'react';

import { HomeStrip } from '@/components/home-strip';
import { homeParts } from '@/lib/home-parts';
import { useAppState } from '@/state/app-state';

export default function Home() {
  const { builtIn, customSets, profile } = useAppState();
  const parts = useMemo(() => homeParts({ builtIn, customSets, profile }), [builtIn, customSets, profile]);
  return <HomeStrip parts={parts} />;
}
