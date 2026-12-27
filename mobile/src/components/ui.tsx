// Buttons, text and the screen frame. Values come from theme.ts.
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, type ComponentProps, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { feel } from '../lib/feel';
import { useJournal, useMessage } from '../lib/journal';
import { C, F, R, S, SHADOW } from '../theme';
import { ART } from './art';
import { ICONS, type IconKey } from './icon-paths';

export function Icon({ name, color = C.ink }: { name: IconKey; color?: string }) {
  const size = Number(name.split('-').at(-1));
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} accessible={false}>
      <Path d={ICONS[name]} fill={color} />
    </Svg>
  );
}

// Text grows with the phone's setting, up to a size the buttons can still hold.
export const Body = ({ style, ...p }: TextProps) => <Text maxFontSizeMultiplier={1.6} {...p} style={[t.body, style]} />;
export const Small = ({ style, ...p }: TextProps) => <Text maxFontSizeMultiplier={1.6} {...p} style={[t.small, style]} />;
export const Strong = ({ style, ...p }: TextProps) => <Text maxFontSizeMultiplier={1.6} {...p} style={[t.strong, style]} />;
export const Title = ({ style, ...p }: TextProps) => <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} {...p} style={[t.title, style]} />;

// Phones can't outline text, so copies set around the edge make the white border and lilac lip.
const RING = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);
export function StickerType({ children, size = 44, tilt = -4 }: { children: string; size?: number; tilt?: number }) {
  const face: TextStyle = { fontFamily: F.celebrate, fontSize: size, lineHeight: size * 1.16, letterSpacing: -size * 0.03, textAlign: 'center', color: C.ink };
  const edge = size * 0.09;
  const copy = (color: string, x: number, y: number, key: string) => (
    <Text key={key} allowFontScaling={false} style={[face, StyleSheet.absoluteFill, { color, left: x + edge, right: edge - x, top: y + edge }]}>{children}</Text>
  );
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={children} style={{ padding: edge, paddingBottom: edge + 8, transform: [{ rotate: `${tilt}deg` }] }}>
      {RING.map(([x, y], i) => copy(C.lip, x * edge, y * edge + 6, `l${i}`))}
      {RING.map(([x, y], i) => copy(C.mint, x * edge, y * edge + 3, `m${i}`))}
      {RING.map(([x, y], i) => copy(C.paper, x * edge, y * edge, `w${i}`))}
      <Text allowFontScaling={false} style={face}>{children}</Text>
    </View>
  );
}

type KeyProps = Omit<PressableProps, 'style' | 'children' | 'ref'> & { label?: string; icon?: IconKey; tone?: 'light' | 'dark' | 'main'; danger?: boolean; style?: StyleProp<ViewStyle>; children?: ReactNode };
// One button construction. main is the dark key, larger, for a screen's main action.
export function Key({ label, icon, tone = 'light', danger, style, children, disabled, onPressIn, ...p }: KeyProps) {
  const color = tone === 'light' ? (danger ? C.attention : C.ink) : C.cream;
  const small = icon?.endsWith('16');
  const inside = children ?? (
    <>
      {icon && <Icon name={icon} color={color} />}
      {label && <Text maxFontSizeMultiplier={1.4} style={[t.key, small && { fontSize: 14 }, tone === 'main' && { fontSize: 18 }, { color }]}>{label}</Text>}
    </>
  );
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} disabled={disabled} hitSlop={2}
      accessibilityState={{ disabled: !!disabled }} {...p}
      onPressIn={(e) => { feel(tone === 'main' ? 'press' : 'tap'); onPressIn?.(e); }}
      style={({ pressed }) => [
        k.base, small && k.small, k[tone],
        pressed && (tone === 'light' ? { boxShadow: SHADOW.lightPressed } : { opacity: 0.88 }),
        pressed && { transform: [{ scale: 0.985 }] }, style,
      ]}>
      {inside}
    </Pressable>
  );
}
export const Round = ({ icon, label, ...p }: Omit<PressableProps, 'style' | 'children'> & { icon: IconKey; label: string }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} {...p} onPressIn={() => feel('tap')}
    style={({ pressed }) => [k.round, pressed && { boxShadow: SHADOW.lightPressed }]}>
    <Icon name={icon} />
  </Pressable>
);

