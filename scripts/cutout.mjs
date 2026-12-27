// Removes the white studio background from raw food photos and saves trimmed PNG cut-outs.
// Usage: node scripts/cutout.mjs raw/some.jpg out.png [maxSize]
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { makeStrips } from './ing-strips.mjs';
import { RESTORE } from './restore-data.mjs';

function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// shapes: white/translucent parts to paint back from the raw photo (see restore-data.mjs).
// refW: the width the shapes were drawn at (640 px).
export async function cutout(input, output, maxSize = 640, shapes = null, refW = 640) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const n = w * h;

  // 1. Find "background" pixels: near-white or light neutral gray (studio shadow).
  const isBgCandidate = (i) => {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const sat = mx - mn;
    if (mn > 232 && sat < 26) return 220; // clearly white
    if (mn > 196 && sat < 20) return 150; // soft studio shadow
    return 0;
  };

  // 2. Flood fill from all border pixels through background-like pixels.
  const bg = new Uint8Array(n); // 1 = background
  const stack = [];
  const push = (x, y) => {
    const i = y * w + x;
    if (bg[i]) return;
    if (isBgCandidate(i)) {
      bg[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (stack.length) {
    const i = stack.pop();
    const x = i % w;
    const y = (i / w) | 0;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }

  // 3. Soften the cut edge: pixels touching the background fade with their distance from white.
  const out = Buffer.from(data);
  for (let i = 0; i < n; i++) {
    if (bg[i]) {
      out[i * 4 + 3] = 0;
    }
  }
  // Edge feather: examine pixels next to background.
  const alpha = new Float32Array(n);
  for (let i = 0; i < n; i++) alpha[i] = bg[i] ? 0 : 255;
  for (let pass = 0; pass < 2; pass++) {
    const prev = Float32Array.from(alpha);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (bg[i]) continue;
        // If any neighbour is background, this pixel is on the edge.
        let edge = false;
        for (let dy = -1; dy <= 1 && !edge; dy++) for (let dx = -1; dx <= 1; dx++) if (bg[i + dy * w + dx]) { edge = true; break; }
        if (!edge) continue;
        const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
        const mn = Math.min(r, g, b);
        const sat = Math.max(r, g, b) - mn;
        // White-ish edge pixels become semi-transparent.
        let a = 255;
        if (sat < 40 && mn > 190) a = Math.max(0, Math.min(255, Math.round(((232 - mn) / 70) * 255)));
        alpha[i] = Math.min(prev[i], a);
      }
    }
  }
  for (let i = 0; i < n; i++) out[i * 4 + 3] = Math.min(out[i * 4 + 3], Math.round(alpha[i]));

  // 3b. Paint back the protected white/translucent parts from the raw photo.
  if (shapes && shapes.length) {
    const s = w / refW;
    const mask = new Float32Array(n);
    for (const sh of shapes) {
      let x0 = w, y0 = h, x1 = 0, y1 = 0;
      if (sh.poly) {
        for (const [px, py] of sh.poly) { x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py); }
      } else {
        const [cx, cy, rx, ry] = sh.ellipse;
        x0 = cx - rx; y0 = cy - ry; x1 = cx + rx; y1 = cy + ry;
      }
      const bx0 = Math.max(0, Math.floor(x0 * s) - 2), bx1 = Math.min(w - 1, Math.ceil(x1 * s) + 2);
      const by0 = Math.max(0, Math.floor(y0 * s) - 2), by1 = Math.min(h - 1, Math.ceil(y1 * s) + 2);
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const rx = x / s, ry = y / s;
          let hit;
          if (sh.poly) hit = inPoly(rx, ry, sh.poly);
          else {
            const [cx, cy, erx, ery] = sh.ellipse;
            const dx = (rx - cx) / erx, dy = (ry - cy) / ery;
            hit = dx * dx + dy * dy <= 1;
          }
          if (hit) mask[y * w + x] = 1;
        }
      }
    }
    // Soft edge: blur the mask (two box passes) so restored parts blend into the cut-out.
    const soft = Float32Array.from(mask);
    const rad = Math.max(1, Math.round(1.1 * s));
    const tmp = new Float32Array(n);
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < h; y++) {
        let acc = 0;
        for (let x = -rad; x <= rad; x++) acc += soft[y * w + Math.min(w - 1, Math.max(0, x))];
        for (let x = 0; x < w; x++) {
          tmp[y * w + x] = acc / (rad * 2 + 1);
          acc += soft[y * w + Math.min(w - 1, x + rad + 1)] - soft[y * w + Math.max(0, x - rad)];
        }
      }
      for (let x = 0; x < w; x++) {
        let acc = 0;
        for (let y = -rad; y <= rad; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
        for (let y = 0; y < h; y++) {
          soft[y * w + x] = acc / (rad * 2 + 1);
          acc += tmp[Math.min(h - 1, y + rad + 1) * w + x] - tmp[Math.max(0, y - rad) * w + x];
        }
      }
    }
    for (let i = 0; i < n; i++) {
      const a = soft[i];
      if (a <= 0.02) continue;
      if (mask[i] === 1 || out[i * 4 + 3] === 0) {
        out[i * 4] = data[i * 4];
        out[i * 4 + 1] = data[i * 4 + 1];
        out[i * 4 + 2] = data[i * 4 + 2];
      }
      out[i * 4 + 3] = Math.max(out[i * 4 + 3], Math.round(Math.min(1, a) * 255));
    }
    // Leftover studio background inside the group (white gaps) goes away;
    // leftover grey studio shadow becomes a soft dark shadow that suits any wall.
    for (let i = 0; i < n; i++) {
      if (soft[i] > 0.02) continue;
      const a = out[i * 4 + 3];
      if (a === 0) continue;
      const r = out[i * 4], g = out[i * 4 + 1], b = out[i * 4 + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx - mn >= 18) continue; // only neutral white / grey
      const lum = (r + g + b) / 3;
      if (lum > 224) {
        out[i * 4 + 3] = 0;
      } else if (lum > 150) {
        const k = Math.min(1, (224 - lum) / 74);
        out[i * 4] = 40;
        out[i * 4 + 1] = 26;
        out[i * 4 + 2] = 14;
        out[i * 4 + 3] = Math.min(a, Math.round(k * 150));
      }
    }
  }

  // 4. Trim to the visible bounding box.
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (out[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const pad = 6;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;

  const pipe = sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: cw, height: ch })
    .resize({ width: Math.min(maxSize, cw), height: Math.min(maxSize, ch), fit: 'inside', withoutEnlargement: false });
  if (output.endsWith('.webp')) await pipe.webp({ quality: 86, alphaQuality: 92, effort: 4 }).toFile(output);
  else await pipe.png({ compressionLevel: 6 }).toFile(output);
  return { cw, ch };
}

