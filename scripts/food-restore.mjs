// Re-cuts food photos whose white or translucent parts were lost in the cut-out
// (white box stripes, cup lids, foam, straws, glass, wire basket).
// It runs the normal cut-out, then paints the listed shapes back from the raw
// studio photo with a soft edge, trims, and writes the WebP used by the site.
// Usage: node scripts/food-restore.mjs [key ...]   (FORCE=1 re-cuts everything)
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { cutout } from './cutout.mjs';
import { RESTORE } from './restore-data.mjs';

const RAW = 'assets-src/food';
const OUT = 'public/img/food';
const REF_W = 640;

function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export async function restoreFood(key, { debug = false } = {}) {
  const shapes = RESTORE[key];
  if (!shapes) throw new Error('no restores for ' + key);
  const rawFile = path.join(RAW, key + '.jpg');
  const outFile = path.join(OUT, key + '.webp');
  const res = await cutout(rawFile, outFile, 640, shapes, REF_W);
  console.log('restored', OUT + '/' + key + '.webp', res.cw + 'x' + res.ch);
  if (debug) {
    const T = process.env.TEMP;
    const tile = await sharp(outFile).resize({ width: 640, fit: 'inside', background: { r: 0, g: 255, b: 0, alpha: 0 } }).png().toBuffer();
    const m = await sharp(tile).metadata();
    await sharp({ create: { width: m.width + 20, height: m.height + 20, channels: 4, background: { r: 0, g: 255, b: 0, alpha: 1 } } })
      .composite([{ input: tile, left: 10, top: 10 }])
      .jpeg({ quality: 86 })
      .toFile(`${T}/restored-${key}.jpg`);
    console.log('debug', `${T}/restored-${key}.jpg`);
  }
  return res;
}

if (process.argv[1] && process.argv[1].endsWith('food-restore.mjs')) {
  const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(RESTORE);
  fs.mkdirSync(OUT, { recursive: true });
  for (const key of keys) {
    if (!fs.existsSync(path.join(RAW, key + '.jpg'))) {
      console.warn('missing raw', key);
      continue;
    }
    await restoreFood(key, { debug: process.env.DEBUG === '1' });
  }
}
