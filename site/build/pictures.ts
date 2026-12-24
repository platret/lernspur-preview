import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

/*
 * Offers the small copies made by scripts/images.mjs. A page only writes the original:
 *   <img src="/screens/capture.png" sizes="(max-width: 760px) 160px, 266px" alt="…" />
 * and gets AVIF and WebP in the listed widths, the size of the original, and the PNG as fallback.
 * `sizes` says how wide the picture is drawn. `picture` has no box of its own, see shell.css.
 */

interface Entry { name: string; width: number; height: number; widths: number[]; original: string }

const site = new URL('../', import.meta.url);
const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

function readList(): Record<string, Entry> {
  const list: Record<string, Entry> = JSON.parse(readFileSync(new URL('src/pictures/pictures.json', site), 'utf8'));
  for (const [source, entry] of Object.entries(list)) {
    const original = createHash('sha256').update(readFileSync(new URL(`public/${source}`, site))).digest('hex').slice(0, 16);
    if (original !== entry.original) throw new Error(`public/${source} has changed since its small copies were made. Run: npm run images`);
  }
  return list;
}

function offerCopies(tag: string, entry: Entry): string {
  const sizes = attribute(tag, 'sizes') ?? '(max-width: 760px) 90vw, 400px';
  const source = (type: string) =>
    `<source type="image/${type}" srcset="${entry.widths.map(width => `/src/pictures/${entry.name}-${width}.${type} ${width}w`).join(', ')}" sizes="${sizes}" />`;
  const image = tag
    .replace(/\s(?:sizes|width|height)="[^"]*"/g, '')
    .replace(/^<img/, `<img width="${entry.width}" height="${entry.height}"`);
  return `<picture>${source('avif')}${source('webp')}${image}</picture>`;
}

export function pictures(): Plugin {
  let list: Record<string, Entry>;
  return {
    name: 'lernspur-pictures',
    buildStart() { list = readList(); },
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replace(/<img\s[^>]*>/g, tag => {
        const entry = list[attribute(tag, 'src')?.replace(/^\.?\//, '') ?? ''];
        return entry ? offerCopies(tag, entry) : tag;
      }),
    },
  };
}
