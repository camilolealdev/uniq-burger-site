// 3D food made from simple shapes. All food is built around its own base (y = 0).
import * as THREE from 'three';
import { canvasTex, contactShadow, seeded } from './stage.js';

const C = {
  bun: '#d68a45',
  bunLight: '#e7a45c',
  seed: '#f6e3b4',
  patty: '#5a3020',
  pattyDark: '#3f2014',
  cheese: '#f8b326',
  cheeseMelt: '#ffc94a',
  lettuce: '#79c043',
  lettuceLight: '#9ad45c',
  tomato: '#e03a26',
  tomatoIn: '#f2705a',
  onion: '#a84f9c',
  onionIn: '#f2dff0',
  bacon: '#a33a22',
  baconFat: '#efc7a0',
  pickle: '#6f8f2d',
  sauce: '#ea6a38',
  chicken: '#d3933a',
  chickenDark: '#b3742a',
  steel: '#d9dde0',
  steelDark: '#9aa1a8',
  red: '#d22f1e',
  cream: '#f6ecd6',
  crust: '#d99a52',
  pizzaCheese: '#f3c64b',
  pepperoni: '#c62a1d',
  sauceRed: '#bf3a1e',
};

const mats = {};
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!mats[key]) {
    mats[key] = new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? 0.72, metalness: opts.metal ?? 0, flatShading: !!opts.flat });
  }
  return mats[key];
}

let bunMap, pattyMap, baconMap, plateMap;

function bunTexture() {
  if (bunMap) return bunMap;
  bunMap = canvasTex(256, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e3a156');
    g.addColorStop(0.6, '#d68a45');
    g.addColorStop(1, '#c07836');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    const r = seeded(7);
    for (let i = 0; i < 700; i++) {
      x.fillStyle = r() > 0.5 ? 'rgba(255,220,160,0.16)' : 'rgba(120,60,20,0.14)';
      const s = 1 + r() * 3;
      x.beginPath();
      x.arc(r() * w, r() * h, s, 0, 7);
      x.fill();
    }
  });
  bunMap.wrapS = bunMap.wrapT = THREE.RepeatWrapping;
  return bunMap;
}

function pattyTexture() {
  if (pattyMap) return pattyMap;
  pattyMap = canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = '#5a3020';
    x.fillRect(0, 0, w, h);
    const r = seeded(21);
    for (let i = 0; i < 900; i++) {
      const s = 2 + r() * 7;
      x.fillStyle = r() > 0.55 ? 'rgba(30,12,6,0.45)' : 'rgba(150,86,44,0.35)';
      x.beginPath();
      x.ellipse(r() * w, r() * h, s, s * 0.6, r() * 3, 0, 7);
      x.fill();
    }
  });
  pattyMap.wrapS = pattyMap.wrapT = THREE.RepeatWrapping;
  pattyMap.repeat.set(2, 1);
  return pattyMap;
}

function baconTexture() {
  if (baconMap) return baconMap;
  baconMap = canvasTex(256, 64, (x, w, h) => {
    x.fillStyle = '#a33a22';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      x.fillStyle = '#f1c9a2';
      x.beginPath();
      x.moveTo(0, 8 + i * 12);
      for (let px = 0; px <= w; px += 16) x.lineTo(px, 8 + i * 12 + Math.sin(px * 0.06 + i) * 4);
      for (let px = w; px >= 0; px -= 16) x.lineTo(px, 14 + i * 12 + Math.sin(px * 0.06 + i) * 4);
      x.fill();
    }
  });
  baconMap.wrapS = THREE.RepeatWrapping;
  return baconMap;
}

function plateTexture() {
  if (plateMap) return plateMap;
  plateMap = canvasTex(256, 256, (x, w, h) => {
    const c = w / 2;
    x.fillStyle = '#fbf6ea';
    x.fillRect(0, 0, w, h);
    x.strokeStyle = '#2a1a0c';
    x.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const long = i % 3 === 0;
      x.beginPath();
      x.moveTo(c + Math.cos(a) * (long ? 84 : 92), c + Math.sin(a) * (long ? 84 : 92));
      x.lineTo(c + Math.cos(a) * 108, c + Math.sin(a) * 108);
      x.stroke();
    }
    x.font = '900 26px Arial Black, Arial, sans-serif';
    x.textAlign = 'center';
    x.fillStyle = '#cf3524';
    x.fillText('GRAMS', c, c + 62);
    x.fillStyle = '#2a1a0c';
    x.beginPath();
    x.arc(c, c, 62, Math.PI * 1.15, Math.PI * 1.85);
    x.lineWidth = 6;
    x.stroke();
  });
  return plateMap;
}

