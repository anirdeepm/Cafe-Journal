// The person's own café photos. Kept in the app's private folder; visits store only the file name,
// because the folder's full path can change when the app updates.
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { newId } from '../core/visit';

const web = Platform.OS === 'web';
const folder = () => new Directory(Paths.document, 'photos');
export const photoUri = (name?: string) => (!name ? undefined : web ? name : new File(folder(), name).uri);

export type Picked = { ok: true; photo: string } | { ok: false; why: 'cancelled' | 'blocked' | 'failed' };
export async function takePhoto(from: 'camera' | 'library'): Promise<Picked> {
  try {
    // Choosing from the library needs no permission: the system picker hands over only the chosen photo.
    if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return { ok: false, why: 'blocked' };
    const pick = from === 'camera' ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
    const r = await pick({ mediaTypes: ['images'], quality: 1, exif: false });
    if (r.canceled) return { ok: false, why: 'cancelled' };
    const { uri, width, height } = r.assets[0];
    // Re-encoding turns the photo upright and drops its hidden location data.
    const ctx = ImageManipulator.manipulate(uri);
    if (Math.max(width, height) > 1800) ctx.resize(width > height ? { width: 1800 } : { height: 1800 });
    const saved = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.86 });
    if (web) return { ok: true, photo: saved.uri };
    if (!folder().exists) await folder().create({ intermediates: true });
    const name = `${newId()}.jpg`;
    await new File(saved.uri).copy(new File(folder(), name));
    return { ok: true, photo: name };
  } catch { return { ok: false, why: 'failed' }; }
}
// Runs when the app opens, when nothing can still be undone.
export async function sweepPhotos(used: (string | undefined)[]) {
  if (web) return;
  try {
    if (!folder().exists) return;
    for (const f of await folder().list()) if (f instanceof File && !used.includes(f.name)) await f.delete();
  } catch {}
}