if (process.argv[1] && process.argv[1].endsWith('cutout.mjs')) {
  // Usage: node scripts/cutout.mjs [ing|food|all]  (FORCE=1 re-cuts everything)
  const only = process.argv[2] || 'all';
  const jobs = [
    ['ing', 'assets-src/ing', 'public/img/ing/full'],
    ['food', 'assets-src/food', 'public/img/food'],
  ];
  for (const [tag, rawDir, outDir] of jobs) {
    if (only !== 'all' && only !== tag) continue;
    if (!fs.existsSync(rawDir)) continue;
    fs.mkdirSync(outDir, { recursive: true });
    const files = fs.readdirSync(rawDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
    const ext = '.webp';
    for (const f of files) {
      const name = f.replace(/\.[^.]+$/, '');
      const outFile = path.join(outDir, name + ext);
      const rawFile = path.join(rawDir, f);
      if (process.env.FORCE !== '1' && fs.existsSync(outFile) && fs.statSync(outFile).mtimeMs >= fs.statSync(rawFile).mtimeMs) continue;
      const res = await cutout(rawFile, outFile, 640, tag === 'food' ? RESTORE[name] : null);
      console.log(outDir + '/' + name + ext, res.cw + 'x' + res.ch);
    }
    // Drop old PNG cut-outs that now have a WebP twin.
    for (const f of fs.readdirSync(outDir)) {
      if (f.endsWith('.png') && fs.existsSync(path.join(outDir, f.replace('.png', '.webp')))) fs.unlinkSync(path.join(outDir, f));
    }
  }
  // Burger builder: full ingredient photos stay in ing/full, the stack uses thin strips.
  if (only === 'all' || only === 'ing') await makeStrips();

  // Tell the site which real photos exist.
  const outFood = 'public/img/food';
  const keys = fs.existsSync(outFood)
    ? [...new Set(fs.readdirSync(outFood).filter((f) => /\.(png|webp)$/.test(f)).map((f) => f.replace(/\.(png|webp)$/, '')))]
        .sort()
    : [];
  fs.writeFileSync(
    'src/photo-keys.js',
    '// Auto-generated by scripts/cutout.mjs — real photo keys found in public/img/food.\nexport const PHOTO_KEYS = ' + JSON.stringify(keys, null, 2) + ';\n'
  );
  console.log('photo keys:', keys.length);
}
