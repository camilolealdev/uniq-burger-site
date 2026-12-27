// The 3D sections: hero combos, burger stack, kitchen scale, pizza.
import * as THREE from 'three';
import { COMBOS, SCALE_FOODS, SCALE_COMBOS } from './data.js';
import { money } from './order.js';
import { createStage, contactShadow } from './stage.js';
import { thumbs, isPhoto } from './thumbs.js';
import { PIZZA_KEYS } from './pizza-keys.js';
import { makeCombo, THUMBS, makeScale, makePizza } from './food.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAN = Math.tan((30 * Math.PI) / 360) * 2; // vertical extent per unit of distance at fov 30

export function initHero({ order, flyFood }) {
  const sec = document.getElementById('top');
  const canvas = document.getElementById('heroCanvas');
  const stageEl = document.getElementById('heroStage');
  const photo = document.getElementById('heroPhoto');
  const bigEl = document.getElementById('heroBig');
  const nameEl = document.getElementById('heroName');
  const idxEl = document.getElementById('heroIdx');
  const lineEl = document.getElementById('heroLine');
  const weightEl = document.getElementById('heroWeight');
  const priceEl = document.getElementById('heroPrice');
  const addBtn = document.getElementById('heroAdd');
  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');
  const dotsEl = document.getElementById('heroDots');

  document.getElementById('heroCount').textContent = String(COMBOS.length).padStart(2, '0');

  // Real photos of the combos win. If a photo is missing, the 3D combo scene is used.
  const usePhotos = COMBOS.every((c) => isPhoto('combo-' + c.id));
  stageEl.hidden = !usePhotos;
  if (usePhotos) canvas.style.display = 'none';

  let stage = null;
  let root = null;
  let groups = null;
  if (!usePhotos) {
    stage = createStage(canvas, { fov: 30, pos: [0, 1.8, 9.4], look: [0, 1.2, 0] });
    root = new THREE.Group();
    stage.scene.add(root);
    groups = COMBOS.map((c, i) => {
      const g = makeCombo(c.id);
      g.visible = i === 0;
      g.position.x = i === 0 ? 0 : 3.2;
      root.add(g);
      return g;
    });
  } else {
    photo.src = thumbs['combo-' + COMBOS[0].id];
  }

  let index = 0;
  let spin = 0;
  let spinVel = 0;
  let tilt = 0;
  let drag = null;

  COMBOS.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', c.name);
    b.addEventListener('click', () => {
      if (i === index) return;
      go(i, i > index ? 1 : -1);
    });
    dotsEl.appendChild(b);
  });

  function apply(pop, dir) {
    const c = COMBOS[index];
    sec.style.setProperty('--wall', c.wall);
    sec.style.setProperty('--ink', c.ink);
    sec.style.setProperty('--accent', c.accent);
    idxEl.textContent = String(index + 1).padStart(2, '0');
    nameEl.textContent = c.name;
    lineEl.textContent = c.line;
    weightEl.textContent = c.weight;
    priceEl.textContent = money(c.price);
    [...dotsEl.children].forEach((d, i) => {
      d.classList.toggle('active', i === index);
      d.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });
    bigEl.classList.add('out');
    clearTimeout(apply._t);
    apply._t = setTimeout(() => {
      bigEl.textContent = c.big;
      bigEl.classList.remove('out');
    }, 160);

    if (usePhotos && pop) {
      photo.classList.remove('swap');
      photo.style.setProperty('--ry', '0deg');
      photo.style.setProperty('--from', `${(dir || 1) * 7}%`);
      photo.src = thumbs['combo-' + c.id];
      void photo.offsetWidth;
      photo.classList.add('swap');
    }
  }

  function go(i, dir) {
    if (i === index || i < 0 || i >= COMBOS.length) return;
    if (!usePhotos) groups[index].visible = false;
    index = i;
    spin = 0;
    tilt = 0;
    spinVel = 0;
    if (!usePhotos) {
      const g = groups[index];
      g.visible = true;
      g.position.x = dir * 3.4;
      g.rotation.y = dir * 0.6;
      spin = dir * 0.5;
    }
    apply(true, dir);
  }

  const next = () => go((index + 1) % COMBOS.length, 1);
  const prev = () => go((index - 1 + COMBOS.length) % COMBOS.length, -1);
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  addBtn.addEventListener('click', () => {
    const c = COMBOS[index];
    order.add({ id: c.addId, name: c.addName, price: c.price, weight: c.weight });
    if (thumbs['combo-' + c.id]) flyFood(thumbs['combo-' + c.id], addBtn.getBoundingClientRect());
  });

  // Swipe / drag on the hero. A short drag turns the combo; a long one changes it.
  sec.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a')) return;
    drag = { id: e.pointerId, x: e.clientX, startX: e.clientX, moved: 0, lastX: e.clientX, lastT: performance.now(), v: 0 };
    spinVel = 0;
    if (usePhotos) {
      photo.style.transition = 'none';
      photo.classList.remove('swap');
    }
  });

  sec.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.lastX;
    const now = performance.now();
    drag.moved = e.clientX - drag.startX;
    if (usePhotos) {
      tilt = clamp(tilt + dx * 0.32, -36, 36);
      photo.style.setProperty('--ry', `${tilt}deg`);
    } else {
      spin += dx * 0.007;
    }
    drag.v = (dx / Math.max(now - drag.lastT, 8)) * 1000;
    drag.lastX = e.clientX;
    drag.lastT = now;
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const moved = drag.moved;
    const v = drag.v;
    drag = null;
    if (usePhotos) {
      photo.style.transition = '';
      photo.style.setProperty('--ry', '0deg');
      tilt = 0;
    }
    if (moved < -55 || (moved < 24 && v < -650)) next();
    else if (moved > 55 || (moved > -24 && v > 650)) prev();
    else if (!usePhotos) spinVel = clamp(v * 0.006, -6, 6);
  }
  sec.addEventListener('pointerup', endDrag);
  sec.addEventListener('pointercancel', () => {
    drag = null;
    if (usePhotos) {
      photo.style.transition = '';
      photo.style.setProperty('--ry', '0deg');
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const r = sec.getBoundingClientRect();
    if (Math.abs(r.top) > window.innerHeight * 0.5) return;
    if (e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') next();
    else prev();
  });

  apply(false, 1);

  if (!usePhotos) {
    stage.setUpdate((clock) => {
      const aspect = stage.camera.aspect;
      const dist = Math.max(9.6, 6.4 / (TAN * aspect));
      // On wide screens keep the combo to the right, clear of the headline.
      const shift = aspect > 1.25 ? 1.12 : aspect > 1.05 ? 0.4 : 0;
      stage.camera.position.set(0, 1.8, dist);
      stage.camera.lookAt(shift * 0.35, 1.2, 0);
      root.position.x = shift;

      if (!drag) {
        spin += spinVel * clock.dt;
        spinVel *= Math.exp(-clock.dt * 1.8);
      }
      const g = groups[index];
      g.position.x += (0 - g.position.x) * Math.min(1, clock.dt * 8.5);
      g.position.y = Math.sin(clock.t * 1.5) * 0.035;
      g.rotation.y = spin + Math.sin(clock.t * 0.55) * 0.07;
    });
  }
}

export function initScale({ order, flyFood, toast }) {
  const sec = document.getElementById('scale');
  const canvas = document.getElementById('scaleCanvas');
  const foodsEl = document.getElementById('scaleFoods');
  const weightEl = document.getElementById('scaleWeight');
  const priceEl = document.getElementById('scalePrice');
  const matchEl = document.getElementById('scaleMatch');
  const addBtn = document.getElementById('scaleAdd');
  const clearBtn = document.getElementById('scaleClear');

  const stage = createStage(canvas, { fov: 30, pos: [0, 3.5, 9], look: [0, 1.25, 0] });
  const model = makeScale();
  stage.scene.add(model.group);

  const needle = { rot: -0.85, vel: 0 };
  model.needle.rotation.z = needle.rot;

  const SLOTS = [
    [0, 0],
    [-0.6, 0.22],
    [0.6, 0.18],
    [0.04, -0.56],
    [-0.62, -0.32],
    [0.64, -0.36],
    [0, 0.6],
    [-0.3, 0.06],
    [0.34, -0.08],
    [0, 0.3],
  ];
  const MODEL_SCALE = { 'b-classic': 0.5, 'b-double': 0.5, fries: 0.48, cola: 0.46, rings: 0.52 };
  const MAX_ITEMS = 10;

  const entries = []; // { food, mesh, slot, targetY, vy, settled, fromX, fromZ }

  foodsEl.innerHTML = SCALE_FOODS.map(
    (f) => `<button class="scale-food" type="button" data-id="${f.id}">
      <img src="${thumbs[f.thumb] || ''}" alt="" draggable="false">
      <b>${f.name}</b><span>${money(f.price)}</span>
    </button>`
  ).join('');
  const chips = [...foodsEl.querySelectorAll('.scale-food')];

  function counts() {
    const c = {};
    for (const e of entries) c[e.food.id] = (c[e.food.id] || 0) + 1;
    return c;
  }

  function evaluate() {
    const c = counts();
    let sumWeight = 0;
    let sumPrice = 0;
    for (const e of entries) {
      sumWeight += e.food.g;
      sumPrice += e.food.price;
    }
    let price = sumPrice;
    let match = null;
    let hintCombo = null;
    for (const combo of SCALE_COMBOS) {
      let exact = true;
      let missing = [];
      let extra = false;
      for (const f of SCALE_FOODS) {
        const have = c[f.id] || 0;
        const need = combo.needs[f.id] || 0;
        if (have !== need) {
          exact = false;
          if (have < need) missing.push(f.id);
          if (have > need) extra = true;
        }
      }
      if (exact) {
        match = combo;
        break;
      }
      if (!extra && missing.length === 1 && entries.length > 0) hintCombo = hintCombo || { combo, missing: missing[0] };
    }
    let html = '';
    if (match) {
      price = match.price;
      const save = sumPrice - price;
      html = `<b>${match.name}</b> — combo price used. You save <span class="save">${money(save)}</span>.`;
    } else if (hintCombo) {
      const miss = SCALE_FOODS.find((f) => f.id === hintCombo.missing);
      html = `Add ${miss.name} to complete the <b>${hintCombo.combo.name}</b> and save.`;
    } else if (entries.length === 0) {
      html = 'The pan is empty. Tap a food to drop it in.';
    } else {
      html = 'Keep adding. When the pile is a combo, the price drops.';
    }
    matchEl.innerHTML = html;
    weightEl.textContent = `${sumWeight} g`;
    priceEl.textContent = money(price);
    addBtn.disabled = entries.length === 0;
    chips.forEach((chip) => chip.classList.toggle('used', (c[chip.dataset.id] || 0) > 0));
    return { match, price, sumWeight, c };
  }

  function dropFood(food, chip) {
    if (entries.length >= MAX_ITEMS) {
      toast('The pan is full. Add it to the order or clear the pan.');
      return;
    }
    let mesh;
    if (isPhoto(food.thumb)) {
      const h = food.thumb === 'cola' ? 1.15 : 1.0;
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, alphaTest: 0.04 }));
      spr.center.set(0.5, 0.04);
      spr.scale.set(h, h, 1);
      spr.userData.sprite = true;
      new THREE.TextureLoader().load(thumbs[food.thumb], (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        spr.material.map = tex;
        spr.material.needsUpdate = true;
        if (tex.image && tex.image.height) spr.scale.set(h * (tex.image.width / tex.image.height), h, 1);
      });
      mesh = spr;
    } else {
      const builder = THUMBS[food.thumb];
      if (!builder) return;
      mesh = builder();
      const s = MODEL_SCALE[food.thumb] || 0.5;
      mesh.scale.setScalar(s);
    }
    const slot = SLOTS[entries.length % SLOTS.length];
    const targetY = model.panTop + 0.03 + (entries.length % 3) * 0.05;
    const ang = entries.length * 0.9;
    mesh.position.set(slot[0] + Math.sin(ang) * 0.15, 5.2, slot[1] + Math.cos(ang) * 0.15);
    mesh.rotation.y = (Math.random() - 0.5) * 1.2;
    model.group.add(mesh);
    entries.push({
      food,
      mesh,
      targetX: slot[0],
      targetZ: slot[1],
      targetY,
      vy: 0,
      settled: false,
      spin0: (Math.random() - 0.5) * 1.2,
      spinV: (Math.random() - 0.5) * 3,
    });
    const res = evaluate();
    // Kick the needle based on the new weight.
    needle.vel += clamp(entries.length * 0.35, 0.4, 2.2) * (Math.random() > 0.5 ? 1 : -1) * 0.6;
    if (chip) {
      const img = chip.querySelector('img');
      if (img) flyFood(img.src, img.getBoundingClientRect());
    }
    return res;
  }

  foodsEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.scale-food');
    if (!chip) return;
    const food = SCALE_FOODS.find((f) => f.id === chip.dataset.id);
    if (food) dropFood(food, chip);
  });

  clearBtn.addEventListener('click', () => {
    for (const e of entries) model.group.remove(e.mesh);
    entries.length = 0;
    needle.vel += 1.4;
    evaluate();
  });

  addBtn.addEventListener('click', () => {
    if (!entries.length) return;
    const res = evaluate();
    if (res.match) {
      order.add({ id: res.match.id, name: res.match.addName, price: res.match.price, weight: res.match.weight });
      toast(`${res.match.name} added at the combo price.`);
    } else {
      for (const f of SCALE_FOODS) {
        const n = res.c[f.id] || 0;
        if (n > 0) order.add({ id: f.id, name: f.name, price: f.price, weight: f.g, qty: n });
      }
      toast('Everything on the pan is in the order.');
    }
    flyFood(thumbs['combo-classic'], addBtn.getBoundingClientRect());
  });

  evaluate();

  stage.setUpdate((clock, camera) => {
    const aspect = camera.aspect;
    const dist = Math.max(12.4, 5.6 / (TAN * aspect));
    camera.position.set(0, 4.6, dist * 0.84);
    camera.lookAt(0, 1.4, 0);

    const dt = Math.min(clock.dt, 0.033);

    // Food drops and bounces on the pan.
    for (const e of entries) {
      const m = e.mesh;
      if (!e.settled) {
        e.vy -= 22 * dt;
        m.position.y += e.vy * dt;
        m.position.x += (e.targetX - m.position.x) * Math.min(1, dt * 6);
        m.position.z += (e.targetZ - m.position.z) * Math.min(1, dt * 6);
        e.spin0 += e.spinV * dt;
        if (m.userData.sprite) m.material.rotation = e.spin0;
        else m.rotation.y = e.spin0;
        if (m.position.y <= e.targetY) {
          m.position.y = e.targetY;
          if (Math.abs(e.vy) < 1.4) {
            e.settled = true;
            e.vy = 0;
            needle.vel += 0.25;
          } else {
            e.vy = -e.vy * 0.3;
            e.spinV *= 0.5;
          }
        }
      }
    }

    // Needle swings to the weight, with a wobble.
    const weight = entries.reduce((s, e) => s + e.food.g, 0);
    const target = -0.85 + clamp(weight / 1300, 0, 1) * 1.72;
    needle.vel += ((target - needle.rot) * 80 - needle.vel * 5.2) * dt;
    needle.rot += needle.vel * dt;
    model.needle.rotation.z = needle.rot;
  });
}

