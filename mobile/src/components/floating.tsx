// A sticker that floats around the bean. Drag to throw, let go and it springs home, tap to swap it.
import { Image } from 'expo-image';
import { useEffect } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { feel } from '../lib/feel';
import { STICKERS } from './art';

export type Spot = { id: number; x: number; y: number; size: number; tilt: number };
const HOME = { mass: 1, damping: 7, stiffness: 130 };

export function Floating({ spot, index, hops, centre, onSwap }: { spot: Spot; index: number; hops: number; centre: { x: number; y: number }; onSwap: () => void }) {
  const still = useReducedMotion();
  const dx = useSharedValue(0), dy = useSharedValue(0), size = useSharedValue(0), drift = useSharedValue(0);
  useEffect(() => {
    size.set(withDelay(80 + index * 60, withSpring(1, { mass: 1, damping: 9, stiffness: 140 })));
    if (!still) drift.set(withRepeat(withTiming(1, { duration: 2300 + index * 170, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [drift, index, size, still]);
  // The bean's hop knocks everything outward.
  useEffect(() => {
    if (!hops || still) return;
    const ox = spot.x + spot.size / 2 - centre.x, oy = spot.y + spot.size / 2 - centre.y, d = Math.hypot(ox, oy) || 1;
    dx.set(withDelay(120, withSequence(withTiming((ox / d) * 16, { duration: 200 }), withSpring(0, HOME))));
    dy.set(withDelay(120, withSequence(withTiming((oy / d) * 34, { duration: 200 }), withSpring(0, HOME))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hops]);
  const swap = () => { feel('swap'); onSwap(); };
  const gesture = Gesture.Pan().minDistance(0)
    .onBegin(() => { size.set(withTiming(1.18, { duration: 150 })); })
    .onUpdate((e) => { dx.set(e.translationX); dy.set(e.translationY); })
    .onFinalize((e, ok) => {
      if (ok && Math.hypot(e.translationX, e.translationY) < 8) { size.set(0.2); scheduleOnRN(swap); } else scheduleOnRN(feel, 'spring');
      size.set(withSpring(1, { mass: 1, damping: 9, stiffness: 160 }));
      dx.set(withSpring(0, HOME)); dy.set(withSpring(0, HOME));
    });
  const move = useAnimatedStyle(() => ({
    transform: [
      { translateX: dx.get() + (drift.get() - 0.5) * (index % 2 ? 12 : -12) }, { translateY: dy.get() + (drift.get() - 0.5) * 22 },
      { scale: size.get() }, { rotate: `${spot.tilt + dx.get() * 0.15 + (drift.get() - 0.5) * 16}deg` },
    ],
  }));
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden testID={`float-${index}`}
        style={[{ position: 'absolute', left: spot.x, top: spot.y, width: spot.size, height: spot.size, zIndex: 2 }, move]}>
        <Image source={STICKERS[spot.id]} style={{ flex: 1 }} pointerEvents="none" />
      </Animated.View>
    </GestureDetector>
  );
}
