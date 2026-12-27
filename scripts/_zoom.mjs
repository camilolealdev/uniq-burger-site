import sharp from 'sharp';
const T = process.env.TEMP;
for (const [key, bgc] of [['combo-fire', [31, 79, 158]], ['combo-double', [31, 107, 74]], ['combo-classic', [190, 48, 36]], ['combo-crunch', [227, 168, 27]]]) {
  const img = await sharp(`public/img/food/${key}.webp`).png().toBuffer();
  const m = await sharp(img).metadata();
  const band = Math.min(m.height, 240);
  const out = await sharp({ create: { width: m.width, height: m.height, channels: 4, background: { r: bgc[0], g: bgc[1], b: bgc[2], alpha: 1 } } })
    .composite([{ input: img, left: 0, top: 0 }]).png().toBuffer();
  await sharp(out).extract({ left: 0, top: m.height - band, width: m.width, height: band }).resize({ width: 1280 }).jpeg({ quality: 86 }).toFile(`${T}/zoom-${key}.jpg`);
  console.log('zoom', key, `${m.width}x${m.height}`);
}
