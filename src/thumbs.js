// Food pictures shared by cards, the menu, the hero, posters and the order.
// Real photos from public/img/food/<key>.png win. If a photo does not exist yet,
// the page falls back to a picture rendered from the 3D model.
import { THUMBS } from './food.js';
import { makeThumb } from './stage.js';
import { PHOTO_KEYS } from './photo-keys.js';

export const thumbs = {};
const photoKeys = new Set(PHOTO_KEYS);

export function isPhoto(key) {
  return typeof thumbs[key] === 'string' && thumbs[key].startsWith('/img/');
}

export function buildThumbs() {
  for (const key of Object.keys(THUMBS)) {
    if (photoKeys.has(key)) {
      thumbs[key] = `/img/food/${key}.webp`;
      continue;
    }
    try {
      const isPizza = key.startsWith('pizza');
      thumbs[key] = makeThumb(THUMBS[key], { size: 320, lift: isPizza ? 0.85 : 0.34, angle: isPizza ? 0.1 : 0.42 });
    } catch (e) {
      console.warn('thumb failed', key, e);
    }
  }
}
