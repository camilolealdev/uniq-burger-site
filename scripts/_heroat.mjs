import { chromium } from 'playwright-core';
import sharp from 'sharp';
const T = process.env.TEMP;
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--disable-gpu-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await p.waitForTimeout(4500);
for (let i = 0; i < 4; i++) {
  await p.waitForFunction(() => { const i = document.getElementById("heroPhoto"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 });
  await p.waitForTimeout(900);
  const info = await p.evaluate(() => {
    const ph = document.getElementById('heroPhoto');
    const r = ph.getBoundingClientRect();
    return { src: ph.getAttribute('src'), nat: `${ph.naturalWidth}x${ph.naturalHeight}`, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], name: document.getElementById('heroName').textContent, stage: getComputedStyle(ph.parentElement).opacity };
  });
  console.log(i, JSON.stringify(info));
  const buf = await p.screenshot({ type: 'png' });
  await sharp(buf).resize({ width: 1000 }).jpeg({ quality: 78 }).toFile(`${T}/hero-${i}.jpg`);
  await p.click('#heroNext');
}
console.log('ERRS', errs);
await b.close();
