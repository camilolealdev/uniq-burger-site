import sharp from 'sharp';
const T = process.env.TEMP;
const keys = ['combo-classic', 'combo-crunch', 'combo-double', 'combo-fire'];
const tiles = [];
for (const k of keys) {
  const m = await sharp(`public/img/food/${k}.webp`).metadata();
  const { data, info } = await sharp(`public/img/food/${k}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height, n = w * h;
  // find transparent pixel clusters not connected to border (holes)
  const seen = new Uint8Array(n);
  const holes = [];
  for (let i = 0; i < n; i++) {
    if (seen[i] || data[i * 4 + 3] > 24) continue;
    const st = [i]; seen[i] = 1; let cnt = 0, border = false, minx = w, maxx = 0, miny = h, maxy = 0;
    while (st.length) {
      const j = st.pop(); cnt++;
      const x = j % w, y = (j / w) | 0;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) border = true;
      if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx;
        if (!seen[q] && data[q * 4 + 3] <= 24) { seen[q] = 1; st.push(q); }
      }
    }
    if (!border && cnt > 15) holes.push({ cnt, box: [minx, miny, maxx, maxy] });
  }
  const opaque = data.filter((_, idx) => idx % 4 === 3 && data[idx] > 200).length / 4;
  console.log(k, `${w}x${h}`, 'opaque%', ((opaque / n) * 100).toFixed(1), 'holes', JSON.stringify(holes.slice(0, 8)));
  tiles.push(await sharp(`public/img/food/${k}.webp`).resize({ width: 640 }).png().toBuffer());
}
// composite on bright green to see the cut edges and holes
const W = 1320, H = 1400;
const comps = [];
const met = [];
for (let i = 0; i < tiles.length; i++) {
  const m = await sharp(tiles[i]).metadata();
  met.push(m);
}
let y = 10;
for (let i = 0; i < tiles.length; i += 2) {
  const m1 = met[i], m2 = met[i + 1];
  comps.push({ input: tiles[i], left: 10, top: y });
  comps.push({ input: tiles[i + 1], left: 670, top: y });
  y += Math.max(m1.height, m2.height) + 10;
}
await sharp({ create: { width: W, height: y + 10, channels: 4, background: { r: 0, g: 255, b: 0, alpha: 1 } } })
  .composite(comps).jpeg({ quality: 82 }).toFile(`${T}/hero-green.jpg`);
console.log('written');
