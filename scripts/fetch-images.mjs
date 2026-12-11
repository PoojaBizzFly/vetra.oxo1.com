// Downloads the site's photography once and stores it as HD WebP in public/images/<key>.webp, so the
// website never loads images from a third-party host at runtime. Re-run only to add or replace photos:
//   node scripts/fetch-images.mjs            (skips files that already exist)
//   node scripts/fetch-images.mjs --force    (downloads everything again)
// Sources: Unsplash (unsplash.com/license) and Pexels (pexels.com/license), both free to download and self-host.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { SOURCES } from './image-sources.mjs';

const WIDTH = 1920; // HD
const url = ([, host, id]) => host === 'unsplash'
  ? `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${WIDTH}&q=82&fm=webp`
  : `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${WIDTH}&fm=webp`;

mkdirSync('public/images', { recursive: true });
const force = process.argv.includes('--force');
let ok = 0, failed = 0;
for (const entry of SOURCES) {
  const file = `public/images/${entry[0]}.webp`;
  if (!force && existsSync(file)) { ok++; continue; }
  try {
    const res = await fetch(url(entry));
    const buf = Buffer.from(await res.arrayBuffer());
    if (!res.ok || buf.subarray(0, 4).toString() !== 'RIFF' || buf.subarray(8, 12).toString() !== 'WEBP') throw new Error(`HTTP ${res.status}, not WebP`);
    writeFileSync(file, buf); ok++;
  } catch (e) { failed++; console.error(`FAILED ${entry[0]}: ${e.message}`); }
}
console.log(`images: ${ok} ok, ${failed} failed`);
if (failed) process.exit(1);
