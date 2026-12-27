import type { SkImage } from '@shopify/react-native-skia';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, Pressable, View, type ScrollViewInstance } from 'react-native';
import { CollectibleCard } from '../../components/card';
import { STICKERS } from '../../components/art';
import { cardPng, drawPlate } from '../../components/card-art';
import { Body, Key, Pop, Round, Screen, shared, Small, StickerType } from '../../components/ui';
import { WEB_URL } from '../../config';
import { linkPayload } from '../../core/links';
import { cardOf, lookOf, STICKER_NAMES, summaryOf } from '../../core/visit';
import { feel } from '../../lib/feel';
import { journal, links, say, useJournal } from '../../lib/journal';
import { savePng, shareLink, sharePng } from '../../lib/share';
import { C, R, S, SHADOW } from '../../theme';

const leave = () => router.dismissTo('/journal');

export default function VisitCard() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const { visits, sessionOnly } = useJournal();
  const v = visits.find((x) => x.id === id);
  const [plate, setPlate] = useState<SkImage | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState<'' | 'link' | 'stop' | 'card'>('');
  const [link, setLink] = useState(() => links.find(id));
  const rail = useRef<ScrollViewInstance>(null);
  const here = useRef(true);
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);

  const model = v && cardOf(v), print = model && JSON.stringify(model);
  useEffect(() => {
    if (!print) return;
    let current = true;
    drawPlate(JSON.parse(print)).then((p) => {
      if (!current) return;
      setPlate(p); setFailed(false);
      if (fresh) feel('reveal');
      // After a save the buttons wait for the flip, so a double tap on Save can't also press Share.
      setTimeout(() => { if (current) setReady(true); }, fresh ? 640 : 0);
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [print, fresh]);
  if (!v) return <Screen tone="card" bar={<Round icon="arrow-left-20" label="All visits" onPress={leave} />}><Body style={{ textAlign: 'center' }}>This visit isn’t in your journal any more.</Body></Screen>;
  const look = lookOf(v), visit = v;

  async function send(how: 'share' | 'save') {
    if (busy || !plate) return;
    setBusy('card');
    try {
      const png = await cardPng(plate, look);
      if (how === 'share') await sharePng(png);
      else if ((await savePng(png)) === 'saved') { say('Saved to your photos'); feel('done'); }
      else say('Photo access is off. Turn it on in Settings, or use Share card.');
    } catch { say(how === 'share' ? 'Couldn’t open sharing. Try Save picture instead.' : 'Couldn’t save the picture. Try Share card instead.'); }
    if (here.current) setBusy('');
  }
  async function makeOrSend() {
    if (busy) return;
    if (link) {
      try { if ((await shareLink(visit.name, `${WEB_URL}#card=${linkPayload(link.id, look)}`)) === 'copied') say('Link copied'); } catch { say('Couldn’t open sharing. Try again.'); }
      return;
    }
    setBusy('link');
    try { await links.save(visit); if (here.current) { say('Link ready'); feel('done'); } }
    catch { if (here.current) say('Couldn’t create the link. Check your connection and try again. Your visit is still saved.'); }
    if (here.current) { setLink(links.find(id)); setBusy(''); }
  }
  async function stop() {
    setBusy('stop');
    let text = 'Link removed. It no longer opens.';
    try { await links.remove(id); } catch { text = 'You seem to be offline. The link will be removed next time you open the app online.'; }
    if (here.current) { say(text); setLink(links.find(id)); setBusy(''); }
  }

  return (
    <Screen tone="card" bar={<Round icon="arrow-left-20" label="All visits" onPress={leave} />}
      bottom={<>
        <Key tone="main" icon="share-20" label="Share card" disabled={!ready || !!busy} onPress={() => send('share')} />
        <View style={{ flexDirection: 'row', gap: S[3] }}>
          <Key icon="download-20" label="Save picture" disabled={!ready || !!busy} onPress={() => send('save')} style={{ flex: 1 }} />
          {links.enabled && <Key icon="link-20" label={busy === 'link' ? 'Creating…' : link ? 'Send link' : 'Create link'} disabled={!ready || !!busy} onPress={makeOrSend} style={{ flex: 1 }} />}
        </View>
      </>}>
      {!!fresh && <StickerType size={34} tilt={-3}>{sessionOnly ? 'Saved for now' : 'Card collected!'}</StickerType>}
      {failed ? <Body accessibilityRole="alert" style={{ textAlign: 'center', marginVertical: S[6] }}>The card picture couldn’t be drawn, but your visit is saved.{'\n\n'}{summaryOf(v)}</Body>
        : plate ? <CollectibleCard plate={plate} look={look} description={summaryOf(v)} big={!!fresh} onMove={(sx, sy) => journal.decorate(id, { ...look, sx, sy })} />
          : <ActivityIndicator color={C.focus} style={{ height: 300 }} />}
      <Small style={{ textAlign: 'center', color: '#3f3c4a' }}>Pick a sticker, then drag it on the card</Small>
      <ScrollView ref={rail} horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Stickers" style={{ marginHorizontal: -S[4], marginTop: 4, flexGrow: 0 }} contentContainerStyle={{ gap: 10, paddingHorizontal: S[4], paddingTop: 6, paddingBottom: 14 }}
        onContentSizeChange={(w) => { if (!ready) rail.current?.scrollTo({ x: Math.max(0, (w / STICKERS.length) * (look.sticker - 2)), animated: false }); }}>
        {STICKERS.map((art, i) => {
          const on = look.sticker === i;
          return (
            <Pressable key={i} accessibilityRole="button" accessibilityLabel={STICKER_NAMES[i]} aria-pressed={on} accessibilityState={{ selected: on }} onPress={() => { feel('swap'); journal.decorate(id, { ...look, sticker: i }); }}
              style={{ width: 58, height: 58, padding: 4, borderRadius: R.control, backgroundColor: on ? C.roast : C.paper, boxShadow: on ? SHADOW.dark : SHADOW.light }}>
              <Pop on={on} from={1.3} style={{ flex: 1 }}><Image source={art} style={{ flex: 1 }} /></Pop>
            </Pressable>
          );
        })}
      </ScrollView>
      {link && (
        <View style={shared.strip}>
          <Body style={{ flex: 1, fontSize: 14 }}>Anyone with the link can see this card</Body>
          <Key label={busy === 'stop' ? 'Removing…' : 'Stop sharing'} disabled={!!busy} onPress={stop} />
        </View>
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: S[3], marginTop: S[4] }}>
        <Key icon="pencil-16" label="Edit" onPress={() => { journal.edit(v); router.push('/check-in'); }} />
        <Key icon="trash-16" label="Delete" danger onPress={() => { leave(); journal.remove(id); }} />
      </View>
    </Screen>
  );
}
