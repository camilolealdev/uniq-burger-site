// "The house burger · Built layer by layer": real ingredient photos, menu options,
// scroll to drop each layer, weight counts up.
import { INGREDIENTS, BURGER_BASES, BURGER_EXTRAS, buildBurgerLayers } from './data.js';
import { money } from './order.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const isMobile = () => window.matchMedia('(max-width: 820px), (max-height: 560px) and (orientation: landscape)').matches;

export function initStack({ order, flyFood, toast }) {
  const sec = document.getElementById('stack');
  const sticky = sec.querySelector('.stack-sticky');
  const stackEl = document.getElementById('bstack');
  const layersEl = document.getElementById('bstackLayers');
  const bigEl = document.getElementById('stackBig');
  const listEl = document.getElementById('stackList');
  const lineEl = document.getElementById('stackLine');
  const optsEl = document.getElementById('stackOpts');
  const pattyEl = document.getElementById('pattyOpts');
  const extraEl = document.getElementById('extraOpts');
  const addBtn = document.getElementById('stackAdd');
  const resetBtn = document.getElementById('stackReset');
  const DEFAULT_BASE = BURGER_BASES[0].id;

  // ----- menu options: the burgers from the menu, then ingredients from those burgers -----
  pattyEl.innerHTML = BURGER_BASES.map(
    (o) => `<button class="bopt" type="button" role="radio" data-base="${o.id}" aria-checked="${o.id === DEFAULT_BASE}">
      <img src="${o.img}" alt="" draggable="false">
      <span><b>${o.label}</b><i>${o.sub}</i></span>
    </button>`
  ).join('');

  extraEl.innerHTML = BURGER_EXTRAS.map(
    (o) => `<button class="bopt bopt--extra" type="button" data-extra="${o.id}" aria-pressed="false">
      <img src="${INGREDIENTS[o.id].full || INGREDIENTS[o.id].img}" alt="" draggable="false">
      <span><b>${o.label}</b><i>${o.sub}</i></span>
      <em aria-hidden="true">+</em>
    </button>`
  ).join('');

  const state = { base: DEFAULT_BASE, extras: new Set() };
  const isDefault = () => state.base === DEFAULT_BASE && state.extras.size === 0;
  const nodes = new Map(); // layer key -> { el, shown, layer, index }
  let layers = [];
  let rows = [];
  let build = null;
  let visibleCount = 0;
  let targetWeight = 0;
  let shownWeight = 0;

  function fitScale() {
    const mobile = isMobile();
    // Short landscape screens flow the stack like a normal block (see styles.css).
    const shortLand = window.matchMedia('(max-height: 560px) and (orientation: landscape)').matches;
    const h = sticky.clientHeight || window.innerHeight;
    const w = sticky.clientWidth || window.innerWidth;
    const anchor = mobile ? 122 : clamp(h * 0.13, 84, 150);
    // The burger may not grow over the heading on phones, or the nav on desktop.
    const topLimit = mobile ? optsEl.offsetTop + optsEl.offsetHeight + 8 : 96;
    const stackH = parseFloat(stackEl.style.getPropertyValue('--stack-h')) || 640;
    const availH = h - anchor - topLimit;
    const k = shortLand
      ? clamp(Math.min((window.innerHeight * 1.12) / stackH, (w * 0.6) / 330, 1.06), 0.3, 1.06)
      : clamp(Math.min(availH / stackH, (w * (mobile ? 0.82 : 0.5)) / 330, 1.06), 0.2, 1.06);
    stackEl.style.setProperty('--k', k.toFixed(3));
    if (!shortLand) stackEl.style.bottom = `${anchor}px`;
  }

  function applyCount(n) {
    visibleCount = n;
    layers.forEach((l, i) => {
      const node = nodes.get(l.key);
      const show = i < n;
      if (show && !node.shown) {
        node.shown = true;
        node.el.classList.remove('off', 'in');
        void node.el.offsetWidth;
        node.el.classList.add('in');
      } else if (!show && node.shown) {
        node.shown = false;
        node.el.classList.remove('in');
        node.el.classList.add('off');
      }
    });

    const lastIdx = n - 1;
    const last = layers[lastIdx];
    rows.forEach((row, i) => {
      row.classList.toggle('done', i < lastIdx);
      row.classList.toggle('active', i === lastIdx);
    });
    lineEl.innerHTML = `<b>${last.name} · ${last.g} g</b>${last.line}`;
    targetWeight = layers.slice(0, n).reduce((s, l) => s + l.g, 0);

    const done = n === layers.length;
    addBtn.disabled = !done;
    addBtn.textContent = done ? `Add your burger · ${money(build.price)}` : `Add your burger (${n}/${layers.length})`;
  }

  function readScroll() {
    const r = sec.getBoundingClientRect();
    const total = sec.offsetHeight - window.innerHeight;
    const p = clamp(-r.top / Math.max(total, 1), 0, 1);
    const N = layers.length;
    const n = p >= 0.985 ? N : clamp(1 + Math.floor(p * N + 0.0001), 1, N);
    applyCount(n);
  }

  function rebuild() {
    build = buildBurgerLayers({ base: state.base, extras: [...state.extras] });
    layers = build.layers;

    // Remove nodes that are no longer part of the build.
    const keep = new Set(layers.map((l) => l.key));
    for (const [key, node] of nodes) {
      if (keep.has(key)) continue;
      nodes.delete(key);
      node.el.classList.remove('in');
      node.el.classList.add('off');
      setTimeout(() => {
        if (!nodes.has(key)) node.el.remove();
      }, 300);
    }

    // Position every layer from the bottom up.
    let by = 0;
    layers.forEach((l, i) => {
      let node = nodes.get(l.key);
      if (!node) {
        const el = document.createElement('div');
        el.className = 'slayer off';
        const img = new Image();
        img.src = l.img;
        img.alt = '';
        img.draggable = false;
        el.appendChild(img);
        layersEl.appendChild(el);
        node = { el, shown: false };
        nodes.set(l.key, node);
      }
      node.layer = l;
      node.index = i;
      node.el.style.setProperty('--by', by);
      node.el.style.setProperty('--w', l.w);
      node.el.style.setProperty('--tilt', `${l.tilt || 0}deg`);
      node.el.style.zIndex = String(10 + i);
      by += l.h;
    });
    stackEl.style.setProperty('--stack-h', `${by}px`);

    // Layer list with real photos.
    listEl.innerHTML = layers
      .map(
        (l) => `<li data-key="${l.key}">
          <img src="${l.full || l.img}" alt="" draggable="false">
          <span class="lname">${l.name}</span>
          <span class="gram">${l.g} g</span>
        </li>`
      )
      .join('');
    rows = [...listEl.children];

    // Option states.
    pattyEl.querySelectorAll('.bopt').forEach((b) => {
      const on = b.dataset.base === state.base;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    extraEl.querySelectorAll('.bopt').forEach((b) => {
      const on = state.extras.has(b.dataset.extra);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (resetBtn) resetBtn.disabled = isDefault();

    fitScale();
    readScroll();
  }

  pattyEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-base]');
    if (!b || b.dataset.base === state.base) return;
    state.base = b.dataset.base;
    rebuild();
  });

  extraEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-extra]');
    if (!b) return;
    const id = b.dataset.extra;
    if (state.extras.has(id)) state.extras.delete(id);
    else state.extras.add(id);
    rebuild();
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (isDefault()) return;
      state.base = DEFAULT_BASE;
      state.extras.clear();
      rebuild();
      toast('Build reset. Back to The Classic.');
    });
  }

  addBtn.addEventListener('click', () => {
    if (visibleCount < layers.length) return;
    order.add({ id: 'house-burger', name: build.name, price: build.price, weight: build.weight });
    toast(`${build.name} is in the order.`);
    flyFood(INGREDIENTS['bun-top'].full || INGREDIENTS['bun-top'].img, addBtn.getBoundingClientRect());
  });

  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', () => {
    fitScale();
    readScroll();
  });

  rebuild();

  // Count the weight up smoothly while the section is on screen.
  let rafId = 0;
  let lastT = 0;
  let inView = false;
  function frame(now) {
    if (!inView) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(frame);
    const dt = Math.min((now - lastT) / 1000 || 0.016, 0.05);
    lastT = now;
    shownWeight += (targetWeight - shownWeight) * Math.min(1, dt * 8);
    const shown = Math.round(shownWeight);
    if (bigEl.textContent !== String(shown)) bigEl.textContent = String(shown);
  }
  new IntersectionObserver(
    (entries) => {
      inView = entries[0].isIntersecting;
      if (inView && !rafId) {
        lastT = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    },
    { rootMargin: '80px' }
  ).observe(sec);
}