// Pops when `on` changes: used for stickers and the save button.
export function Pop({ on, from = 0.9, children, style }: { on: unknown; from?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const scale = useSharedValue(1);
  useEffect(() => { if (on) { scale.set(from); scale.set(withSpring(1, { mass: 1, damping: 9, stiffness: 260 })); } }, [on, from, scale]);
  const move = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return <Animated.View style={[style, move]}>{children}</Animated.View>;
}
export const rise = (i: number) => FadeInDown.delay(Math.min(i, 8) * 35).duration(320);

type ScreenProps = { tone: 'home' | 'focus' | 'journal' | 'card'; bar?: ReactNode; bottom?: ReactNode; tabs?: boolean; fixed?: boolean; children: ReactNode; scroll?: ComponentProps<typeof ScrollView>['ref'] };
export function Screen({ tone, bar, bottom, tabs, fixed, children, scroll }: ScreenProps) {
  const safe = useSafeAreaInsets();
  const { sessionOnly } = useJournal();
  const sky = tone === 'home' || tone === 'card';
  const wash = tone === 'focus' ? ([C.iris, C.paper] as const) : (['#eeeaff', '#ffffff'] as const);
  const pad = { paddingHorizontal: tone === 'card' ? S[4] : S[5], paddingTop: bar ? S[2] : S[6], paddingBottom: S[6] };
  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      {sky ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Image source={ART.sky} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient colors={['#ffffff00', '#ffffff']} locations={[0.46, 0.78]} style={StyleSheet.absoluteFill} />
        </View>
      ) : <LinearGradient colors={wash} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 270 + safe.top }} />}
      <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', paddingTop: safe.top }}>
        {sessionOnly && <Small accessibilityRole="alert" style={l.warning}>Session only · Storage unavailable. Save your card before leaving.</Small>}
        {bar && <View style={l.bar}>{bar}</View>}
        {fixed ? <View style={{ flex: 1 }}>{children}</View> : (
          <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={pad} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        )}
        <Toast />
        {bottom && <View style={[l.actions, !sky && { backgroundColor: C.paper }, { paddingBottom: tabs ? S[4] : S[3] + safe.bottom }]}>{bottom}</View>}
      </View>
    </View>
  );
}
// Floats above the buttons and takes no space.
function Toast() {
  const { text, n } = useMessage();
  return (
    <View style={l.toast} pointerEvents="none" accessibilityLiveRegion="polite">
      {!!text && (
        <Animated.View key={n} entering={FadeInDown.duration(220)} style={[k.dark, l.notice]}>
          <Body style={{ color: C.cream, fontSize: 14, textAlign: 'center' }}>{text}</Body>
        </Animated.View>
      )}
    </View>
  );
}

const t = StyleSheet.create({
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 22, color: C.ink },
  small: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted },
  strong: { fontFamily: F.bold, fontSize: 16, lineHeight: 22, letterSpacing: -0.2, color: C.ink },
  title: { fontFamily: F.title, fontSize: 28, lineHeight: 32, letterSpacing: -1.2, color: C.ink },
  key: { fontFamily: F.body, fontSize: 15, letterSpacing: -0.15 },
});
const k = StyleSheet.create({
  base: { minHeight: 48, borderRadius: R.control, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: S[2] },
  small: { minHeight: 44, gap: 6 },
  light: { backgroundColor: C.paper, boxShadow: SHADOW.light },
  dark: { backgroundColor: C.roast, boxShadow: SHADOW.dark },
  main: { minHeight: 54, backgroundColor: C.roast, boxShadow: SHADOW.dark },
  round: { width: 44, height: 44, borderRadius: R.control, alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper, boxShadow: SHADOW.light },
});
const l = StyleSheet.create({
  bar: { minHeight: 56, paddingHorizontal: S[4], flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actions: { paddingTop: S[2], paddingHorizontal: 18, gap: S[3] },
  toast: { height: 0, zIndex: 3, alignItems: 'center', justifyContent: 'flex-end', overflow: 'visible' },
  notice: { position: 'absolute', bottom: 10, maxWidth: '88%', paddingHorizontal: 16, paddingVertical: 10, borderRadius: R.control },
  warning: { backgroundColor: C.caution, color: C.ink, textAlign: 'center', paddingVertical: S[2], paddingHorizontal: S[4], fontSize: 13 },
});
export const shared = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S[3] },
  entry: { flexDirection: 'row', alignItems: 'center', gap: S[3], marginTop: 14, padding: S[3], borderRadius: R.card, backgroundColor: C.paper, boxShadow: SHADOW.light },
  strip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S[2], padding: 6, paddingLeft: 14, borderRadius: R.control, backgroundColor: C.paper, boxShadow: SHADOW.light },
  input: { minHeight: 48, borderRadius: R.control, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.paper, paddingHorizontal: 15, paddingVertical: 11, fontFamily: F.body, fontSize: 16, color: C.ink },
});
