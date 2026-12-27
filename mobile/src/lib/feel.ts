// Sound and touch feedback. It only follows a tap, and never carries news that isn't also on screen.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { flag, setFlag } from './storage';

const FILES = {
  tap: require('../../assets/sounds/tap.wav'), press: require('../../assets/sounds/press.wav'),
  answer0: require('../../assets/sounds/answer-0.wav'), answer1: require('../../assets/sounds/answer-1.wav'),
  answer2: require('../../assets/sounds/answer-2.wav'), answer3: require('../../assets/sounds/answer-3.wav'),
  hop: require('../../assets/sounds/hop.wav'), swap: require('../../assets/sounds/swap.wav'),
  spring: require('../../assets/sounds/spring.wav'), stick: require('../../assets/sounds/stick.wav'),
  reveal: require('../../assets/sounds/reveal.wav'), done: require('../../assets/sounds/done.wav'), oops: require('../../assets/sounds/oops.wav'),
};
export type Feel = keyof typeof FILES;
const light = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
const TOUCH: Partial<Record<Feel, () => Promise<void>>> = {
  tap: () => Haptics.selectionAsync(), answer0: () => Haptics.selectionAsync(), answer1: () => Haptics.selectionAsync(),
  answer2: () => Haptics.selectionAsync(), answer3: light, press: light, hop: light, swap: () => Haptics.selectionAsync(),
  stick: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  reveal: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  oops: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
};

const KEY = 'cafe-sound';
let on = flag(KEY, true);
const players: Partial<Record<Feel, AudioPlayer>> = {};
// Respects the silent switch and never stops someone's music.
setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false } as never).catch(() => {});

export function feel(name: Feel) {
  if (Platform.OS !== 'web') TOUCH[name]?.().catch(() => {});
  if (!on) return;
  try {
    const p = (players[name] ??= createAudioPlayer(FILES[name]));
    p.volume = 0.7;
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {}
}
export const soundOn = () => on;
export function toggleSound() {
  on = !on;
  setFlag(KEY, on);
  feel('done');
  return on;
}
