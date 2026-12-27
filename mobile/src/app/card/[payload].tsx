// What a friend sees: one card, nothing from this phone's journal.
import type { SkImage } from '@shopify/react-native-skia';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { ART } from '../../components/art';
import { CollectibleCard } from '../../components/card';
import { drawPlate } from '../../components/card-art';
import { Body, Key, Screen, StickerType, Title } from '../../components/ui';
import { readPayload } from '../../core/links';
import { cardOf, isVisit, lookOf, summaryOf, type Visit } from '../../core/visit';
import { links } from '../../lib/journal';
import { C, S } from '../../theme';

type State = { at: 'opening' | 'offline' | 'gone' } | { at: 'open'; visit: Visit; plate: SkImage };
const home = () => router.replace('/');

export default function FriendCard() {
  const { payload } = useLocalSearchParams<{ payload: string }>();
  const [state, setState] = useState<State>({ at: 'opening' });
  const open = useCallback(async (): Promise<State> => {
    const p = readPayload(payload);
    if (!p || !links.enabled) return { at: 'gone' };
    try {
      const card = await links.open(p.id);
      const visit = card && { ...card, ...p, time: 0, source: 'manual' as const };
      // Someone else's data: check it like any other before drawing it.
      return visit && isVisit(visit) ? { at: 'open', visit, plate: await drawPlate(cardOf(visit)) } : { at: 'gone' };
    } catch { return { at: 'offline' }; }
  }, [payload]);
  useEffect(() => { let here = true; open().then((s) => { if (here) setState(s); }); return () => { here = false; }; }, [open]);
  const own = <Key tone="main" label="Start your own journal" onPress={home} />;

  if (state.at === 'open') return (
    <Screen tone="card" bottom={own}>
      <StickerType size={32} tilt={-3}>A friend’s café visit</StickerType>
      <CollectibleCard plate={state.plate} look={lookOf(state.visit)} description={summaryOf(state.visit)} big />
    </Screen>
  );
  if (state.at === 'opening') return <Screen tone="card"><ActivityIndicator accessibilityLabel="Opening card" color={C.focus} style={{ height: 400 }} /></Screen>;
  const offline = state.at === 'offline';
  return (
    <Screen tone="journal" bottom={offline ? <><Key tone="main" icon="refresh-20" label="Try again" onPress={() => { setState({ at: 'opening' }); open().then(setState); }} /><Key label="Start your own journal" onPress={home} /></> : own}>
      <View style={{ alignItems: 'center', padding: S[5] }}>
        <Image source={ART.peek} style={{ width: 200, height: 200, marginBottom: S[4] }} />
        <Title style={{ textAlign: 'center' }}>{offline ? 'Couldn’t open this card' : 'This card isn’t available'}</Title>
        <Body style={{ textAlign: 'center', color: C.muted, marginTop: 6 }}>{offline ? 'Check your connection and try again.' : 'It may have been removed by the person who shared it.'}</Body>
      </View>
    </Screen>
  );
}
