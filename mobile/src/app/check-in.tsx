import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { preloadCard } from '../components/card-art';
import { Key, Pop, Round, Screen, shared, Small, Strong, Title } from '../components/ui';
import { dateOf, QUESTIONS, unanswered, type Field } from '../core/visit';
import { feel, type Feel } from '../lib/feel';
import { journal, links, say, useJournal } from '../lib/journal';
import { photoUri, takePhoto } from '../lib/photos';
import { C, F, R, S, SHADOW } from '../theme';

export default function CheckIn() {
  const { draft, editing } = useJournal();
  const [missing, setMissing] = useState<Field[]>([]);
  const [tries, setTries] = useState(0);
  const [adding, setAdding] = useState(false);
  const saved = useRef(false);
  const tops = useRef<Partial<Record<Field, number>>>({});
  const scroll = useRef<{ scrollTo(to: { y: number; animated: boolean }): void } | null>(null);
  useEffect(() => {
    if (!journal.now().draft) router.replace('/'); // opened without choosing a café
    preloadCard();
    return () => { if (!saved.current) journal.discard(); };
  }, []);
  if (!draft) return <Screen tone="focus">{null}</Screen>;

  const left = unanswered(draft);
  function answer(field: Field, code: string) {
    journal.answer(field, code);
    const now = left.filter((f) => f !== field);
    feel(`answer${Math.min(3, 3 - now.length)}` as Feel);
    if (missing.length) setMissing(now); // only clears marks; never flags before a save
  }
  async function photo(from: 'camera' | 'library') {
    setAdding(true);
    const r = await takePhoto(from);
    setAdding(false);
    if (r.ok) journal.setPhoto(r.photo);
    else if (r.why === 'blocked') say('Camera access is off. Turn it on in Settings, or choose a photo.');
    else if (r.why === 'failed') say('Couldn’t add that photo. Try another one.');
  }
  function save() {
    if (saved.current) return;
    if (left.length) {
      setMissing(left); setTries((n) => n + 1); feel('oops');
      say(`${left.length} left to answer`);
      return scroll.current?.scrollTo({ y: Math.max(0, (tops.current[left[0]] ?? 0) - 20), animated: true });
    }
    saved.current = true;
    const wasEditing = editing, v = journal.save();
    if (!v) { saved.current = false; return say('Your answers are still here. Try saving again.'); }
    if (wasEditing) {
      router.back(); say('Changes saved');
      // Keep an existing link in step with the edit.
      if (links.find(v.id)) links.save(v).catch(() => say('Saved here, but the shared link still shows the old answers. Edit and save again when you’re online.'));
    } else router.replace({ pathname: '/visit/[id]', params: { id: v.id, fresh: '1' } });
  }

  return (
    <Screen tone="focus" scroll={scroll as never}
      bar={<Round icon="close-20" label={editing ? 'Cancel editing' : 'Cancel check-in'} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      bottom={<Pop on={!left.length} from={0.94}><Key tone="main" label={editing ? 'Save changes' : 'Save visit'} onPress={save} /></Pop>}>
      <View style={shared.row}>
        <View style={{ flex: 1 }}><Title>{draft.name}</Title><Small style={{ marginTop: 4 }}>{draft.area}{editing ? ` · ${dateOf(draft)}` : ''}</Small></View>
        <Key label="Change" accessibilityLabel="Change café" onPress={() => router.push('/choose')} />
      </View>
      {QUESTIONS.map((q) => (
        <View key={q.field} onLayout={(e) => { tops.current[q.field] = e.nativeEvent.layout.y; }}>
          <Shake on={missing.includes(q.field) ? tries : 0} style={[{ marginTop: 18 }, missing.includes(q.field) && s.missing]}>
            <Strong style={{ marginBottom: 9 }}>{q.ask}</Strong>
            {missing.includes(q.field) && <Strong style={{ color: C.attention, fontSize: 14, marginBottom: 9 }}>Choose one answer</Strong>}
            <View accessibilityRole="radiogroup" accessibilityLabel={q.ask} style={{ flexDirection: 'row', gap: S[3] }}>
              {Object.entries(q.options).map(([code, label]) => {
                const on = draft.answers[q.field] === code;
                return (
                  <Pressable key={code} accessibilityRole="radio" accessibilityLabel={label} aria-checked={on} accessibilityState={{ checked: on }} onPress={() => answer(q.field, code)}
                    style={({ pressed }) => [s.pick, on && s.picked, pressed && !on && { boxShadow: SHADOW.lightPressed }]}>
                    <Text maxFontSizeMultiplier={1.3} style={[s.word, on && { color: C.cream }]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Shake>
        </View>
      ))}
      <View style={{ marginTop: S[6] }}>
        <Strong style={{ marginBottom: 9 }}>Add your own photo <Text style={{ fontFamily: F.body, color: C.muted }}>(optional)</Text></Strong>
        {draft.photo ? (
          <View style={shared.strip}>
            <Image source={{ uri: photoUri(draft.photo) }} accessibilityLabel="Your café photo" style={s.photo} contentFit="cover" />
            <Key icon="trash-16" label="Remove photo" onPress={() => journal.setPhoto(undefined)} />
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: S[3] }}>
            {Platform.OS !== 'web' && <Key label="Take photo" disabled={adding} onPress={() => photo('camera')} style={{ flex: 1 }} />}
            <Key label="Choose photo" disabled={adding} onPress={() => photo('library')} style={{ flex: 1 }} />
          </View>
        )}
      </View>
    </Screen>
  );
}
function Shake({ on, style, children }: { on: number; style: object; children: React.ReactNode }) {
  const x = useSharedValue(0);
  useEffect(() => { if (on) { x.set(-7); x.set(withSpring(0, { mass: 1, damping: 5, stiffness: 420 })); } }, [on, x]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  return <Animated.View style={[style, move]}>{children}</Animated.View>;
}
const s = StyleSheet.create({
  pick: { flex: 1, minHeight: 50, paddingHorizontal: 2, paddingVertical: 8, borderRadius: R.control, alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper, boxShadow: SHADOW.light },
  picked: { backgroundColor: C.roast, boxShadow: SHADOW.dark },
  word: { fontFamily: F.body, fontSize: 14, color: C.ink, textAlign: 'center' },
  missing: { borderLeftWidth: 3, borderLeftColor: C.attention, paddingLeft: 12 },
  photo: { width: 84, height: 48, borderRadius: 12 },
});
