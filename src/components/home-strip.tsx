import { router, useFocusEffect } from 'expo-router';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View, type HostInstance, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeMenu } from '@/components/home-menu';
import { PartBar } from '@/components/part-bar';
import { StripBackdrop } from '@/components/strip-backdrop';
import { StripButton } from '@/components/strip-button';
import { CHALK_FONT, UI } from '@/constants/theme';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useTextScale } from '@/hooks/use-text-scale';
import { isEditableTarget } from '@/lib/deck-keys';
import type { HomeItem, HomePart } from '@/lib/home-parts';
import { layoutStrip, screenAt, screenOf } from '@/lib/strip';

const web = Platform.OS === 'web';
/** The menu button, among the keys of the items. */
const MENU = 'menu';
/** Wheel movement that turns to the next screen, and the least time between two turns. */
const WHEEL_TURN = 50;
const TURN_MS = 400;

/**
 * Where the strip was left: a title or item on the screen that was showing, and the item opened from it. Kept outside the
 * screen, so coming back from anywhere returns to it.
 */
let left: { key: string; opened?: string } | null = null;

/**
 * Home: every part of the app on one strip that scrolls sideways and rests one window at a time, with a bar below to move
 * along it. The items of `menu`, on a phone, are behind a button in the corner of the bar.
 */
