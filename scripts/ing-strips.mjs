// Turns each full ingredient cut-out into a thin burger-layer strip.
// The strip keeps the design aspect (w : h) from src/data.js, so the stack
// lays out like a real burger. Patties and chicken keep their natural shape.
// The bun is cut into its two parts: the bottom base and the sesame lid.
// Usage: node scripts/ing-strips.mjs
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const FULL = 'public/img/ing/full';
const OUT = 'public/img/ing';

// name -> [design width, layer height] in stack units (must match src/data.js)
export const STRIPS = {
  'bun-bottom': [304, 123, false],
  sauce: [250, 16, true],
  lettuce: [316, 38, true],
  onion: [246, 24, true],
  cheddar: [274, 42, true],
  patty: [292, 141, false],
  chicken: [292, 132, false],
  mushroom: [256, 46, true],
  pickles: [232, 24, true],
  'bun-top': [312, 158, false],
};

// Where to cut the band from, as a fraction of the photo height (0 = top, 1 = bottom).
const CENTER = { cheddar: 0.52, lettuce: 0.5, onion: 0.5 };

// The bun photo of the lid shows the whole closed bun. Keep only its domed top.
// The bun photo of the base shows the cross-cut half. Keep only its lower heel.
// [top fraction, bottom fraction]
const CROP = { 'bun-bottom': [0.36, 1], 'bun-top': [0, 0.67] };

export async function makeStrips() {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, [w, h, strip]] of Object.entries(STRIPS)) {
    const src = path.join(FULL, `${name}.webp`);
    if (!fs.existsSync(src)) {
      console.warn('missing full photo', src);
      continue;
    }
    const meta = await sharp(src).metadata();
    let img = sharp(src);
    let kind = strip ? 'cut' : 'full';
    if (CROP[name]) {
      const [y0, y1] = CROP[name];
      const top = Math.round(meta.height * y0);
      const bottom = Math.round(meta.height * y1);
      const cut = await sharp(src)
        .extract({ left: 0, top, width: meta.width, height: bottom - top })
        .png()
        .toBuffer();
      img = sharp(await sharp(cut).trim({ threshold: 10 }).png().toBuffer());
      kind = name === 'bun-top' ? 'lid' : 'base';
    } else if (strip) {
      const bandH = Math.max(8, Math.min(meta.height, Math.round(meta.width * (h / w))));
      const cy = Math.round(meta.height * (CENTER[name] ?? 0.5));
      const top = Math.max(0, Math.min(meta.height - bandH, Math.round(cy - bandH / 2)));
      img = img.extract({ left: 0, top, width: meta.width, height: bandH });
    }
    await img.resize({ width: 512, withoutEnlargement: false }).webp({ quality: 88, alphaQuality: 92, effort: 4 }).toFile(path.join(OUT, `${name}.webp`));
    const outMeta = await sharp(path.join(OUT, `${name}.webp`)).metadata();
    console.log('strip', name, `${outMeta.width}x${outMeta.height}`, kind, 'design', `${w}x${h}`, 'ratio', (outMeta.width / outMeta.height).toFixed(2));
  }
}

if (process.argv[1] && process.argv[1].endsWith('ing-strips.mjs')) await makeStrips();
