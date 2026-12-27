// The card on screen: tilt it, and drag, tap or nudge the sticker. onMove runs once per finished move;
// without it the card tilts but can't be redecorated.
import { Canvas, Group, Image, LinearGradient, Paint, Rect, Shadow, vec, type SkImage } from '@shopify/react-native-skia';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { CARD, reachX, reachY, type Look } from '../core/visit';
import { feel } from '../lib/feel';
import { C, SHADOW } from '../theme';
import { STICKERS } from './art';
import { bundled } from './card-art';

type Props = { plate: SkImage | null; look: Look; description: string; onMove?: (sx: number, sy: number) => void; big?: boolean };
const STICK = { mass: 1, damping: 11, stiffness: 240 }, REST = { mass: 1, damping: 7, stiffness: 120 };
const NUDGE: Record<string, [number, number]> = { left: [-32, 0], right: [32, 0], up: [0, -32], down: [0, 32] };

export function CollectibleCard({ plate, look, description, onMove, big }: Props) {
  const screen = useWindowDimensions();
  const width = Math.max(172, Math.min(320, screen.width - 32, screen.height * 0.39 * (9 / 11) * 1.2));
  const k = width / CARD.w, height = CARD.h * k;
  const [sticker, setSticker] = useState<{ id: number; image: SkImage | null } | null>(null);
  const x = useSharedValue(look.sx), y = useSharedValue(look.sy), lift = useSharedValue(0);
  const tiltX = useSharedValue(0), tiltY = useSharedValue(0), light = useSharedValue(1.6);
  const enter = useSharedValue(0);
  const from = useSharedValue({ x: 0, y: 0, sx: 0, sy: 0, dragging: false });
  const editable = !!onMove;

  useEffect(() => {
    let here = true;
    bundled(STICKERS[look.sticker]).then((image) => { if (here) setSticker({ id: look.sticker, image }); });
    return () => { here = false; };
  }, [look.sticker]);
  const shown = sticker?.id;
  // A new sticker is slapped down.
  useEffect(() => { if (shown !== undefined) { lift.set(2.4); lift.set(withSpring(0, STICK)); } }, [shown, lift]);
  useEffect(() => { x.set(look.sx); y.set(look.sy); }, [look.sx, look.sy, x, y]);
  useEffect(() => {
    if (!plate) return;
    enter.set(big ? withSpring(1, { mass: 1, damping: 12, stiffness: 110 }) : withTiming(1, { duration: 300 }));
    light.set(withDelay(big ? 300 : 80, withTiming(-0.6, { duration: 1100 })));
  }, [plate, big, enter, light]);

  const moved = (sx: number, sy: number) => { feel('stick'); onMove?.(sx, sy); };
  const gesture = Gesture.Pan().minDistance(0).maxPointers(1)
    .onBegin((e) => {
      const px = e.x / k, py = e.y / k;
      const dragging = editable && Math.hypot(px - x.get(), py - y.get()) < 153;
      from.set({ x: px, y: py, sx: x.get(), sy: y.get(), dragging });
      if (dragging) lift.set(withTiming(1, { duration: 180 }));
    })
    .onUpdate((e) => {
      const px = e.x / k, py = e.y / k, f = from.get();
      if (f.dragging) { x.set(reachX(f.sx + px - f.x)); y.set(reachY(f.sy + py - f.y)); return; }
      const cap = (n: number, m: number) => Math.min(m, Math.max(-m, n));
      tiltX.set(withTiming(cap((660 - py) / 65, 11), { duration: 90 }));
      tiltY.set(withTiming(cap((px - 540) / 48, 12), { duration: 90 }));
      light.set(withTiming(1 - (px / CARD.w) * 1.2, { duration: 90 }));
    })
    .onFinalize((e, ok) => {
      const px = e.x / k, py = e.y / k, f = from.get();
      if (!ok && f.dragging) { x.set(f.sx); y.set(f.sy); } // an interrupted touch puts it back
      else if (ok && editable && !f.dragging && Math.hypot(px - f.x, py - f.y) < 20 && py >= 150 && py <= 592) {
        x.set(reachX(px)); y.set(reachY(py));
        lift.set(withSequence(withTiming(2, { duration: 1 }), withSpring(0, STICK)));
      }
      if (f.dragging) lift.set(withSpring(0, STICK));
      tiltX.set(withSpring(0, REST)); tiltY.set(withSpring(0, REST));
      if (ok && (x.get() !== f.sx || y.get() !== f.sy)) scheduleOnRN(moved, x.get(), y.get());
    });
  const nudge = (way: string) => {
    const step = NUDGE[way];
    if (step) moved(reachX(look.sx + step[0]), reachY(look.sy + step[1]));
  };

  const pose = useAnimatedStyle(() => ({
    opacity: Math.min(1, enter.get() * 2),
    transform: [
      { perspective: 900 }, { translateY: (1 - enter.get()) * (big ? 70 : 14) }, { scale: big ? 0.8 + 0.2 * enter.get() : 1 },
      { rotateX: `${tiltX.get()}deg` }, { rotateY: `${tiltY.get() - (1 - enter.get()) * (big ? 95 : 18)}deg` },
    ],
  }));
  const place = useDerivedValue(() => [
    { translateX: x.get() }, { translateY: y.get() }, { rotate: 0.16 - lift.get() * 0.12 }, { scale: 1 + lift.get() * 0.14 },
  ]);
  const drop = useDerivedValue(() => 12 + Math.max(0, lift.get()) * 20);
  const blur = useDerivedValue(() => 10 + Math.max(0, lift.get()) * 10);
  const shineFrom = useDerivedValue(() => vec(light.get() * CARD.w - 380, 0));
  const shineTo = useDerivedValue(() => vec(light.get() * CARD.w + 380, 340));
  const web = Platform.OS === 'web' && editable
    ? { tabIndex: 0, onKeyDown: (e: { key: string; preventDefault(): void }) => { const way = e.key.replace('Arrow', '').toLowerCase(); if (NUDGE[way]) { e.preventDefault(); nudge(way); } } } as object
    : null;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        accessible accessibilityRole="image" accessibilityLabel={description} testID="card"
        accessibilityHint={editable ? 'Actions move the sticker.' : undefined}
        accessibilityActions={editable ? Object.keys(NUDGE).map((name) => ({ name, label: `Move sticker ${name}` })) : undefined}
        onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName)}
        {...web} style={[s.card, { width, height, borderRadius: width * 0.055 }, pose]}>
        <View style={[StyleSheet.absoluteFill, { borderRadius: width * 0.055, overflow: 'hidden' }]}>
          <Canvas style={{ width, height }}>
            <Group transform={[{ scale: k }]}>
              {plate && <Image image={plate} x={0} y={0} width={CARD.w} height={CARD.h} sampling={{ filter: 1, mipmap: 1 }} />}
              <Group blendMode="softLight">
                <Rect x={0} y={0} width={CARD.w} height={CARD.h}>
                  <LinearGradient start={shineFrom} end={shineTo} colors={['#ffffff00', '#ffffffe0', '#fbb5ff78', '#9cfffc88', '#fff7998c', '#ffffff00']} positions={[0.1, 0.4, 0.5, 0.58, 0.66, 0.95]} />
                </Rect>
              </Group>
              {sticker?.image && (
                <Group transform={place} layer={<Paint><Shadow dx={0} dy={drop} blur={blur} color="#19112b55" /></Paint>}>
                  <Image image={sticker.image} x={-130} y={-130} width={260} height={260} sampling={{ filter: 1, mipmap: 1 }} />
                </Group>
              )}
            </Group>
          </Canvas>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
const s = StyleSheet.create({ card: { alignSelf: 'center', marginVertical: 14, backgroundColor: C.iris, boxShadow: SHADOW.card } });
