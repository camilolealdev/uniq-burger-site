// Grid overlay on any image, scaled so its widest side is 640. Usage: node scripts/_grid2.mjs <file> <out>
import sharp from 'sharp';
const [file, out] = process.argv.slice(2);
const T = process.env.TEMP;
const buf = await sharp(file).resize({ width: 640, fit: 'inside', background: { r: 0, g: 255, b: 0, alpha: 0 } }).png().toBuffer();
const { width: W, height: H } = await sharp(buf).metadata();
let lines = '';
for (let x = 0; x <= W; x += 20) {
  const m = x % 100 === 0;
  lines += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${m ? '#00f' : '#f0f'}" stroke-width="${m ? 1.2 : 0.5}" opacity="${m ? 0.85 : 0.55}"/>`;
  if (m) lines += `<text x="${x + 2}" y="12" font-size="11" fill="#00f" font-family="Arial">${x}</text>`;
}
for (let y = 0; y <= H; y += 20) {
  const m = y % 100 === 0;
  lines += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${m ? '#00f' : '#f0f'}" stroke-width="${m ? 1.2 : 0.5}" opacity="${m ? 0.85 : 0.55}"/>`;
  if (m) lines += `<text x="2" y="${y - 3}" font-size="11" fill="#00f" font-family="Arial">${y}</text>`;
}
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${lines}</svg>`);
const bg = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 255, b: 0, alpha: 1 } } }).png().toBuffer();
await sharp(bg).composite([{ input: buf }, { input: svg }]).jpeg({ quality: 86 }).toFile(`${T}/${out}.jpg`);
console.log(`${T}/${out}.jpg`, `${W}x${H}`);
