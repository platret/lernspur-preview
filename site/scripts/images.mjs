/*
 * Makes the small copies of the app pictures: npm run images
 *
 * The PNG files in public/ stay the originals. Every picture named below gets AVIF and WebP copies
 * in the widths the pages draw, in src/pictures/, and an entry in src/pictures/pictures.json.
 * build/pictures.ts reads that list and offers the copies to the browser. Run this again after
 * changing an original and commit the result; the build stops when a copy is out of date.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const file = path => new URL(path, root).pathname;
const store = name => `store/screenshots/${name}.png`;

/*
 * Six app screens are cut out of the store pictures, which show the same screens with real example
 * content and one time of day. All six store pictures place the phone's screen in the same spot.
 */
const screen = { left: 195, top: 800, width: 930, height: 2022 };
const corner = 96;
const cutOuts = { capture: '01-capture', journal: '02-journal', goals: '03-goals', cards: '04-cards', weekly: '05-weekly', report: '06-report' };
/* On these two the content behind the tab bar shows through it. From here on the page's own colour runs down to the end. */
const plainFrom = { goals: 1790, weekly: 1802 };

/* Drawn width in CSS pixels, times the pixel density of the display. */
const pictures = [
  // Home: 140 to 304. App-Einblicke: up to 350, which is 1050 on a phone with three pixels per point.
  { widths: [320, 480, 720, 960], sources: ['welcome', 'capture', 'modules', 'journal', 'goals', 'cards', 'weekly', 'widget', 'report'].map(name => `screens/${name}.png`) },
  // Version 1.0: 226 on phones, 267 elsewhere.
  { widths: [320, 480, 720], sources: ['01-capture', '02-journal', '03-goals', '04-cards', '05-weekly', '06-report'].map(store) },
  // The banner fills the page up to 1200, the icon is 76 or 100.
  { widths: [720, 1080, 1600, 2400], sources: ['store/banner.png'] },
  { widths: [160, 320], sources: ['app-icon.png'] },
];

/** The store pictures draw a phone around the screen. Its dark corners get the colour of the screen beside them. */
async function cutOut(source, plain = Infinity) {
  const { data, info } = await sharp(file(`public/${source}`)).removeAlpha().extract(screen).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const radius = corner - 4;
  const shot = Buffer.from(data);
  for (let y = 0; y < height; y += 1) {
    const centreY = y < corner ? corner : y >= height - corner ? height - 1 - corner : y;
    if (centreY === y) continue;
    for (let x = 0; x < width; x += 1) {
      const centreX = x < corner ? corner : x >= width - corner ? width - 1 - corner : x;
      const distance = Math.hypot(x - centreX, y - centreY);
      if (centreX === x || distance <= radius) continue;
      const fromX = Math.round(centreX + (x - centreX) * radius / distance);
      const fromY = Math.round(centreY + (y - centreY) * radius / distance);
      shot.copy(data, (y * width + x) * channels, (fromY * width + fromX) * channels, (fromY * width + fromX + 1) * channels);
    }
  }
  // Above that line the page already darkens a little, row by row; the empty margin at x = 30 says by how much.
  const page = [0, 1, 2].map(channel => data[(1000 * width + 30) * channels + channel]);
  for (let y = plain - 80; y < height; y += 1) {
    const margin = [...data.subarray((y * width + 30) * channels, (y * width + 30) * channels + 3)];
    for (let x = 0; x < width; x += 1) for (let channel = 0; channel < 3; channel += 1) {
      const at = (y * width + x) * channels + channel;
      data[at] = y >= plain ? page[channel] : Math.min(255, Math.round(data[at] * page[channel] / margin[channel]));
    }
  }
  return sharp(data, { raw: { width, height, channels } }).png({ compressionLevel: 9, effort: 10 }).toBuffer();
}

for (const [name, source] of Object.entries(cutOuts)) {
  await writeFile(file(`public/screens/${name}.png`), await cutOut(store(source), plainFrom[name]));
}

await rm(file('src/pictures'), { recursive: true, force: true });
await mkdir(file('src/pictures'), { recursive: true });
const list = {};
let bytes = 0;
for (const { widths, sources } of pictures) {
  for (const source of sources) {
    const original = await readFile(file(`public/${source}`));
    const { width, height } = await sharp(original).metadata();
    const name = source.replace(/\.png$/, '').replaceAll('/', '-');
    const made = [...new Set(widths.map(wanted => Math.min(wanted, width)))];
    for (const wanted of made) {
      const small = await sharp(original).removeAlpha().resize({ width: wanted }).png().toBuffer();
      for (const [type, copy] of [
        ['avif', await sharp(small).avif({ quality: 60, effort: 6 }).toBuffer()],
        ['webp', await sharp(small).webp({ quality: 82, effort: 6, smartSubsample: true }).toBuffer()],
      ]) {
        await writeFile(file(`src/pictures/${name}-${wanted}.${type}`), copy);
        bytes += copy.length;
      }
    }
    list[source] = { name, width, height, widths: made, original: createHash('sha256').update(original).digest('hex').slice(0, 16) };
    console.log(`${source}  ${made.join(', ')}`);
  }
}
await writeFile(file('src/pictures/pictures.json'), `${JSON.stringify(list, null, 2)}\n`);
console.log(`${Object.keys(list).length} pictures, ${(bytes / 1e6).toFixed(1)} MB of copies in src/pictures/`);
