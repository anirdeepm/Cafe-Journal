// Draws the collectible card at 1080 x 1320, the same layout as the web app's card.js. The screen and the
// shared picture use this one drawing. Knows nothing about storage or screens.
import { ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { ClipOp, FilterMode, ImageFormat, MipmapMode, Skia, TextAlign, TileMode, type SkCanvas, type SkImage, type SkTypefaceFontProvider } from '@shopify/react-native-skia';
import { Asset } from 'expo-asset';
import { CARD, type CardModel, type Look } from '../core/visit';
import { photoUri } from '../lib/photos';
import { ART, STICKERS } from './art';

const local = async (module: number) => { const a = await Asset.fromModule(module).downloadAsync(); return a.localUri ?? a.uri; };
const images = new Map<number, Promise<SkImage | null>>();
const fromUri = async (uri: string) => Skia.Image.MakeImageFromEncoded(await Skia.Data.fromURI(uri));
export function bundled(module: number) {
  let found = images.get(module);
  if (!found) images.set(module, (found = local(module).then(fromUri).catch(() => { images.delete(module); return null; })));
  return found;
}
let fonts: Promise<SkTypefaceFontProvider> | undefined;
const loadFonts = () => (fonts ??= (async () => {
  const provider = Skia.TypefaceFontProvider.Make();
  for (const [name, file] of [['Big', ArchivoBlack_400Regular], ['DM', DMSans_700Bold]] as const) {
    const face = Skia.Typeface.MakeFreeTypeFaceFromData(await Skia.Data.fromURI(await local(file)));
    if (face) provider.registerFont(face, name);
  }
  return provider;
})().catch((e) => { fonts = undefined; throw e; }));
// Called while the questions are open, so the card is ready at Save.
export const preloadCard = () => { loadFonts().catch(() => {}); bundled(ART.sky); bundled(ART.cheer); };

const LEFT = 80, RIGHT = 994, INK = '#16141c';
type Sizes = [size: number, lines: number][];
function lay(fontsIn: SkTypefaceFontProvider, text: string, family: 'Big' | 'DM', sizes: Sizes, width: number, right = false) {
  const make = (size: number) => {
    const p = Skia.ParagraphBuilder.Make({ textAlign: right ? TextAlign.Right : TextAlign.Left }, fontsIn)
      .pushStyle({ color: Skia.Color(INK), fontFamilies: [family], fontSize: size }).addText(text).build();
    p.layout(width);
    return p;
  };
  // Shrink, then wrap to two lines, so long names stay legible instead of being squeezed.
  for (const [size, max] of sizes) { const p = make(size); if (p.getLineMetrics().length <= max) return p; }
  return make(sizes[sizes.length - 1][0]);
}
type Laid = ReturnType<typeof lay>;
// Places the last line's baseline at y.
const put = (canvas: SkCanvas, p: Laid, x: number, y: number) => p.paint(canvas, x, y - (p.getLineMetrics().at(-1)?.baseline ?? 0));

function cover(canvas: SkCanvas, image: SkImage, box: { x: number; y: number; width: number; height: number }) {
  const w = image.width(), h = image.height(), s = Math.max(box.width / w, box.height / h);
  const sw = box.width / s, sh = box.height / s;
  canvas.drawImageRectOptions(image, { x: (w - sw) / 2, y: (h - sh) / 2, width: sw, height: sh }, box, FilterMode.Linear, MipmapMode.None);
}
const FOIL = ['#f7afd8', '#fff9d8', '#9ef1ff', '#b498fb', '#ffffff', '#b1ffdf', '#f2b6e9', '#ffe186', '#a8ceff', '#fdfaff'];

// Everything except the sticker.
export async function drawPlate(c: CardModel): Promise<SkImage> {
  const photo = photoUri(c.photo);
  const [f, sky, bean, own] = await Promise.all([loadFonts(), bundled(ART.sky), bundled(ART.cheer), photo ? fromUri(photo).catch(() => null) : null]);
  const surface = Skia.Surface.MakeOffscreen(CARD.w, CARD.h) ?? Skia.Surface.Make(CARD.w, CARD.h);
  if (!surface) throw Error('No drawing surface');
  const canvas = surface.getCanvas();
  const all = Skia.XYWHRect(0, 0, CARD.w, CARD.h), top = Skia.XYWHRect(36, 36, 1008, 556);
  const fill = (color: string) => { const p = Skia.Paint(); p.setAntiAlias(true); p.setColor(Skia.Color(color)); return p; };
  const fade = (from: [number, number], to: [number, number], colors: string[]) => {
    const p = Skia.Paint();
    p.setShader(Skia.Shader.MakeLinearGradient(Skia.Point(...from), Skia.Point(...to), colors.map((x) => Skia.Color(x)), null, TileMode.Clamp));
    return p;
  };
  canvas.drawRect(all, fade([0, 120], [1080, 1160], FOIL));
  canvas.save();
  canvas.clipRRect(Skia.RRectXY(Skia.XYWHRect(36, 36, 1008, 1248), 45, 45), ClipOp.Intersect, true);
  canvas.drawRect(all, fill('#ffffffea'));
  if (own) cover(canvas, own, top);
  else if (sky) canvas.drawImageRectOptions(sky, { x: 0, y: 320, width: sky.width(), height: sky.width() * 0.55 }, top, FilterMode.Linear, MipmapMode.None);
  else canvas.drawRect(top, fill('#ddd9ff'));
  // A light iris and pink wash ties any photo to the palette.
  canvas.drawRect(top, fade([36, 36], [1044, 592], ['#c0a0ff4d', '#ffffff00', '#ffbbfa40']));
  if (bean) cover(canvas, bean, { x: 40, y: 292, width: 310, height: 310 });
  const name = lay(f, c.name, 'Big', [[84, 1], [76, 1], [68, 1], [60, 2], [52, 2], [44, 2], [36, 2], [30, 2]], RIGHT - LEFT);
  put(canvas, name, LEFT - 3, name.getLineMetrics().length > 1 ? 720 : 704);
  const area = lay(f, c.area, 'DM', [[39, 1], [34, 1], [30, 1], [27, 2], [23, 2], [18, 2]], 610);
  put(canvas, area, LEFT + 2, area.getLineMetrics().length > 1 ? 796 : 774);
  put(canvas, lay(f, c.date, 'DM', [[36, 1]], 300, true), RIGHT - 300, 774);
  c.rows.forEach((r, i) => {
    const y = 827 + i * 106;
    canvas.drawRect(Skia.XYWHRect(LEFT, y, RIGHT - LEFT, 2), fill('#d4d2dd'));
    put(canvas, lay(f, r.label, 'DM', [[41, 1]], 420), LEFT, y + 69);
    put(canvas, lay(f, r.value, 'Big', [[42, 1]], 480, true), RIGHT - 480, y + 69);
  });
  canvas.restore();
  surface.flush();
  const shot = surface.makeImageSnapshot();
  return shot.makeNonTextureImage() ?? shot;
}

// The finished picture. The sticker is always stuck down, even if shared mid-animation.
export async function cardPng(plate: SkImage, look: Look): Promise<Uint8Array> {
  const sticker = await bundled(STICKERS[look.sticker]);
  const surface = Skia.Surface.MakeOffscreen(CARD.w, CARD.h) ?? Skia.Surface.Make(CARD.w, CARD.h);
  if (!surface) throw Error('No drawing surface');
  const canvas = surface.getCanvas();
  canvas.drawImage(plate, 0, 0);
  if (sticker) {
    const p = Skia.Paint();
    p.setImageFilter(Skia.ImageFilter.MakeDropShadow(0, 12, 10, 10, Skia.Color('#19112b55'), null));
    canvas.translate(look.sx, look.sy);
    canvas.rotate((0.16 * 180) / Math.PI, 0, 0);
    canvas.saveLayer(p);
    canvas.drawImageRectOptions(sticker, { x: 0, y: 0, width: sticker.width(), height: sticker.height() }, { x: -130, y: -130, width: 260, height: 260 }, FilterMode.Linear, MipmapMode.None);
    canvas.restore();
  }
  surface.flush();
  return surface.makeImageSnapshot().encodeToBytes(ImageFormat.PNG, 100);
}
