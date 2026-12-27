import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Tabs } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ART } from '../../components/art';
import { Icon, Pop } from '../../components/ui';
import { feel } from '../../lib/feel';
import { C, F, SHADOW } from '../../theme';

const TABS = [{ name: 'index', href: '/', label: 'Home', pose: ART.wave, icon: 'emoji-24' }, { name: 'journal', href: '/journal', label: 'Journal', pose: ART.peek, icon: 'book-24' }] as const;

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={({ state }) => (
      <View accessibilityRole="tablist" style={{ backgroundColor: C.paper, boxShadow: SHADOW.tabs, paddingBottom: bottom }}>
        <View style={{ flexDirection: 'row', width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20 }}>
          {TABS.map((tab) => {
            const open = state.routes[state.index]?.name === tab.name;
            return (
              <Pressable key={tab.name} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected: open }}
                onPress={() => { if (!open) { feel('tap'); router.navigate(tab.href); } }}
                style={{ flex: 1, height: 64, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 9, gap: 3 }}>
                {/* The open tab shows the bean itself; the other shows an outline icon. */}
                {open && <LinearGradient colors={[C.focus, C.lip]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', top: 0, width: 104, height: 4, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 }} />}
                {open ? <Pop on={open} from={0.4}><Image source={tab.pose} style={{ width: 38, height: 38, marginBottom: -3 }} /></Pop>
                  : <View style={{ marginBottom: 4 }}><Icon name={tab.icon} color={C.muted} /></View>}
                <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: open ? F.bold : F.body, fontSize: 13, color: open ? C.ink : C.muted }}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    )}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="journal" />
    </Tabs>
  );
}
