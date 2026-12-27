// Builds the "two burgers" poster photo from two copies of the classic burger cut-out.
import sharp from 'sharp';
const src = 'public/img/food/b-classic.webp';
const a = await sharp(src).rotate(-6, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).resize({ height: 500 }).toBuffer();
const b = await sharp(src).rotate(5, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).resize({ height: 500 }).toBuffer();
const ma = await sharp(a).metadata();
const mb = await sharp(b).metadata();
const gap = 18;
const W = ma.width + mb.width + gap;
const H = Math.max(ma.height, mb.height);
await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([
    { input: a, left: 0, top: H - ma.height },
    { input: b, left: ma.width + gap, top: H - mb.height },
  ])
  .webp({ quality: 86, alphaQuality: 92, effort: 4 })
  .toFile('public/img/food/offer-two.webp');
console.log('offer-two ok', W + 'x' + H);
