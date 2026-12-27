// White / translucent parts that a plain background cut-out removes by mistake.
// Each entry lists the shapes to restore from the original studio photo.
// Coordinates are in a 640 px wide view of the raw photo (the script scales them).
//   poly: [[x, y], ...]   ellipse: [cx, cy, rx, ry]
export const RESTORE = {
  // The cola cup: white rim, ice and dark liquid at the top.
  cola: [{ ellipse: [322, 223, 124, 39] }],

  // Combo 1: translucent lid and straw of the cola cup.
  'combo-classic': [
    { ellipse: [510, 237, 79, 14] },
    { poly: [[519, 232], [541, 150], [553, 154], [533, 236]] },
  ],

  // Combo 2: chicken bucket with red and white stripes, pale straw and lid of the cola cup.
  'combo-crunch': [
    { poly: [[110, 330], [350, 325], [331, 485], [126, 485]] },
    { ellipse: [517, 319, 64, 17] },
    { poly: [[533, 303], [548, 211], [559, 215], [546, 305]] },
  ],

  // Combo 3: wire basket with the onion rings and the white foam top of the cola cup.
  'combo-double': [
    { ellipse: [508, 224, 77, 16] },
    { poly: [[318, 392], [478, 386], [441, 466], [353, 466]] },
  ],

  // Combo 4: lemonade glass with rim, ice and glass sides.
  'combo-fire': [
    { poly: [[419, 201], [430, 183], [548, 180], [557, 195], [547, 330], [531, 467], [441, 471], [427, 330]] },
  ],

  // Lemonade cup: clear lid, glass body and green straw.
  lemonade: [
    { poly: [[197, 212], [320, 186], [441, 212], [431, 330], [403, 552], [392, 558], [248, 558], [237, 540], [204, 330]] },
    { poly: [[337, 200], [377, 52], [392, 58], [353, 203]] },
  ],
};
