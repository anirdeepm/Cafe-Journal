// Which café? Three ways in: nearby, by name, or typed by hand. Nothing is chosen for the person.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Body, Key, rise, Round, Screen, shared, Small, Strong, Title } from '../components/ui';
import { nearby, sayDistance, search, type Found, type Place } from '../core/cafe-query';
import { AREA_MAX, NAME_MAX, type Source } from '../core/visit';
import { alreadyAllowed, ask, whereAmI } from '../lib/cafes';
import { feel } from '../lib/feel';
import { journal, useJournal } from '../lib/journal';
import { C, S, SHADOW } from '../theme';

const WHY = {
  denied: 'Location is off for Cafe Time. Search by name, or add the café yourself.',
  blocked: 'Location is off for Cafe Time. You can turn it on in Settings, or search by name.',
  off: 'Location is turned off on this phone. Search by name, or add the café yourself.',
  timeout: 'Couldn’t find your position. Try again near a window, or search by name.',
  empty: 'No cafés on our list within 1 km. Search by name, or add it yourself.',
  list: 'The café list couldn’t open. You can still add the café yourself.',
};
type Near = { state: 'idle' | 'looking' } | { state: 'done'; cafes: Found[]; rough: boolean } | { state: 'failed'; why: keyof typeof WHY };

