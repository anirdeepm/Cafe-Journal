// Credits the data licences ask for, and what happens to someone's own data.
import { router } from 'expo-router';
import { Linking, View } from 'react-native';
import { Body, Key, Round, Screen, Small, Strong, Title } from '../components/ui';
import { S } from '../theme';

const Part = ({ title, text }: { title: string; text: string }) => <View style={{ marginTop: S[5], gap: 4 }}><Strong>{title}</Strong><Body style={{ fontSize: 15 }}>{text}</Body></View>;
export default function About() {
  return (
    <Screen tone="focus" bar={<Round icon="arrow-left-20" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}>
      <Title>About the café list</Title>
      <Part title="Real places" text="About 38,500 cafés across India, from the Overture Maps release of 16 December 2026. The list is stored in the app, so searching works offline." />
      <Part title="It can be wrong" text="Cafés open, close and move. If one is missing or out of date, add it yourself." />
      <Part title="Your location" text="Used once, on this phone, when you look for nearby cafés. It isn’t saved or sent anywhere." />
      <Part title="Your visits and photos" text="Kept on this phone. If you create a link, only that card’s name, area, date and answers go online. Photos never do." />
      <Small style={{ marginTop: S[6] }}>Place data © Overture Maps Foundation and its contributors, under CDLA-Permissive-2.0: Meta, Microsoft, PinMeTo, Krick, RenderSEO, DAC, BrightQuery, Birdeye, Uberall and OpenTravel Alliance. Also AllThePlaces, CC0 1.0, and Foursquare, © 2024 Foursquare Labs, Inc., Apache-2.0. Filtered and tidied for this app.</Small>
      <Key label="Overture attribution and licences" onPress={() => Linking.openURL('https://docs.overturemaps.org/attribution/').catch(() => {})} style={{ marginTop: S[4] }} />
    </Screen>
  );
}
