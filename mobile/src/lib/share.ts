// Handing a finished card to other apps.
import { File, Paths } from 'expo-file-system';
import * as Clipboard from 'expo-clipboard';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

function download(png: Uint8Array, name: string) {
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([png as never], { type: 'image/png' }));
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function toFile(png: Uint8Array) {
  const f = new File(Paths.cache, 'cafe-visit.png');
  await f.write(png);
  return f.uri;
}
export async function sharePng(png: Uint8Array) {
  if (Platform.OS === 'web') return download(png, 'cafe-visit.png');
  await Sharing.shareAsync(await toFile(png), { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share this café' });
}
export async function savePng(png: Uint8Array): Promise<'saved' | 'blocked'> {
  if (Platform.OS === 'web') { download(png, 'cafe-visit.png'); return 'saved'; }
  // Add-only: the app never asks to see the photo library.
  if (!(await requestPermissionsAsync(true)).granted) return 'blocked';
  await Asset.create(await toFile(png));
  return 'saved';
}
export async function shareLink(name: string, url: string): Promise<'shared' | 'copied'> {
  if (Platform.OS === 'web') { await Clipboard.setStringAsync(url); return 'copied'; }
  await Share.share(Platform.OS === 'ios' ? { url } : { message: `${name}\n${url}` });
  return 'shared';
}
export async function shareText(name: string, text: string) {
  if (Platform.OS === 'web') return;
  const f = new File(Paths.cache, name);
  await f.write(text);
  await Sharing.shareAsync(f.uri, { mimeType: 'application/json' });
}