export default function Choose() {
  const { draft, editing, visits } = useJournal();
  const [text, setText] = useState('');
  const [near, setNear] = useState<Near>({ state: 'idle' });
  const [found, setFound] = useState<{ for: string; cafes: Found[]; failed?: boolean } | null>(null);
  const [byHand, setByHand] = useState(false);
  const [name, setName] = useState(''), [area, setArea] = useState(''), [tried, setTried] = useState(false);
  const here = useRef<Place | undefined>(undefined); // only while this screen is open
  const left = useRef(false); // a late position must not change anything after a choice
  const query = text.trim();

  async function locate() {
    setNear({ state: 'looking' });
    const p = await whereAmI().catch(() => ({ ok: false, why: 'timeout' }) as const);
    if (left.current) return;
    if (!p.ok) return setNear({ state: 'failed', why: p.why });
    here.current = p.here;
    try {
      const cafes = await nearby(ask, p.here);
      if (!left.current) setNear(cafes.length ? { state: 'done', cafes, rough: p.rough } : { state: 'failed', why: 'empty' });
    } catch { if (!left.current) setNear({ state: 'failed', why: 'list' }); }
  }
  useEffect(() => {
    left.current = false;
    // Someone who has already allowed this gets nearby cafés as soon as they tap Check in.
    alreadyAllowed().then((yes) => { if (yes && !left.current) locate(); }).catch(() => {});
    return () => { left.current = true; };
  }, []);
  useEffect(() => {
    if (query.length < 2) return;
    let current = true;
    const wait = setTimeout(() => {
      search(ask, query, here.current)
        .then((cafes) => { if (current) setFound({ for: query, cafes }); })
        .catch(() => { if (current) setFound({ for: query, cafes: [], failed: true }); });
    }, 140);
    return () => { current = false; clearTimeout(wait); };
  }, [query]);

  function pick(cafe: { name: string; area: string }, source: Source) {
    if (left.current) return;
    left.current = true;
    const changing = !!draft;
    journal.setCafe(cafe.name, cafe.area, source);
    if (changing && router.canGoBack()) router.back();
    else router.replace('/check-in');
  }
  function addByHand() {
    setTried(true);
    if (name.trim() && area.trim()) pick({ name: name.trim(), area: area.trim() }, 'manual');
    else feel('oops');
  }
  function openByHand() {
    const own = editing && draft?.source === 'manual' ? draft : null;
    setName(query.slice(0, NAME_MAX) || own?.name || '');
    setArea(own?.area ?? (near.state === 'done' ? near.cafes[0].area.split(', ').at(-1)! : ''));
    setByHand(true);
  }

  const row = (c: { name: string; area: string; metres?: number }, key: string, i: number, source: Source) => (
    <Animated.View key={key} entering={rise(i)}>
      <Pressable accessibilityRole="button" onPressIn={() => feel('tap')} onPress={() => pick(c, source)} style={({ pressed }) => [shared.entry, { minHeight: 64 }, pressed && { boxShadow: SHADOW.lightPressed }]}>
        <View style={{ flex: 1 }}><Strong>{c.name}</Strong><Small style={{ fontSize: 13 }}>{c.area}</Small></View>
        {c.metres !== undefined && <Small style={{ fontSize: 13 }}>{sayDistance(c.metres)}</Small>}
      </Pressable>
    </Animated.View>
  );
  // Cafés from earlier visits, so a regular's usual place is one tap away.
  const seen = new Set<string>();
  const before = visits.filter((v) => v.source !== 'sample' && !seen.has(v.name + v.area) && seen.add(v.name + v.area)).slice(0, 3);
  const results = query.length >= 2 && found?.for === query ? found : null;
  const field = (label: string, value: string, set: (s: string) => void, max: number, hint: string, last?: boolean) => (
    <View style={{ marginTop: S[3], gap: 6 }}>
      <Strong style={{ fontSize: 15 }}>{label}</Strong>
      <TextInput accessibilityLabel={label} value={value} onChangeText={set} maxLength={max} autoCorrect={false} style={shared.input} returnKeyType={last ? 'done' : 'next'} onSubmitEditing={last ? addByHand : undefined} />
      {tried && !value.trim() && <Strong accessibilityLiveRegion="polite" style={{ color: C.attention, fontSize: 14 }}>{hint}</Strong>}
    </View>
  );

  return (
    <Screen tone="focus" bar={<Round icon="arrow-left-20" label={draft ? (editing ? 'Back to editing' : 'Back to check-in') : 'Cancel'} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}>
      <Title>Which café?</Title>
      <TextInput accessibilityLabel="Search cafés by name or area" placeholder="Search by name or area" placeholderTextColor={C.muted} value={text} onChangeText={setText} maxLength={60}
        autoCorrect={false} autoCapitalize="none" clearButtonMode="while-editing" returnKeyType="search" style={[shared.input, { marginTop: S[3] }]} />

      {results ? (
        <>
          {results.cafes.map((c, i) => row(c, String(c.id), i, 'matched'))}
          {!results.cafes.length && <Body style={{ marginTop: S[4] }}>{results.failed ? WHY.list : `Nothing called “${query}” on our list.`}</Body>}
        </>
      ) : query.length < 2 && (
        <>
          {near.state !== 'done' && (
            <View style={{ marginTop: S[4], gap: S[2] }}>
              <Key tone="dark" label={near.state === 'looking' ? 'Looking around…' : near.state === 'failed' && near.why !== 'empty' ? 'Try nearby again' : 'Find cafés near me'} disabled={near.state === 'looking'} onPress={locate} />
              {near.state === 'looking' ? <ActivityIndicator color={C.focus} style={{ marginTop: S[2] }} />
                : <Small accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>{near.state === 'failed' ? WHY[near.why] : 'Uses your location once. It never leaves this phone.'}</Small>}
              {near.state === 'failed' && near.why === 'blocked' && Platform.OS !== 'web' && <Key label="Open Settings" onPress={() => Linking.openSettings().catch(() => {})} />}
            </View>
          )}
          {near.state === 'done' && (
            <View style={{ marginTop: S[5] }}>
              <View style={shared.row}><Strong>Near you</Strong><Key icon="refresh-20" label="Look again" onPress={locate} /></View>
              {near.rough && <Small>Your position is approximate, so check the name.</Small>}
              {near.cafes.map((c, i) => row(c, String(c.id), i, 'matched'))}
            </View>
          )}
          {before.length > 0 && <View style={{ marginTop: S[6] }}><Strong>Been before</Strong>{before.map((v, i) => row(v, v.id, i, v.source))}</View>}
        </>
      )}

      <View style={{ marginTop: S[6] }}>
        {byHand ? (
          <View>
            <Title style={{ fontSize: 22 }}>Add another café</Title>
            {field('Café name', name, setName, NAME_MAX, 'Type a café name')}
            {field('Area and city', area, setArea, AREA_MAX, 'Type an area and city', true)}
            <Key tone="main" label="Continue" onPress={addByHand} style={{ marginTop: S[4] }} />
          </View>
        ) : <Key label="Can’t see it? Add it yourself" icon="plus-20" onPress={openByHand} />}
      </View>
      <Pressable accessibilityRole="link" onPress={() => router.push('/about')} style={{ minHeight: 44, justifyContent: 'center', marginTop: S[4] }}>
        <Small style={{ fontSize: 13, textAlign: 'center', textDecorationLine: 'underline' }}>Where this café list comes from</Small>
      </Pressable>
    </Screen>
  );
}