export function initPizza({ order, flyFood, toast }) {
  const sec = document.getElementById('pizza');
  const canvas = document.getElementById('pizzaCanvas');
  const elPhoto = document.getElementById('pizzaPhoto');
  const elPlate = document.getElementById('pizzaPlate');
  const restImg = document.getElementById('pizzaRest');
  const sliceImg = document.getElementById('pizzaSlice');
  const elCheese = document.getElementById('pizzaCheese');
  const chA = document.getElementById('chFaceA');
  const chB = document.getElementById('chFaceB');
  const toppingsEl = document.getElementById('pizzaToppings');
  const cmEl = document.getElementById('cheeseCm');
  const barEl = document.getElementById('cheeseBar');
  const addBtn = document.getElementById('pizzaAdd');
  const dragHint = document.getElementById('pizzaDrag');

  const PIZZAS = {
    pepperoni: { label: 'Pepperoni', name: 'Pepperoni Pizza', price: 44.9, g: 780, thumb: 'pizza-pepperoni' },
    cheese: { label: 'Four Cheese', name: 'Four Cheese Pizza', price: 46.9, g: 820, thumb: 'pizza-cheese' },
    honey: { label: 'Hot Honey', name: 'Hot Honey Pizza', price: 48.9, g: 800, thumb: 'pizza-honey' },
    marg: { label: 'Margherita', name: 'Margherita Pizza', price: 39.9, g: 700, thumb: 'pizza-marg' },
  };
  const PIZZA_IDS = Object.keys(PIZZAS);

  // Real photos win. If the cut art is missing, the 3D pizza is used.
  const usePhotos = PIZZA_IDS.every((id) => PIZZA_KEYS.includes(id));
  elPhoto.hidden = !usePhotos;
  if (usePhotos) canvas.style.display = 'none';

  let current = 'pepperoni';
  let spin = 0.35;
  let spinVel = 0.25;
  let dragging = null;
  let pull = 0;

  toppingsEl.innerHTML = Object.entries(PIZZAS)
    .map(([id, p], i) => `<button class="top-btn${i === 0 ? ' active' : ''}" type="button" data-id="${id}">${p.label}</button>`)
    .join('');
  const buttons = [...toppingsEl.querySelectorAll('.top-btn')];

  // ---- photo mode ----
  const HALF = (22 * Math.PI) / 180; // half opening of the slice, in radians

  function showArt(id) {
    restImg.src = `/img/pizza/pizza-${id}-rest.webp`;
    sliceImg.src = `/img/pizza/pizza-${id}-slice.webp`;
  }

  function renderPhoto() {
    const w = elPlate.clientWidth || 1;
    const shift = pull * w * 0.3;
    const deg = (spin * 180) / Math.PI;
    restImg.style.transform = `rotate(${deg}deg)`;
    sliceImg.style.transform = `rotate(${deg}deg) translateX(${shift}px) scale(${1 + pull * 0.04})`;

    // Cheese strands between the slice and the rest of the pizza (0..100 box).
    // They run along the two cut faces, from an inner radius out to the crust.
    const R1 = 15;
    const R2 = 43;
    const s = pull * 30;
    const tx = Math.cos(spin) * s;
    const ty = Math.sin(spin) * s;
    const pt = (a, r) => [(50 + r * Math.cos(a)).toFixed(2), (50 + r * Math.sin(a)).toFixed(2)];
    // Each strand bridges the gap between the cut edge on the rest and the matching
    // edge on the moved slice: only the part of the move across the edge counts.
    const q = (a) => {
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const par = tx * ux + ty * uy;
      const px = tx - par * ux;
      const py = ty - par * uy;
      const mv = (p) => [(parseFloat(p[0]) + px).toFixed(2), (parseFloat(p[1]) + py).toFixed(2)];
      const a1 = pt(a, R1);
      const a2 = pt(a, R2);
      return [a1, a2, mv(a2), mv(a1)].map((p) => p.join(',')).join(' ');
    };
    chA.setAttribute('points', q(spin - HALF));
    chB.setAttribute('points', q(spin + HALF));
    elCheese.style.opacity = String(pull < 0.02 ? 0 : Math.min(1, pull * 1.7));
  }

  if (usePhotos) showArt(current);

  // ---- 3D fallback ----
  let stage = null;
  let pizza = null;
  let holder = null;
  if (!usePhotos) {
    stage = createStage(canvas, { fov: 30, pos: [0, 6.2, 5.6], look: [0, 0.1, 0], exposure: 1.08 });
    pizza = makePizza({ toppings: 'pepperoni' });
    holder = new THREE.Group();
    holder.add(pizza.group);
    stage.scene.add(holder);
    const shadow = contactShadow(6.4, 0.5, 0);
    shadow.position.y = -0.02;
    holder.add(shadow);
  }

  const dragEl = usePhotos ? elPlate : canvas;

  function setTopping(id) {
    if (!PIZZAS[id]) return;
    current = id;
    if (usePhotos) showArt(id);
    else pizza.setToppings(id);
    buttons.forEach((b) => b.classList.toggle('active', b.dataset.id === id));
    toast(`${PIZZAS[id].name} on the tiles.`);
  }

  toppingsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.top-btn');
    if (b) setTopping(b.dataset.id);
  });

  dragEl.addEventListener('pointerdown', (e) => {
    dragging = { id: e.pointerId, x: e.clientX, t: performance.now(), v: 0 };
    dragEl.classList.add('dragging');
    dragEl.setPointerCapture(e.pointerId);
    spinVel = 0;
    dragHint.textContent = 'Keep dragging. Let it spin.';
  });
  dragEl.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== dragging.id) return;
    const dx = e.clientX - dragging.x;
    const now = performance.now();
    spin += dx * 0.008;
    dragging.v = (dx / Math.max(now - dragging.t, 8)) * 1000;
    dragging.x = e.clientX;
    dragging.t = now;
  });
  function endSpin(e) {
    if (!dragging || e.pointerId !== dragging.id) return;
    spinVel = clamp((dragging.v / 1000) * 6, -9, 9);
    dragging = null;
    dragEl.classList.remove('dragging');
  }
  dragEl.addEventListener('pointerup', endSpin);
  dragEl.addEventListener('pointercancel', endSpin);

  addBtn.addEventListener('click', () => {
    const p = PIZZAS[current];
    order.add({ id: 'pizza-' + current, name: p.name, price: p.price, weight: p.g });
    if (thumbs[p.thumb]) flyFood(thumbs[p.thumb], addBtn.getBoundingClientRect());
  });

  let lastCm = -1;
  function readScroll() {
    const r = sec.getBoundingClientRect();
    const total = sec.offsetHeight - window.innerHeight;
    const p = clamp(-r.top / Math.max(total, 1), 0, 1);
    pull = clamp((p - 0.1) / 0.8, 0, 1);
    // ease for a smooth pull
    pull = pull * pull * (3 - 2 * pull);
    const cm = Math.round(pull * 42);
    if (cm !== lastCm) {
      lastCm = cm;
      cmEl.textContent = String(cm);
      barEl.style.width = `${Math.round(pull * 100)}%`;
    }
  }
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', readScroll);
  readScroll();

  if (usePhotos) {
    let last = performance.now();
    let on = true;
    if ('IntersectionObserver' in window) {
      on = false;
      new IntersectionObserver(
        (es) => {
          on = es[0].isIntersecting;
        },
        { rootMargin: '25% 0px' }
      ).observe(sec);
    }
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!on) return;
      if (!dragging) {
        spin += spinVel * dt;
        spinVel *= Math.exp(-dt * 1.3);
      }
      renderPhoto();
    };
    requestAnimationFrame(frame);
  } else {
    stage.setUpdate((clock, camera) => {
      const aspect = camera.aspect;
      const need = Math.max(9.2, 5.0 / (TAN * aspect));
      const dir = new THREE.Vector3(0, 0.745, 0.667);
      camera.position.copy(dir.multiplyScalar(need + pull * 0.8));
      camera.lookAt(0, 0, 0);

      if (!dragging) {
        spin += spinVel * clock.dt;
        spinVel *= Math.exp(-clock.dt * 1.3);
      }
      pizza.group.rotation.y = spin;
      pizza.setPull(pull);

      // Move the pizza against the pull direction so the slice stays in the frame,
      // whatever way the visitor has spun it.
      const keep = pull * (aspect < 1.1 ? 1.25 : 0.7);
      holder.position.x = -Math.cos(spin) * keep;
      holder.position.z = Math.sin(spin) * keep;
      holder.position.y = Math.sin(clock.t * 1.2) * 0.015;
    });
  }
}
