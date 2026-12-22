import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View, type HostInstance, type ScrollViewInstance } from 'react-native';

import { PartBar } from '@/components/part-bar';
import { StripBackdrop } from '@/components/strip-backdrop';
import { StripButton } from '@/components/strip-button';
import { CHALK_FONT, UI } from '@/constants/theme';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useTextScale } from '@/hooks/use-text-scale';
import { isEditableTarget } from '@/lib/deck-keys';
import type { HomePart } from '@/lib/home-parts';
import { anchorAt, centerOn, layoutStrip, offsetOf, pageOffset, partAt, type Anchor } from '@/lib/strip';

const web = Platform.OS === 'web';
/** Where the strip was left. Kept outside the screen, so coming back from any other screen returns to it. */
let left: { anchor: Anchor; opened?: string } | null = null;

/** True where a finger is the main way to point, so the strip can be swiped. */
function useTouch(): boolean {
  const [touch, setTouch] = useState(true);
  useEffect(() => {
    if (!web) return;
    const query = window.matchMedia('(pointer: coarse)');
    const update = () => setTouch(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return touch;
}

/** Home: every part of the app on one strip that scrolls sideways, with a bar below to jump along it. */
export function HomeStrip({ parts }: { parts: HomePart[] }) {
  const win = useWindowDimensions();
  const [view, setView] = useState({ width: win.width, height: win.height - 72 });
  const { scale: textScale, probe } = useTextScale();
  const animated = !useReduceMotion();
  const touch = useTouch();
  const strip = useMemo(() => layoutStrip(parts, view.width, view.height, textScale), [parts, view, textScale]);

  const scroller = useRef<ScrollViewInstance>(null);
  const buttons = useRef(new Map<string, HostInstance>());
  const offset = useRef(0);
  const focused = useRef(false);
  const [seen, setSeen] = useState({ part: parts[0].id, atStart: true, atEnd: false });

  const look = (x: number) => {
    offset.current = x;
    const next = { part: partAt(strip, x, view.width), atStart: x < 8, atEnd: x > strip.width - view.width - 8 };
    setSeen((was) => (was.part === next.part && was.atStart === next.atStart && was.atEnd === next.atEnd ? was : next));
  };
  const scrollTo = (x: number, smooth = animated) => scroller.current?.scrollTo({ x, y: 0, animated: smooth });
  const restore = () => {
    const x = left ? offsetOf(strip, left.anchor, view.width) : 0;
    scrollTo(x, false);
    look(x);
  };
  // The latest version of what the listeners below need.
  const live = useRef({ strip, view, scrollTo, restore, animated });
  live.current = { strip, view, scrollTo, restore, animated };

  // A turned phone, larger text or a new set moves everything: stay at the same place.
  useLayoutEffect(() => {
    if (focused.current) live.current.restore();
  }, [strip]);

  useFocusEffect(
    useCallback(() => {
      live.current.restore();
      if (web && left?.opened) (buttons.current.get(left.opened) as unknown as HTMLElement)?.focus({ preventScroll: true });
      focused.current = true; // from here on, focus moves the strip
      if (!web) return () => void (focused.current = false);

      const onKey = (e: KeyboardEvent) => {
        if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || isEditableTarget(e.target)) return;
        const keys = live.current.strip.places.filter((p) => !p.title);
        const at = keys.findIndex((p) => (buttons.current.get(p.key) as unknown) === document.activeElement);
        const inView = keys.findIndex((p) => p.x >= offset.current);
        const to = {
          ArrowRight: at < 0 ? inView : at + 1,
          ArrowLeft: at < 0 ? inView - 1 : at - 1,
          Home: 0,
          End: keys.length - 1,
        }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        const next = keys[Math.max(0, Math.min(keys.length - 1, to))];
        (buttons.current.get(next.key) as unknown as HTMLElement)?.focus({ preventScroll: true });
      };

      // An ordinary mouse wheel turns up and down: move the strip with it. Sideways scrolling is left to the browser.
      const node = scroller.current?.getScrollableNode() as HTMLElement | undefined;
      let target = 0;
      let lastTurn = 0;
      const onWheel = (e: WheelEvent) => {
        if (e.ctrlKey || e.shiftKey || !node || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        if (node.scrollHeight > node.clientHeight + 1) return; // large text: up and down are needed
        e.preventDefault();
        const { strip, view, animated } = live.current;
        const delta = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? view.width : 1);
        // A wheel turns in steps, which glide. A trackpad sends many small moves, which are followed as they are.
        const glide = animated && Math.abs(delta) >= 50;
        const from = glide && e.timeStamp - lastTurn < 250 ? target : node.scrollLeft;
        target = Math.max(0, Math.min(strip.width - view.width, from + delta));
        lastTurn = e.timeStamp;
        live.current.scrollTo(target, glide);
      };
      window.addEventListener('keydown', onKey);
      node?.addEventListener('wheel', onWheel, { passive: false });
      return () => {
        focused.current = false;
        window.removeEventListener('keydown', onKey);
        node?.removeEventListener('wheel', onWheel);
      };
    }, []),
  );

  const places = new Map(strip.places.map((p) => [p.key, p]));
  // Titles are large already: they stay as they are when the device enlarges text.
  const titleFont = strip.titleFont / textScale;

  return (
    <View style={styles.root}>
      {probe}
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        style={[styles.strip, { backgroundColor: parts.find((p) => p.id === seen.part)?.board }]}
        contentContainerStyle={{ width: strip.width, height: strip.height }}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (width && height && (width !== view.width || height !== view.height)) setView({ width, height });
        }}
        onScroll={(e) => {
          // A hidden screen reports 0.
          if (!focused.current) return;
          const { x } = e.nativeEvent.contentOffset;
          look(x);
          left = { anchor: anchorAt(strip, x, view.width), opened: left?.opened };
        }}>
        <StripBackdrop parts={parts} strip={strip} />
        {parts.map((part, i) => {
          const title = places.get(`${part.id}/title`)!;
          return (
            <View key={part.id} role="group" aria-label={part.title.join(' ')}>
              <View style={[styles.title, { left: title.x, top: title.y, height: title.size, width: title.width * 1.3 }]}>
                {i === 0 ? (
                  <Text role="heading" aria-level={1} numberOfLines={1} style={[styles.brand, { fontSize: titleFont * 1.05, lineHeight: titleFont * 1.4 }]}>
                    heyBuddy!
                  </Text>
                ) : null}
                <Text role="heading" aria-level={2} style={[styles.titleText, { color: part.tint, fontSize: titleFont, lineHeight: titleFont * 1.05 }]}>
                  {part.title.join('\n')}
                </Text>
              </View>
              {part.items.map((item) => (
                <StripButton
                  key={item.key}
                  ref={(node) => void (node ? buttons.current.set(item.key, node) : buttons.current.delete(item.key))}
                  item={item}
                  place={places.get(item.key)!}
                  strip={strip}
                  tint={part.tint}
                  textScale={textScale}
                  onPress={() => {
                    left = { anchor: anchorAt(strip, offset.current, view.width), opened: item.key };
                    router.push(item.href);
                  }}
                  onFocus={(target) => {
                    // Only for the keyboard: a tap must not move the button away from under the finger.
                    if (web && (target as unknown as HTMLElement).matches(':focus-visible') && focused.current) scrollTo(centerOn(strip, item.key, view.width));
                  }}
                />
              ))}
            </View>
          );
        })}
      </ScrollView>
      <PartBar
        large={view.width >= 900}
        parts={parts}
        current={seen.part}
        onPart={(id) => scrollTo(strip.starts.find((s) => s.id === id)!.x)}
        arrows={touch ? undefined : { atStart: seen.atStart, atEnd: seen.atEnd, onPage: (d) => scrollTo(pageOffset(strip, offset.current, view.width, d)) }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden', backgroundColor: UI.boardDeep },
  // Up and down only ever scrolls when large text makes the strip taller than the screen. The edge of the strip never
  // turns into the browser's "back" for a trackpad.
  strip: { flex: 1, ...(web ? ({ overflowY: 'auto', overscrollBehaviorX: 'contain', scrollbarWidth: 'none' } as object) : null) },
  title: { position: 'absolute', justifyContent: 'center' },
  titleText: { fontFamily: CHALK_FONT },
  brand: { fontFamily: CHALK_FONT, color: UI.chalk },
});
