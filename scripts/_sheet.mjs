import sharp from 'sharp';
import fs from 'node:fs';
const T = process.env.TEMP;
const keys = fs.readdirSync('public/img/food').filter((f) => f.endsWith('.webp')).map((f) => f.replace('.webp', ''));
const cols = 4, cw = 330, ch = 240, pad = 10;
const rows = Math.ceil(keys.length / cols);
const comps = [];
const labels = [];
for (let i = 0; i < keys.length; i++) {
  const tile = await sharp(`public/img/food/${keys[i]}.webp`).resize({ width: cw - pad * 2, height: ch - pad * 2, fit: 'inside', background: { r: 0, g: 255, b: 0, alpha: 0 } }).png().toBuffer();
  const m = await sharp(tile).metadata();
  const cx = (i % cols) * cw, cy = Math.floor(i / cols) * ch;
  comps.push({ input: tile, left: cx + Math.round((cw - m.width) / 2), top: cy + Math.round((ch - m.height) / 2) });
  const svg = Buffer.from(`<svg width="${cw}" height="18"><rect width="100%" height="100%" fill="#000"/><text x="4" y="14" font-family="Arial" font-size="13" fill="#fff">${keys[i]}</text></svg>`);
  comps.push({ input: svg, left: cx, top: cy + ch - 18 });
}
const out = `${T}/food-green.jpg`;
await sharp({ create: { width: cols * cw, height: rows * ch, channels: 4, background: { r: 0, g: 255, b: 0, alpha: 1 } } }).composite(comps).jpeg({ quality: 80 }).toFile(out);
console.log(out);