export function HomeStrip({ parts, menu }: { parts: HomePart[]; menu?: HomeItem[] }) {
  const win = useWindowDimensions();
  const [view, setView] = useState({ width: win.width, height: win.height - 72 });
  const { scale: textScale, probe } = useTextScale();
  const animated = !useReduceMotion();
  const strip = useMemo(() => layoutStrip(parts, view.width, view.height, textScale), [parts, view, textScale]);
  const { screens, screenWidth } = strip;

  const scroller = useRef<ScrollViewInstance>(null);
  const buttons = useRef(new Map<string, HostInstance>());
  const focused = useRef(false);
  const [seen, setSeen] = useState(0);
  const current = Math.min(seen, screens.length - 1);
  const [menuOpen, setMenuOpen] = useState(false);
  if (!menu && menuOpen) setMenuOpen(false);

  const goTo = (screen: number, smooth = animated) => {
    const to = Math.max(0, Math.min(screens.length - 1, screen));
    scroller.current?.scrollTo({ x: to * screenWidth, y: 0, animated: smooth });
  };
  const restore = () => {
    const screen = Math.max(0, left ? screenOf(strip, left.key) : 0);
    goTo(screen, false);
    setSeen(screen);
  };
  // The latest version of what the listeners below need.
  const live = useRef({ strip, current, menuOpen, goTo, restore });
  live.current = { strip, current, menuOpen, goTo, restore };

  // A turned phone, larger text or a new set moves everything: stay at the same place.
  useLayoutEffect(() => {
    if (focused.current) live.current.restore();
  }, [strip]);

  useFocusEffect(
    useCallback(() => {
      live.current.restore();
      if (web && left?.opened) (buttons.current.get(left.opened) as unknown as HTMLElement)?.focus({ preventScroll: true });
      focused.current = true; // from here on, focus moves the strip
      const leave = () => {
        focused.current = false;
        setMenuOpen(false);
      };
      if (!web) return leave;

      const onKey = (e: KeyboardEvent) => {
        if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || isEditableTarget(e.target)) return;
        const { strip, current, menuOpen } = live.current;
        if (menuOpen) return;
        const keys = strip.screens.flatMap((s) => s.places.filter((p) => !p.title).map((p) => p.key));
        const at = keys.findIndex((key) => (buttons.current.get(key) as unknown) === document.activeElement);
        const inView = keys.findIndex((key) => screenOf(strip, key) === current);
        const to = {
          ArrowRight: at < 0 ? inView : at + 1,
          ArrowLeft: at < 0 ? inView - 1 : at - 1,
          Home: 0,
          End: keys.length - 1,
        }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        const next = keys[Math.max(0, Math.min(keys.length - 1, to))];
        (buttons.current.get(next) as unknown as HTMLElement)?.focus({ preventScroll: true });
      };

      // A mouse wheel turns up and down: go one screen along for each turn. Sideways scrolling is left to the browser, which
      // settles on a screen by itself.
      const node = scroller.current?.getScrollableNode() as HTMLElement | undefined;
      let sum = 0;
      let last = { time: 0, size: 0 };
      let turned = 0;
      const onWheel = (e: WheelEvent) => {
        const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (e.ctrlKey || !node || (sideways && !e.shiftKey)) return;
        if (!e.shiftKey && node.scrollHeight > node.clientHeight + 1) return; // very large text: up and down are needed
        e.preventDefault();
        const delta = (sideways ? e.deltaX : e.deltaY) * (e.deltaMode ? 40 : 1);
        const again = e.timeStamp - last.time < 150;
        // A trackpad goes on by itself for a while, ever weaker: that is still the same swipe.
        const fading = again && Math.abs(delta) < last.size;
        last = { time: e.timeStamp, size: Math.abs(delta) };
        if (!again) sum = 0;
        if (e.timeStamp - turned < TURN_MS) sum = 0;
        else if (!fading || !turned) sum += delta;
        if (Math.abs(sum) < WHEEL_TURN) return;
        const { strip, goTo } = live.current;
        goTo(screenAt(strip, node.scrollLeft) + Math.sign(sum));
        sum = 0;
        turned = e.timeStamp;
      };
      window.addEventListener('keydown', onKey);
      node?.addEventListener('wheel', onWheel, { passive: false });
      return () => {
        leave();
        window.removeEventListener('keydown', onKey);
        node?.removeEventListener('wheel', onWheel);
      };
    }, []),
  );

  // Titles are large already: they stay as they are when the device enlarges text.
  const titleFont = strip.titleFont / textScale;
  const partOf = (id: string) => parts.find((p) => p.id === id)!;
  const part = partOf(screens[current].partId);

  return (
    <View id="home" style={styles.root}>
      {probe}
      <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, { backgroundColor: part.board }]}>
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          style={styles.strip}
          contentContainerStyle={{ height: strip.height }}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            if (width && height && (width !== view.width || height !== view.height)) setView({ width, height });
          }}
          onScroll={(e) => {
            // A hidden screen reports 0.
            if (!focused.current) return;
            const screen = screenAt(strip, e.nativeEvent.contentOffset.x);
            setSeen(screen);
            // The key is kept while it is in view, so turning a phone there and back returns to the same screen.
            if (!left || screenOf(strip, left.key) !== screen) left = { key: screens[screen].places[0].key, opened: left?.opened };
          }}>
          <StripBackdrop parts={parts} strip={strip} />
          {screens.map(({ partId, places }, i) => {
            const part = partOf(partId);
            return (
              <View key={places[0].key} role="group" aria-label={part.title.join(' ')} style={{ width: screenWidth, height: strip.height }}>
                {places.map((place) => {
                  if (!place.label) {
                    return (
                      <View key={place.key} style={[styles.title, { left: place.x, top: place.y, width: place.width, height: place.size }]}>
                        {i === 0 ? (
                          <Text role="heading" aria-level={1} numberOfLines={1} style={[styles.brand, { fontSize: titleFont * 1.05, lineHeight: titleFont * 1.4 }]}>
                            heyBuddy!
                          </Text>
                        ) : null}
                        <Text role="heading" aria-level={2} style={[styles.titleText, { color: part.tint, fontSize: titleFont, lineHeight: titleFont * 1.05 }]}>
                          {part.title.join('\n')}
                        </Text>
                      </View>
                    );
                  }
                  const item = part.items.find((it) => it.key === place.key)!;
                  return (
                    <StripButton
                      key={item.key}
                      ref={(node) => void (node ? buttons.current.set(item.key, node) : buttons.current.delete(item.key))}
                      item={item}
                      place={place}
                      label={place.label}
                      tint={part.tint}
                      onPress={() => {
                        left = { key: item.key, opened: item.key };
                        router.push(item.href);
                      }}
                      onFocus={(target) => {
                        // Only for the keyboard: a tapped button is in view already.
                        if (web && (target as unknown as HTMLElement).matches(':focus-visible') && focused.current) goTo(i);
                      }}
                    />
                  );
                })}
              </View>
            );
          })}
        </ScrollView>
      </SafeAreaView>
      <PartBar
        parts={parts}
        current={part.id}
        screen={current}
        screens={screens.length}
        width={view.width}
        textScale={textScale}
        onPart={(id) => goTo(screens.findIndex((s) => s.partId === id))}
        onScreen={(screen) => goTo(screen)}
        menu={
          menu && (
            <HomeMenu
              ref={(node) => void (node ? buttons.current.set(MENU, node) : buttons.current.delete(MENU))}
              items={menu}
              open={menuOpen}
              onOpen={() => setMenuOpen(true)}
              onClose={() => setMenuOpen(false)}
              onChoose={(item) => {
                left = { key: left?.key ?? screens[current].places[0].key, opened: MENU };
                setMenuOpen(false);
                router.push(item.href);
              }}
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden', backgroundColor: UI.boardDeep },
  safe: { flex: 1 },
  // Up and down only ever scrolls when very large text makes the strip taller than the window. The end of the strip never
  // turns into the browser's "back" for a trackpad.
  strip: { flex: 1, ...(web ? ({ overflowY: 'auto', overscrollBehaviorX: 'contain', scrollbarWidth: 'none' } as object) : null) },
  title: { position: 'absolute' },
  titleText: { fontFamily: CHALK_FONT },
  brand: { fontFamily: CHALK_FONT, color: UI.chalk },
});
