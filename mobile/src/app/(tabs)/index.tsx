import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { ART, STICKERS } from '../../components/art';
import BeanDom from '../../components/bean-dom';
import { Floating } from '../../components/floating';
import { Key, Pop, Round, Screen, StickerType, Strong } from '../../components/ui';
import { answerOf } from '../../core/visit';
import { feel, soundOn, toggleSound } from '../../lib/feel';
import { useJournal } from '../../lib/journal';
import { C, SHADOW } from '../../theme';

// Sticker, left %, top %, width %, tilt. They ring the bean's face, the headline and the bubble.
const FLOATING = [[1, 4, 15, 18, -14], [0, 79, 18, 18, 16], [2, 3, 69, 20, -12], [9, 77, 66, 18, 12], [3, 41, 17, 13, 10], [7, 2, 41, 12, -18], [11, 84, 40, 14, 8], [6, 43, 76, 14, -8]];
const LINES = ['That’s my good side.', 'Is my foam crooked?', 'One tiny latte, please.'];

export default function Home() {
  const { visits } = useJournal();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [ids, setIds] = useState(() => FLOATING.map((f) => f[0]));
  const [hops, setHops] = useState(0);
  const [live, setLive] = useState(false);
  const [here, setHere] = useState(true);
  const [sound, setSound] = useState(soundOn);
  useFocusEffect(useCallback(() => { setHere(true); return () => { setHere(false); setLive(false); }; }, []));

  const last = visits[0];
  const line = hops ? LINES[(hops - 1) % 3] : !last ? 'Psst… where are we?' : answerOf(last, 'returnIntent') === 'Definitely' ? `Can we go back to ${last.name}?` : 'Where to next?';
  const size = Math.max(138, Math.min(box.w * 0.74, box.h * 0.56));
  const swap = (i: number) => setIds((now) => {
    const rest = STICKERS.map((_, id) => id).filter((id) => !now.includes(id));
    return now.map((id, j) => (j === i ? rest[Math.floor(Math.random() * rest.length)] : id));
  });
  const measure = ({ nativeEvent: { layout: r } }: LayoutChangeEvent) => setBox({ w: r.width, h: r.height });

  return (
    <Screen tone="home" fixed tabs bottom={<Key tone="main" label="Check in" onPress={() => router.push('/choose')} />}>
      <View style={s.stage} onLayout={measure}>
        <StickerType size={Math.max(32, Math.min(52, box.h * 0.085))}>Cafe Time</StickerType>
        <View style={s.sound}><Round icon={sound ? 'bell-20' : 'bell-muted-20'} label={sound ? 'Sounds on' : 'Sounds off'} accessibilityHint="Turns sounds on or off" onPress={() => setSound(toggleSound())} /></View>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View accessible accessibilityRole="button" accessibilityLabel="Play with the coffee bean" onAccessibilityTap={() => setHops((n) => n + 1)} style={{ width: size, height: size }}>
            {box.h > 0 && here && (
              <BeanDom active onLive={async () => setLive(true)} onTap={async () => { feel('hop'); setHops((n) => n + 1); }}
                dom={{ scrollEnabled: false, style: { width: size, height: size, backgroundColor: 'transparent' } }} />
            )}
            {/* The still picture shows until the 3D bean has drawn itself, and stays if it can't. */}
            {!live && <Image source={ART.wave} style={StyleSheet.absoluteFill} pointerEvents="none" />}
          </View>
        </View>
        {box.h > 0 && FLOATING.map(([, x, y, w, tilt], i) => (
          <Floating key={i} index={i} hops={hops} centre={{ x: box.w / 2, y: box.h / 2 }} onSwap={() => swap(i)}
            spot={{ id: ids[i], x: (box.w * x) / 100, y: (box.h * y) / 100, size: (box.w * w) / 100, tilt }} />
        ))}
        <Pop on={hops} from={0.8} style={s.say}><Strong accessibilityLiveRegion="polite" style={{ fontSize: 14, textAlign: 'center' }}>{line}</Strong></Pop>
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', paddingTop: 20 },
  sound: { position: 'absolute', top: 8, right: 16, zIndex: 3 },
  say: { marginHorizontal: 24, marginBottom: 12, marginTop: 4, paddingHorizontal: 15, paddingVertical: 7, borderRadius: 30, backgroundColor: C.paper, boxShadow: SHADOW.float, zIndex: 3 },
});