function labelTex(text, bg, fg, size = 72) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);
    x.fillStyle = fg;
    x.font = `900 ${size}px Arial Black, Arial, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(text, w / 2, h / 2);
  });
}

function stripeTex(colors, vertical = true) {
  return canvasTex(256, 64, (x, w, h) => {
    const n = colors.length;
    for (let i = 0; i < 16; i++) {
      x.fillStyle = colors[i % n];
      if (vertical) x.fillRect((i * w) / 16, 0, w / 16 + 1, h);
      else x.fillRect(0, (i * h) / 16, w, h / 16 + 1);
    }
  });
}

// ---------- single burger layers (base at y = 0) ----------

function bunBottom() {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.84, 0),
    new THREE.Vector2(0.99, 0.1),
    new THREE.Vector2(1.04, 0.3),
    new THREE.Vector2(1.0, 0.44),
    new THREE.Vector2(0, 0.46),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  const m = new THREE.MeshStandardMaterial({ color: '#f2c98a', map: bunTexture(), roughness: 0.65 });
  const mesh = new THREE.Mesh(geo, m);
  // Cut face: slightly lighter, a little toasted.
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.93, 36), mat('#f7e0b4', { rough: 0.9 }));
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.455;
  const g = new THREE.Group();
  g.add(mesh, face);
  return g;
}

function bunTop(seed = 4) {
  const m = new THREE.MeshStandardMaterial({ color: '#f0c07a', map: bunTexture(), roughness: 0.6 });
  const pts = [
    new THREE.Vector2(0.99, 0),
    new THREE.Vector2(1.04, 0.12),
    new THREE.Vector2(1.0, 0.36),
    new THREE.Vector2(0.84, 0.62),
    new THREE.Vector2(0.55, 0.8),
    new THREE.Vector2(0.25, 0.87),
    new THREE.Vector2(0, 0.88),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), m);
  const g = new THREE.Group();
  g.add(dome);
  // Sesame seeds
  const r = seeded(seed);
  const seedGeo = new THREE.SphereGeometry(1, 6, 4);
  const seedMat = mat(C.seed, { rough: 0.8 });
  for (let i = 0; i < 34; i++) {
    const theta = r() * Math.PI * 2;
    const a = 0.14 + r() * 0.95; // angle from the top
    const rad = Math.sin(a) * 0.93;
    const y = Math.cos(a) * 0.82 + 0.05;
    const s = new THREE.Mesh(seedGeo, seedMat);
    s.position.set(Math.cos(theta) * rad, y, Math.sin(theta) * rad);
    s.scale.set(0.035 + r() * 0.02, 0.018, 0.065 + r() * 0.025);
    s.rotation.y = -theta + (r() - 0.5) * 0.5;
    g.add(s);
  }
  return g;
}

function sauceLayer(color = C.sauce) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.97, 0.07, 30), mat(color, { rough: 0.45 }));
  m.position.y = 0.035;
  g.add(m);
  // a few drips at the edge
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), mat(color, { rough: 0.45 }));
    d.position.set(Math.cos(a) * 0.95, 0.035, Math.sin(a) * 0.95);
    d.scale.set(1.2, 0.6, 0.8);
    g.add(d);
  }
  g.userData.h = 0.08;
  return g;
}

function lettuceLayer() {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.93, 0.05, 28), mat(C.lettuce, { rough: 0.85 }));
  disc.position.y = 0.045;
  g.add(disc);
  const r = seeded(11);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + r() * 0.3;
    const radius = 0.9 + r() * 0.08;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat(i % 3 === 0 ? C.lettuceLight : C.lettuce, { rough: 0.88 }));
    leaf.position.set(Math.cos(a) * radius, 0.06 + (r() - 0.5) * 0.05, Math.sin(a) * radius);
    leaf.scale.set(1.05, 0.2 + r() * 0.06, 0.6 + r() * 0.2);
    leaf.rotation.y = -a;
    g.add(leaf);
  }
  g.userData.h = 0.16;
  return g;
}

function tomatoLayer() {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.95, 0.1, 30), mat(C.tomato, { rough: 0.35 }));
  disc.position.y = 0.05;
  g.add(disc);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.012, 30), mat(C.tomatoIn, { rough: 0.5 }));
  inner.position.y = 0.102;
  g.add(inner);
  const r = seeded(5);
  for (let i = 0; i < 10; i++) {
    const a = r() * Math.PI * 2;
    const rad = 0.25 + r() * 0.45;
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 4), mat('#f8d36a'));
    seed.position.set(Math.cos(a) * rad, 0.11, Math.sin(a) * rad);
    seed.scale.set(1.4, 0.4, 0.8);
    g.add(seed);
  }
  g.userData.h = 0.12;
  return g;
}

function onionLayer() {
  const g = new THREE.Group();
  const ring = (radius, tube, y, rot) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 32), mat(C.onion, { rough: 0.5 }));
    t.rotation.x = Math.PI / 2;
    t.rotation.z = rot;
    t.position.y = y;
    g.add(t);
    const t2 = new THREE.Mesh(new THREE.TorusGeometry(radius - tube * 1.1, tube * 0.35, 8, 32), mat(C.onionIn, { rough: 0.6 }));
    t2.rotation.x = Math.PI / 2;
    t2.position.y = y + tube * 0.55;
    g.add(t2);
  };
  ring(0.66, 0.07, 0.07, 0.2);
  ring(0.66, 0.07, 0.07, 1.1);
  ring(0.38, 0.07, 0.13, 0.6);
  g.userData.h = 0.16;
  return g;
}

function cheddarLayer(seed = 3) {
  const g = new THREE.Group();
  const slice = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 1.88), mat(C.cheese, { rough: 0.42 }));
  slice.position.y = 0.04;
  slice.rotation.y = 0.16;
  g.add(slice);
  const r = seeded(seed);
  const corners = [
    [-0.92, 0.9],
    [0.92, 0.9],
    [-0.92, -0.9],
    [0.9, -0.92],
  ];
  corners.forEach(([cx, cz], i) => {
    if (i === 3 && seed % 2) return;
    const drip = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat(C.cheeseMelt, { rough: 0.4 }));
    drip.position.set(cx + (r() - 0.5) * 0.05, -0.03, cz + (r() - 0.5) * 0.05);
    drip.scale.set(1, 1.25, 0.95);
    g.add(drip);
  });
  g.userData.h = 0.09;
  return g;
}

function pattyLayer(kind = 'beef') {
  const g = new THREE.Group();
  if (kind === 'chicken') {
    const geo = new THREE.CylinderGeometry(1.03, 1.05, 0.32, 36, 2, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const a = Math.atan2(z, x);
      const bump = 1 + 0.055 * Math.sin(a * 9) + 0.03 * Math.sin(a * 17 + y * 12);
      pos.setX(i, x * bump);
      pos.setZ(i, z * bump);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat(C.chicken, { rough: 0.78 }));
    m.position.y = 0.16;
    g.add(m);
    // crispy crumb specks
    const r = seeded(23);
    for (let i = 0; i < 16; i++) {
      const a = r() * Math.PI * 2;
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.07 + r() * 0.05, 6, 5), mat(r() > 0.4 ? C.chicken : C.chickenDark, { rough: 0.85 }));
      c.position.set(Math.cos(a) * (0.9 + r() * 0.14), 0.3 + r() * 0.04, Math.sin(a) * (0.9 + r() * 0.14));
      c.scale.y = 0.7;
      g.add(c);
    }
    g.userData.h = 0.34;
    return g;
  }
  const m = new THREE.MeshStandardMaterial({ color: '#8a5638', map: pattyTexture(), roughness: 0.85 });
  const geo = new THREE.CylinderGeometry(1.06, 1.08, 0.34, 36, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const bump = 1 + 0.02 * Math.sin(a * 7 + y * 9) + 0.015 * Math.sin(a * 13);
    pos.setX(i, x * bump);
    pos.setZ(i, z * bump);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.y = 0.17;
  g.add(mesh);
  g.userData.h = 0.35;
  return g;
}

function baconLayer() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: '#b95a3c', map: baconTexture(), roughness: 0.6 });
  const strips = [
    { x: -0.2, z: 0.35, rot: 0.5 },
    { x: 0.3, z: -0.32, rot: -0.55 },
  ];
  strips.forEach((s, i) => {
    for (let k = -1; k <= 1; k++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.27), m);
      const off = k * 0.55;
      p.position.set(s.x + Math.cos(s.rot) * off, 0.05 + Math.abs(k) * 0.03, s.z + Math.sin(s.rot) * off + Math.sin(k * 1.6 + i) * 0.05);
      p.rotation.y = s.rot + Math.sin(k * 1.6 + i) * 0.25;
      g.add(p);
    }
  });
  g.userData.h = 0.1;
  return g;
}

function pickleLayer() {
  const g = new THREE.Group();
  const spots = [
    [-0.5, 0.2],
    [0.1, -0.42],
    [0.55, 0.35],
  ];
  spots.forEach(([x, z]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.08, 14), mat(C.pickle, { rough: 0.45 }));
    p.position.set(x, 0.05, z);
    g.add(p);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.085, 12), mat('#9db54a', { rough: 0.5 }));
    p2.position.set(x, 0.052, z);
    g.add(p2);
  });
  g.userData.h = 0.1;
  return g;
}

function slawLayer() {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 24), mat('#f2ead2', { rough: 0.9 }));
  disc.position.y = 0.07;
  g.add(disc);
  const r = seeded(31);
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2;
    const rad = r() * 0.8;
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.28 + r() * 0.12, 0.025, 0.045), mat(r() > 0.6 ? '#e8a33a' : r() > 0.3 ? '#bfe07a' : '#f7f1de', { rough: 0.9 }));
    s.position.set(Math.cos(a) * rad, 0.14 + r() * 0.03, Math.sin(a) * rad);
    s.rotation.y = r() * 3;
    g.add(s);
  }
  g.userData.h = 0.17;
  return g;
}

function mushroomLayer() {
  const g = new THREE.Group();
  const r = seeded(13);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r() * 0.4;
    const rad = 0.3 + r() * 0.5;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat('#8a6444', { rough: 0.8 }));
    cap.position.set(Math.cos(a) * rad, 0.06, Math.sin(a) * rad);
    cap.scale.set(1.1, 0.45, 1);
    g.add(cap);
  }
  g.userData.h = 0.12;
  return g;
}

function jalapenoLayer() {
  const g = new THREE.Group();
  const r = seeded(19);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + r() * 0.3;
    const rad = 0.35 + r() * 0.5;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12), mat('#4f9b32', { rough: 0.4 }));
    p.position.set(Math.cos(a) * rad, 0.03, Math.sin(a) * rad);
    g.add(p);
  }
  g.userData.h = 0.06;
  return g;
}

// Parts of the house burger, bottom to top. Used by the stacking section.
export function houseBurgerParts() {
  return {
    'bun-bottom': bunBottom(),
    sauce: sauceLayer(),
    lettuce: lettuceLayer(),
    tomato: tomatoLayer(),
    onion: onionLayer(),
    cheddar: cheddarLayer(3),
    patty: pattyLayer('beef'),
    bacon: baconLayer(),
    cheddar2: cheddarLayer(8),
    pickles: pickleLayer(),
    'bun-top': bunTop(),
  };
}

export const LAYER_HEIGHTS = {
  'bun-bottom': 0.46,
  sauce: 0.08,
  lettuce: 0.16,
  tomato: 0.12,
  onion: 0.16,
  cheddar: 0.09,
  patty: 0.35,
  bacon: 0.1,
  cheddar2: 0.09,
  pickles: 0.1,
  'bun-top': 0.88,
};

// A full burger, for thumbnails and combos.
export function makeBurger(preset = 'classic') {
  const g = new THREE.Group();
  const stack = [
    ['bun-bottom'],
    ['sauce', preset === 'spicy' ? '#d8351c' : C.sauce],
    preset === 'chicken' ? ['slaw'] : ['lettuce'],
    ['tomato'],
    ['onion'],
    [preset === 'mush' ? 'swiss' : 'cheddar'],
    [preset === 'chicken' ? 'chicken' : 'patty'],
  ];
  if (preset === 'double') stack.push(['cheese2'], ['patty']);
  if (preset === 'bacon') stack.push(['bacon'], ['cheddar2']);
  if (preset === 'spicy') stack.push(['jalapeno'], ['cheddar2']);
  if (preset === 'mush') stack.push(['mushroom']);
  stack.push(['pickles'], ['bun-top']);

  let y = 0;
  for (const [name, arg] of stack) {
    let part;
    let h = LAYER_HEIGHTS[name] ?? 0.1;
    switch (name) {
      case 'bun-bottom': part = bunBottom(); break;
      case 'sauce': part = sauceLayer(arg || C.sauce); break;
      case 'lettuce': part = lettuceLayer(); break;
      case 'slaw': part = slawLayer(); h = 0.17; break;
      case 'tomato': part = tomatoLayer(); break;
      case 'onion': part = onionLayer(); break;
      case 'cheddar': part = cheddarLayer(3); break;
      case 'cheddar2': part = cheddarLayer(8); break;
      case 'swiss': {
        part = new THREE.Group();
        const s = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.08, 1.86), mat('#f4d98a', { rough: 0.45 }));
        s.position.y = 0.04;
        s.rotation.y = 0.2;
        part.add(s);
        break;
      }
      case 'cheese2': part = cheddarLayer(12); break;
      case 'patty': part = pattyLayer('beef'); break;
      case 'chicken': part = pattyLayer('chicken'); h = 0.34; break;
      case 'bacon': part = baconLayer(); break;
      case 'jalapeno': part = jalapenoLayer(); h = 0.06; break;
      case 'mushroom': part = mushroomLayer(); h = 0.12; break;
      case 'pickles': part = pickleLayer(); break;
      case 'bun-top': part = bunTop(preset.length + 3); break;
    }
    part.position.y = y;
    g.add(part);
    y += h;
  }
  g.userData.height = y;
  return g;
}

// ---------- fries, rings, cups, bucket ----------

const FRY_COLORS = ['#f3c14b', '#e8ae33', '#f7d06a', '#e9b53f'];

export function makeFries(opts = {}) {
  const { carton = C.red, band = '#f6ecd6', label = 'UNIQ', labelFg = '#d22f1e', loaded = false, curly = false } = opts;
  const g = new THREE.Group();
  const cartonMat = mat(carton, { rough: 0.55 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.4, 1.0, 4, 1), cartonMat);
  body.rotation.y = Math.PI / 4;
  body.position.y = 0.5;
  g.add(body);
  // Back wall of the carton, a little lighter, so it does not look hollow.
  const inside = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.5, 0.05, 4, 1), mat('#3a1a10', { rough: 0.9 }));
  inside.rotation.y = Math.PI / 4;
  inside.position.y = 0.99;
  g.add(inside);
  // Label
  if (label) {
    const lab = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.5),
      new THREE.MeshStandardMaterial({ map: labelTex(label, band, labelFg), roughness: 0.6, transparent: true })
    );
    lab.position.set(0, 0.52, 0.365);
    lab.rotation.x = -0.06;
    g.add(lab);
  }
  // Rim band
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.635, 0.62, 0.1, 4, 1), mat(band, { rough: 0.6 }));
  rim.rotation.y = Math.PI / 4;
  rim.position.y = 0.96;
  g.add(rim);

  const r = seeded(opts.seed || 9);
  if (curly) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + r();
      const rad = 0.1 + r() * 0.34;
      const c = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.062, 7, 14, Math.PI * (1.2 + r() * 0.8)), mat(FRY_COLORS[i % 4], { rough: 0.7 }));
      c.position.set(Math.cos(a) * rad, 0.85 + r() * 0.75, Math.sin(a) * rad);
      c.rotation.set(r() * 2, r() * 3, r() * 3);
      g.add(c);
    }
  } else {
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2;
      const rad = Math.sqrt(r()) * 0.42;
      const h = 0.95 + r() * 0.38;
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.085, h, 0.085), mat(FRY_COLORS[i % 4], { rough: 0.62 }));
      f.position.set(Math.cos(a) * rad, 0.72 + h / 2 - 0.28, Math.sin(a) * rad);
      f.rotation.set((r() - 0.5) * 0.42, r() * 3, (r() - 0.5) * 0.42);
      g.add(f);
    }
  }
  if (loaded) {
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI * 2;
      const rad = Math.sqrt(r()) * 0.36;
      const blob = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat(C.cheeseMelt, { rough: 0.3 }));
      blob.position.set(Math.cos(a) * rad, 1.18 + r() * 0.1, Math.sin(a) * rad);
      blob.scale.set(1, 0.45, 1);
      g.add(blob);
    }
    for (let i = 0; i < 8; i++) {
      const a = r() * Math.PI * 2;
      const rad = Math.sqrt(r()) * 0.34;
      const bit = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.04), mat('#4f9b32', { rough: 0.7 }));
      bit.position.set(Math.cos(a) * rad, 1.3, Math.sin(a) * rad);
      bit.rotation.y = r() * 3;
      g.add(bit);
    }
  }
  return g;
}

export function makeRings() {
  const g = new THREE.Group();
  const r = seeded(41);
  for (let i = 0; i < 8; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.46 - (i % 2) * 0.06, 0.15, 12, 28), mat(i % 2 ? '#d99a45' : '#e3a651', { rough: 0.75 }));
    t.rotation.x = Math.PI / 2 + (r() - 0.5) * 0.25;
    t.rotation.y = r() * 0.6;
    t.position.set((r() - 0.5) * 0.16, 0.16 + i * 0.2, (r() - 0.5) * 0.16);
    g.add(t);
  }
  return g;
}

export function makeCup(opts = {}) {
  const { body = C.red, band = '#f6ecd6', lid = '#f4efe4', lidType = 'flat', straw = C.red, text = 'UNIQ', drink = '#3a1c10' } = opts;
  const g = new THREE.Group();
  const cupMat = new THREE.MeshStandardMaterial({ color: body, roughness: 0.5 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.31, 1.1, 28), cupMat);
  c.position.y = 0.55;
  g.add(c);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.365, 0.32, 28), new THREE.MeshStandardMaterial({ map: labelTex(text, band, body === '#f6efdc' ? '#1f6b4a' : body, 64), roughness: 0.55 }));
  b.position.y = 0.66;
  g.add(b);
  // lid
  const l = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 28), mat(lid, { rough: 0.45 }));
  l.position.y = 1.14;
  g.add(l);
  if (lidType === 'dome') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#fbf3e2', { rough: 0.5 }));
    dome.position.y = 1.18;
    dome.scale.y = 0.62;
    g.add(dome);
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), mat('#d22f1e', { rough: 0.3 }));
    cherry.position.y = 1.46;
    g.add(cherry);
  } else {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.1, 28), mat(lid, { rough: 0.45 }));
    top.position.y = 1.22;
    g.add(top);
  }
  // straw
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 12), mat(straw, { rough: 0.4 }));
  s.position.set(0.14, 1.46, 0);
  s.rotation.z = -0.24;
  g.add(s);
  // dark opening shadow under the lid line
  const line = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.018, 6, 28), mat(drink, { rough: 0.6 }));
  line.rotation.x = Math.PI / 2;
  line.position.y = 1.1;
  g.add(line);
  return g;
}

export function makeBucket() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: stripeTex(['#d22f1e', '#f6ecd6'], true), roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.72, 1.25, 36, 1, true), m);
  body.position.y = 0.63;
  g.add(body);
  // inner wall (visible from the top)
  const innerMat = new THREE.MeshStandardMaterial({ color: '#f6ecd6', roughness: 0.7, side: THREE.BackSide });
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 1.22, 36, 1, true), innerMat);
  inner.position.y = 0.64;
  g.add(inner);
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 36), mat('#3a1a10', { rough: 0.9 }));
  floor.position.y = 0.06;
  g.add(floor);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.06, 10, 40), mat('#f6ecd6', { rough: 0.5 }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.25;
  g.add(rim);
  // label on the front
  const lab = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 28),
    new THREE.MeshStandardMaterial({ map: labelTex('CRUNCH', '#ffd23f', '#c9291b', 44), roughness: 0.6 })
  );
  lab.position.set(0, 0.64, 0.92);
  lab.rotation.x = -0.2;
  g.add(lab);
  // handle
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.045, 8, 30, Math.PI), mat('#3b3b3b', { rough: 0.4, metal: 0.6 }));
  handle.position.y = 1.26;
  handle.rotation.z = 0.0;
  handle.scale.y = 0.75;
  handle.rotation.y = 0.35;
  g.add(handle);
  // fried chicken pieces
  const r = seeded(17);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.4;
    const rad = i === 0 ? 0.05 : 0.36 + r() * 0.2;
    const piece = bumpy(0.3 + r() * 0.05, 0.22, 30 + i);
    piece.material = mat(i % 2 ? '#cf8a2e' : '#bd7926', { rough: 0.82 });
    piece.position.set(Math.cos(a) * rad, 1.38 + (i === 0 ? 0.16 : r() * 0.12), Math.sin(a) * rad);
    piece.rotation.set(r() * 3, r() * 3, r() * 3);
    g.add(piece);
  }
  // a few fries standing at the back
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (0.55 + r() * 0.9);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.85 + r() * 0.3, 0.09), mat(FRY_COLORS[i % 4], { rough: 0.62 }));
    f.position.set(Math.cos(a) * (0.15 + r() * 0.45), 1.45 + r() * 0.15, Math.sin(a) * (0.15 + r() * 0.4));
    f.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5);
    g.add(f);
  }
  return g;
}

export function bumpy(radius, amount, seed = 1) {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  const r = seeded(seed);
  // Random lumpy offsets, but keep matching positions together by hashing on rounded position.
  const cache = new Map();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const key = `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)}`;
    let k = cache.get(key);
    if (k === undefined) {
      k = 1 + (r() - 0.5) * 2 * amount;
      cache.set(key, k);
    }
    pos.setXYZ(i, x * k, y * k, z * k);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat('#cf8a2e', { rough: 0.8 }));
}

export function makeWingsBowl() {
  const g = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const rad = i === 0 ? 0.05 : 0.5;
    const w = bumpy(0.34, 0.25, 50 + i);
    w.material = mat(i % 2 ? '#c8321c' : '#b32a17', { rough: 0.5 });
    w.scale.set(1.35, 0.8, 0.85);
    w.position.set(Math.cos(a) * rad, 0.36 + (i % 3) * 0.12, Math.sin(a) * rad);
    w.rotation.set(0.4 * i, a + 0.5, 0.3);
    g.add(w);
    // bone tip
    const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.28, 8), mat('#f4ead2', { rough: 0.5 }));
    bone.position.set(Math.cos(a) * (rad + 0.45), 0.5 + (i % 3) * 0.12, Math.sin(a) * (rad + 0.45));
    bone.rotation.z = 1.1;
    bone.rotation.y = -a;
    g.add(bone);
  }
  return g;
}

export function makeNuggets() {
  const g = new THREE.Group();
  const r = seeded(77);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + r() * 0.3;
    const rad = i === 0 ? 0.02 : 0.42 + r() * 0.14;
    const n = bumpy(0.27, 0.16, 90 + i);
    n.material = mat(i % 2 ? '#e0a13e' : '#d3912f', { rough: 0.8 });
    n.scale.set(1.25, 0.62, 0.9);
    n.position.set(Math.cos(a) * rad, 0.25 + r() * 0.22, Math.sin(a) * rad);
    n.rotation.set(r(), r() * 3, r() * 1.5);
    g.add(n);
  }
  return g;
}

export function makeBrownie() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.42, 1.2), mat('#3f2417', { rough: 0.9 }));
  base.position.y = 0.21;
  g.add(base);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.1, 1.22), mat('#5a3220', { rough: 0.85 }));
  top.position.y = 0.46;
  g.add(top);
  const scoop = bumpy(0.34, 0.06, 5);
  scoop.material = mat('#f7ecd2', { rough: 0.6 });
  scoop.position.y = 0.8;
  g.add(scoop);
  const r = seeded(8);
  for (let i = 0; i < 6; i++) {
    const chip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat('#2a1409', { rough: 0.5 }));
    chip.position.set((r() - 0.5) * 1.0, 0.55, (r() - 0.5) * 1.0);
    chip.scale.y = 0.5;
    g.add(chip);
  }
  return g;
}

// ---------- pizza ----------

export function makePizza(opts = {}) {
  const group = new THREE.Group();
  const slices = [];
  const N = 8;
  const step = (Math.PI * 2) / N;
  const gap = 0.025;
  for (let i = 0; i < N; i++) {
    const a0 = -Math.PI / 8 + i * step + gap / 2;
    const len = step - gap;
    const s = new THREE.Group();

    const sauce = new THREE.Mesh(new THREE.CircleGeometry(1.44, 18, a0, len), mat(C.sauceRed, { rough: 0.7 }));
    sauce.rotation.x = -Math.PI / 2;
    sauce.position.y = 0.03;
    s.add(sauce);

    const cheese = new THREE.Mesh(
      new THREE.CircleGeometry(1.36, 18, a0 + 0.015, len - 0.03),
      mat(C.pizzaCheese, { rough: 0.55 })
    );
    cheese.rotation.x = -Math.PI / 2;
    cheese.position.y = 0.07;
    s.add(cheese);

    const crust = new THREE.Mesh(new THREE.RingGeometry(1.36, 1.7, 16, 1, a0, len), mat(C.crust, { rough: 0.8 }));
    crust.rotation.x = -Math.PI / 2;
    crust.position.y = 0.1;
    s.add(crust);
    const puff = new THREE.Mesh(new THREE.TorusGeometry(1.53, 0.12, 10, 14, len), mat('#e0a45e', { rough: 0.8 }));
    puff.rotation.x = -Math.PI / 2;
    puff.position.y = 0.08;
    // Rotate the arc back so it matches RingGeometry thetaStart after the X rotation.
    puff.rotation.z = -(a0 + len);
    s.add(puff);

    const top = new THREE.Group();
    top.userData.bisector = a0 + len / 2;
    top.userData.a0 = a0;
    top.userData.len = len;
    s.add(top);
    s.userData.top = top;
    s.userData.index = i;
    group.add(s);
    slices.push(s);
  }

  const strands = [];
  for (let k = 0; k < 3; k++) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 1, 8), mat('#f6cf62', { rough: 0.4 }));
    // Unit strand lies along +X with the thick end at -X.
    st.geometry.rotateZ(-Math.PI / 2);
    st.geometry.translate(0.5, 0, 0);
    st.visible = false;
    group.add(st);
    strands.push(st);
  }

  const api = {
    group,
    slices,
    strands,
    pull: 0,
    setToppings(kind) {
      slices.forEach((s, i) => {
        const top = s.userData.top;
        while (top.children.length) top.remove(top.children[0]);
        const bis = top.userData.bisector;
        const r = seeded(100 + i);
        const put = (mesh, rad, off) => {
          const a = bis + off;
          mesh.position.set(Math.cos(a) * rad, mesh.position.y, Math.sin(a) * rad);
          top.add(mesh);
        };
        const addPepperoni = (rad, off) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.055, 16), mat(C.pepperoni, { rough: 0.45 }));
          p.position.y = 0.12;
          const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8), mat('#8f1a12', { rough: 0.6 }));
          dot.position.y = 0.0;
          p.add(dot);
          put(p, rad, off);
        };
        if (kind === 'pepperoni' || kind === 'honey') {
          addPepperoni(0.62, 0.08);
          addPepperoni(1.05, -0.06);
          addPepperoni(1.02, 0.24);
        }
        if (kind === 'cheese') {
          for (let k = 0; k < 4; k++) {
            const b = bumpy(0.16 + r() * 0.06, 0.05, 200 + i * 10 + k);
            b.material = mat(k % 2 ? '#f8f0d6' : '#e9dcae', { rough: 0.55 });
            b.scale.y = 0.45;
            b.position.y = 0.12;
            put(b, 0.45 + r() * 0.65, (r() - 0.5) * 0.42);
          }
        }
        if (kind === 'marg') {
          for (let k = 0; k < 3; k++) {
            const b = bumpy(0.17, 0.06, 260 + i * 10 + k);
            b.material = mat('#fbf6e6', { rough: 0.5 });
            b.scale.y = 0.45;
            b.position.y = 0.12;
            put(b, 0.55 + r() * 0.55, (r() - 0.5) * 0.4);
            const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 6), mat('#3f8f2f', { rough: 0.7 }));
            leaf.scale.set(1.2, 0.12, 0.65);
            leaf.rotation.y = r() * 3;
            leaf.position.y = 0.14;
            put(leaf, 0.5 + r() * 0.6, (r() - 0.5) * 0.4);
          }
        }
        if (kind === 'honey') {
          for (let k = 0; k < 4; k++) {
            const j = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 12), mat('#4f9b32', { rough: 0.4 }));
            j.position.y = 0.12;
            put(j, 0.5 + r() * 0.6, (r() - 0.5) * 0.36);
          }
          const drizzle = new THREE.Mesh(new THREE.TorusGeometry(0.55 + r() * 0.3, 0.018, 6, 16, 0.5), mat('#e8891f', { rough: 0.2 }));
          drizzle.rotation.x = Math.PI / 2;
          drizzle.rotation.z = -bis + (r() - 0.5);
          drizzle.position.y = 0.15;
          top.add(drizzle);
        }
      });
    },
    setPull(t) {
      api.pull = t;
      // Slice 0 is pulled along its bisector (+X).
      const s0 = slices[0];
      const bis = s0.userData.top.userData.bisector; // 0
      const dist = t * 1.85;
      s0.position.set(Math.cos(bis) * dist, -t * 0.14, Math.sin(bis) * dist);
      // Cheese strands between the pizza and the pulled slice.
      const startX = 0.55;
      const endX = dist + 0.55;
      const lenX = endX - startX;
      const show = t > 0.03;
      strands.forEach((st, k) => {
        st.visible = show;
        if (!show) return;
        const zOff = [-0.34, 0.0, 0.34][k] * (0.5 + t * 0.5);
        const stretch = Math.max(lenX, 0.05);
        st.position.set(startX, 0.075 + (k - 1) * 0.02, zOff);
        st.scale.set(stretch, 1 - t * 0.45, 1 - t * 0.45);
        st.position.z = zOff * (0.4 + t * 0.7);
      });
    },
  };
  api.setToppings(opts.toppings || 'pepperoni');
  api.setPull(0);
  return api;
}

// ---------- the kitchen scale ----------

export function makeScale() {
  const group = new THREE.Group();

  // Rounded slab for the body.
  function roundedRect(w, h, r) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
  }
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(3.6, 2.6, 0.35), {
    depth: 0.85,
    bevelEnabled: true,
    bevelSize: 0.14,
    bevelThickness: 0.14,
    bevelSegments: 5,
    curveSegments: 10,
  });
  // Shape XY -> ground plane XZ, extrusion goes up.
  bodyGeo.rotateX(-Math.PI / 2);
  const bodyMat = mat('#cf2f1e', { rough: 0.38, metal: 0.15 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.02;
  group.add(body);

  // Feet
  [[-1.35, 0.9], [1.35, 0.9], [-1.35, -0.9], [1.35, -0.9]].forEach(([x, z]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 16), mat('#2a1a12', { rough: 0.8 }));
    foot.position.set(x, -0.04, z);
    group.add(foot);
  });

  // Dial on the front (+Z).
  const dial = new THREE.Group();
  dial.position.set(0, 0.52, 1.53);
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.72, 0.12, 40), mat('#f3ede0', { rough: 0.35 }));
  bezel.rotation.x = Math.PI / 2;
  bezel.position.z = 0.02;
  dial.add(bezel);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.55 }));
  face.position.z = 0.09;
  dial.add(face);
  const needle = new THREE.Group();
  needle.position.z = 0.11;
  const needleBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.03), mat('#cf2f1e', { rough: 0.4 }));
  needleBar.position.y = 0.25;
  needle.add(needleBar);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 20), mat('#2a1a12', { rough: 0.4, metal: 0.4 }));
  hub.rotation.x = Math.PI / 2;
  needle.add(hub);
  needle.rotation.z = 0.9;
  dial.add(needle);
  group.add(dial);

  // Pan on a short column.
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.6, 0.3, 24), mat('#b8bec4', { rough: 0.3, metal: 0.7 }));
  column.position.y = 0.9;
  group.add(column);
  const pan = new THREE.Group();
  pan.position.y = 1.12;
  const panPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.32, 0.14, 44), mat('#dfe3e6', { rough: 0.25, metal: 0.75 }));
  pan.add(panPlate);
  const panRim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, 10, 48), mat('#eef1f3', { rough: 0.22, metal: 0.8 }));
  panRim.rotation.x = Math.PI / 2;
  panRim.position.y = 0.06;
  pan.add(panRim);
  pan.add(contactShadow(2.8, 0.35, 0.09));
  group.add(pan);

  return { group, needle, pan, panTop: 1.2 };
}

// ---------- combos (used on the first screen and in thumbnails) ----------

export function makeCombo(kind = 'classic') {
  const g = new THREE.Group();
  if (kind === 'crunch') {
    const bucket = makeBucket();
    bucket.position.set(-0.25, 0, 0);
    g.add(bucket);
    const fries = makeFries({ carton: C.red, loaded: false, seed: 3 });
    fries.scale.setScalar(0.72);
    fries.position.set(1.3, 0, 0.35);
    g.add(fries);
    const cola = makeCup({ body: C.red });
    cola.scale.setScalar(0.82);
    cola.position.set(-1.55, 0, 0.5);
    g.add(cola);
  } else if (kind === 'double') {
    const burger = makeBurger('double');
    burger.position.set(-0.15, 0, 0);
    g.add(burger);
    const rings = makeRings();
    rings.scale.setScalar(0.85);
    rings.position.set(1.45, 0, 0.25);
    g.add(rings);
    const cola = makeCup({ body: '#1f6b4a', band: '#f6ecd6', text: 'UNIQ' });
    cola.scale.setScalar(0.82);
    cola.position.set(-1.55, 0, 0.5);
    g.add(cola);
  } else if (kind === 'fire') {
    const burger = makeBurger('spicy');
    burger.position.set(-0.15, 0, 0);
    g.add(burger);
    const fries = makeFries({ carton: '#1f4fa3', seed: 5 });
    fries.scale.setScalar(0.74);
    fries.position.set(1.4, 0, 0.3);
    g.add(fries);
    const cup = makeCup({ body: '#f3c94b', band: '#f6ecd6', lid: '#f6ecd6', lidType: 'dome', straw: '#1f4fa3' });
    cup.scale.setScalar(0.82);
    cup.position.set(-1.55, 0, 0.5);
    g.add(cup);
  } else {
    const burger = makeBurger('classic');
    burger.position.set(-0.15, 0, 0);
    g.add(burger);
    const fries = makeFries({ carton: C.red });
    fries.scale.setScalar(0.74);
    fries.position.set(1.4, 0, 0.3);
    g.add(fries);
    const cola = makeCup({ body: C.red });
    cola.scale.setScalar(0.82);
    cola.position.set(-1.55, 0, 0.5);
    g.add(cola);
  }
  g.add(contactShadow(6.2, 0.5, 0.005));
  return g;
}

export function makeOfferTwo() {
  const g = new THREE.Group();
  const a = makeBurger('classic');
  a.position.set(-0.95, 0, 0.2);
  a.rotation.y = 0.25;
  g.add(a);
  const b = makeBurger('classic');
  b.position.set(0.95, 0, -0.1);
  b.rotation.y = -0.3;
  g.add(b);
  g.add(contactShadow(5.4, 0.5, 0.005));
  return g;
}

// ---------- thumbnail builders ----------

export const THUMBS = {
  'b-classic': () => makeBurger('classic'),
  'b-double': () => makeBurger('double'),
  'b-spicy': () => makeBurger('spicy'),
  'b-mush': () => makeBurger('mush'),
  'b-bacon': () => makeBurger('bacon'),
  'b-chicken': () => makeBurger('chicken'),
  'fries-red': () => makeFries({ carton: '#d22f1e' }),
  'fries-cheese': () => makeFries({ carton: '#d22f1e', loaded: true, seed: 12, label: 'LOADED' }),
  'fries-curly': () => makeFries({ carton: '#1f4fa3', curly: true, seed: 5 }),
  'fries-white': () => makeFries({ carton: '#f3ede0', band: '#1f6b4a', label: 'TRUFFLE', labelFg: '#1f6b4a', seed: 6 }),
  'fries-green': () => makeFries({ carton: '#2c7a3f', seed: 8 }),
  rings: () => makeRings(),
  cola: () => makeCup({ body: '#d22f1e' }),
  lemonade: () => makeCup({ body: '#f3c94b', band: '#f6ecd6', lid: '#f6ecd6', lidType: 'dome', straw: '#1f6b4a', text: 'ZEST' }),
  shake: () => makeCup({ body: '#f6efdc', band: '#d98aa0', lid: '#f6efdc', lidType: 'dome', straw: '#d98aa0', text: 'SHAKE' }),
  brownie: () => makeBrownie(),
  'pizza-pepperoni': () => {
    const p = makePizza({ toppings: 'pepperoni' });
    return p.group;
  },
  'pizza-cheese': () => makePizza({ toppings: 'cheese' }).group,
  'pizza-honey': () => makePizza({ toppings: 'honey' }).group,
  'pizza-marg': () => makePizza({ toppings: 'marg' }).group,
  wings: () => makeWingsBowl(),
  nuggets: () => makeNuggets(),
  'combo-classic': () => makeCombo('classic'),
  'combo-crunch': () => makeCombo('crunch'),
  'combo-double': () => makeCombo('double'),
  'combo-fire': () => makeCombo('fire'),
  'offer-two': () => makeOfferTwo(),
};
