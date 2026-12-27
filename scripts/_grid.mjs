import sharp from 'sharp';
const T = process.env.TEMP;
const keys = process.argv.slice(2);
for (const key of keys) {
  const img = sharp(`assets-src/food/${key}.jpg`).resize({ width: 640 });
  const meta = await sharp(`assets-src/food/${key}.jpg`).metadata();
  const resized = await img.png().toBuffer();
  const rm = await sharp(resized).metadata();
  const W = rm.width, H = rm.height;
  let lines = '';
  for (let x = 0; x <= W; x += 20) {
    const major = x % 100 === 0;
    lines += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${major ? '#00f' : '#f0f'}" stroke-width="${major ? 1.2 : 0.5}" opacity="${major ? 0.85 : 0.5}"/>`;
    if (major) lines += `<text x="${x + 2}" y="12" font-size="11" fill="#00f" font-family="Arial">${x}</text>`;
  }
  for (let y = 0; y <= H; y += 20) {
    const major = y % 100 === 0;
    lines += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${major ? '#00f' : '#f0f'}" stroke-width="${major ? 1.2 : 0.5}" opacity="${major ? 0.85 : 0.5}"/>`;
    if (major) lines += `<text x="2" y="${y - 3}" font-size="11" fill="#00f" font-family="Arial">${y}</text>`;
  }
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${lines}</svg>`);
  await sharp(resized).composite([{ input: svg }]).jpeg({ quality: 85 }).toFile(`${T}/grid-${key}.jpg`);
  console.log(key, 'raw', `${meta.width}x${meta.height}`, 'scaled', `${W}x${H}`);
}
