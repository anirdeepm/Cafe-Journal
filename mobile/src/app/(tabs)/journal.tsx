import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ART, STICKERS } from '../../components/art';
import { Body, Key, rise, Screen, shared, Small, Strong, Title } from '../../components/ui';
import { answerOf, dateOf, lookOf, type Visit } from '../../core/visit';
import { feel } from '../../lib/feel';
import { journal, say, useJournal } from '../../lib/journal';
import { photoUri } from '../../lib/photos';
import { shareText } from '../../lib/share';
import { C, FOIL, S, SHADOW } from '../../theme';

const Mini = ({ v }: { v: Visit }) => (
  <LinearGradient colors={FOIL} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.mini}>
    <View style={s.inside}>
      <Image source={v.photo ? { uri: photoUri(v.photo) } : ART.sky} style={StyleSheet.absoluteFill} contentFit="cover" />
      <Image source={STICKERS[lookOf(v).sticker]} style={{ width: 46, height: 46, transform: [{ rotate: '-6deg' }] }} />
    </View>
  </LinearGradient>
);

export default function Journal() {
  const { visits, deleted, unreadable } = useJournal();
  return (
    <Screen tone="journal" tabs bottom={<Key tone="main" icon="plus-20" label="Add visit" onPress={() => router.push('/choose')} />}>
      {deleted && (
        <View style={[shared.strip, { marginBottom: S[4] }]}>
          <Body style={{ flex: 1, fontSize: 14 }}>Deleted {deleted.name}</Body>
          <Key icon="undo-16" label="Undo" onPress={() => { const v = journal.undo(); if (v) say(`Restored ${v.name}`); }} />
        </View>
      )}
      <Title>My visits</Title>
      {visits.map((v, i) => (
        <Animated.View key={v.id} entering={i < 8 ? rise(i) : undefined}>
          <Pressable accessibilityRole="button" onPressIn={() => feel('tap')} onPress={() => router.push({ pathname: '/visit/[id]', params: { id: v.id } })}
            style={({ pressed }) => [shared.entry, pressed && { boxShadow: SHADOW.lightPressed }]}>
            <Mini v={v} />
            <View style={{ flex: 1 }}>
              <Strong>{v.name}</Strong>
              <Small style={s.line}>{v.area}</Small>
              <Small style={s.line}>{dateOf(v)} · {answerOf(v, 'atmosphere')} · {answerOf(v, 'purpose')}</Small>
            </View>
          </Pressable>
        </Animated.View>
      ))}
      {!visits.length && (
        <View style={{ alignItems: 'center', padding: S[5] }}>
          <Image source={ART.peek} style={{ width: 200, height: 200, marginBottom: S[4] }} />
          <Title style={{ fontSize: 22 }}>Pencil ready.</Title>
          <Small style={{ fontSize: 15, textAlign: 'center' }}>Your visits will appear here, saved only on this phone.</Small>
        </View>
      )}
      {unreadable > 0 && (
        <View style={s.aside}>
          <Small>Some saved data couldn’t be read. The original is kept on this phone.</Small>
          <Key icon="download-16" label="Export a copy" onPress={() => shareText('cafe-journal-unreadable.json', journal.unreadable()).catch(() => say('Couldn’t export it. The original is still here.'))} />
        </View>
      )}
    </Screen>
  );
}
const s = StyleSheet.create({
  mini: { width: 56, height: 68, padding: 3, borderRadius: 12 },
  inside: { flex: 1, borderRadius: 9, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: C.iris },
  line: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  aside: { marginTop: S[6], padding: S[4], gap: S[3], borderRadius: 18, backgroundColor: C.subtle },
});
