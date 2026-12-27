// DOM-driven sections: menu book, range, offers, photo wall, order + packing.
import { MENU, RANGE, OFFERS, WALL_PICS } from './data.js';
import { order, money } from './order.js';
import { thumbs } from './thumbs.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isMobile = () => window.matchMedia('(max-width: 820px), (max-height: 560px) and (orientation: landscape)').matches;

/* ================= MENU BOOK ================= */

const DISHES = {};
for (const spread of MENU) for (const item of spread.items) DISHES[item.id] = item;

function dishHTML(item) {
  return `<button class="dish" type="button" data-id="${item.id}" aria-label="Add ${item.name} to order">
    <img src="${thumbs[item.thumb] || ''}" alt="" draggable="false">
    <h3>${item.name}</h3>
    <p>${item.desc}</p>
    <span class="dish-row"><b>${money(item.price)}</b><span>${item.g} g</span></span>
    <span class="stamp">Added</span>
  </button>`;
}

function pageHTML(spread, side) {
  const items = side === 0 ? spread.items.slice(0, 2) : spread.items.slice(2, 4);
  const head =
    side === 0
      ? `<span class="page-chapter">${spread.kicker}</span><h3 class="page-title">${spread.title}</h3>`
      : `<span class="page-chapter">${spread.kicker} · continued</span>`;
  return `${head}<div class="dishes">${items.map(dishHTML).join('')}</div>`;
}

export function initBook({ toast, flyFood }) {
  const sec = document.getElementById('menu');
  const pagesEl = document.getElementById('bookPages');
  const cover = document.getElementById('bookCover');
  const titleEl = document.getElementById('menuTitle');
  const hintEl = document.getElementById('menuHint');
  const bookMobile = document.getElementById('bookMobile');
  const bmPage = document.getElementById('bmPage');
  const bmCount = document.getElementById('bmCount');
  const bmPrev = document.getElementById('bmPrev');
  const bmNext = document.getElementById('bmNext');

  const T = MENU.length - 1;
  MENU.forEach((spread, s) => {
    const div = document.createElement('div');
    div.className = 'spread';
    div.dataset.i = s;
    div.innerHTML = `<div class="page page-l">${pageHTML(spread, 0)}</div><div class="page page-r">${pageHTML(spread, 1)}</div>`;
    if (s < T) {
      const turn = document.createElement('div');
      turn.className = 'turner';
      turn.innerHTML = `<div class="page page-r front">${pageHTML(spread, 1)}</div><div class="page page-l back">${pageHTML(MENU[s + 1], 0)}</div>`;
      div.appendChild(turn);
    }
    pagesEl.appendChild(div);
  });
  const spreads = [...pagesEl.children];

  // Mobile: one page at a time.
  const mPages = [];
  MENU.forEach((spread) => {
    mPages.push({ spread, side: 0 });
    mPages.push({ spread, side: 1 });
  });
  let mIdx = 0;
  function renderMobile(dir = 1) {
    const pg = mPages[mIdx];
    const sp = pg.spread;
    bmPage.style.setProperty('--from', dir > 0 ? '34px' : '-34px');
    bmPage.innerHTML = pageHTML(sp, pg.side);
    bmCount.textContent = `${mIdx + 1} / ${mPages.length}`;
    bmPage.style.animation = 'none';
    void bmPage.offsetWidth;
    bmPage.style.animation = '';
  }
  function mGo(delta) {
    mIdx = (mIdx + delta + mPages.length) % mPages.length;
    renderMobile(delta);
  }
  bmPrev.addEventListener('click', () => mGo(-1));
  bmNext.addEventListener('click', () => mGo(1));
  let mDrag = null;
  bookMobile.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.dish, button')) return;
    mDrag = { id: e.pointerId, x: e.clientX };
  });
  bookMobile.addEventListener('pointerup', (e) => {
    if (!mDrag || e.pointerId !== mDrag.id) return;
    const dx = e.clientX - mDrag.x;
    mDrag = null;
    if (dx < -45) mGo(1);
    else if (dx > 45) mGo(-1);
  });
  bookMobile.addEventListener('pointercancel', () => (mDrag = null));
  renderMobile(1);

  function syncMode() {
    const mobile = isMobile();
    bookMobile.hidden = !mobile;
    if (mobile) {
      renderMobile(1);
      titleEl.textContent = 'The menu';
    } else {
      desktopFrame();
    }
  }

  let lastTitle = '';
  let lastHint = '';
  function desktopFrame() {
    const r = sec.getBoundingClientRect();
    const total = sec.offsetHeight - window.innerHeight;
    const p = clamp(-r.top / Math.max(total, 1), 0, 1);

    const coverT = clamp(p / 0.07, 0, 1);
    cover.style.transform = `rotateY(${-180 * easeInOut(coverT)}deg)`;
    cover.style.visibility = coverT >= 0.999 ? 'hidden' : 'visible';

    const tp = clamp((p - 0.07) / 0.93, 0, 1);
    const local = tp * T;
    const k = Math.min(Math.floor(local), T - 1);
    const f = clamp(local - k, 0, 1);
    let angle = 0;
    if (f > 0.2) angle = -180 * easeInOut(clamp((f - 0.2) / 0.6, 0, 1));

    spreads.forEach((sp, j) => {
      sp.style.visibility = j < k ? 'hidden' : 'visible';
      sp.style.zIndex = j === k ? 5 : j === k + 1 ? 4 : 2;
      sp.classList.toggle('turning', j === k && angle < -0.5);
      const turn = sp.querySelector('.turner');
      if (turn) turn.style.transform = `rotateY(${j === k ? angle : 0}deg)`;
    });

    const active = coverT < 0.98 ? -1 : f > 0.55 ? k + 1 : k;
    const title = active < 0 ? 'Open the book.' : `Chapter ${active + 1}: ${MENU[active].title}`;
    if (title !== lastTitle) {
      lastTitle = title;
      titleEl.textContent = title;
    }
    const hint = coverT < 0.98 ? 'Keep scrolling. The cover opens.' : 'Keep scrolling to turn the page. Tap a dish to add it.';
    if (hint !== lastHint) {
      lastHint = hint;
      hintEl.textContent = hint;
    }
  }

  window.addEventListener('scroll', () => {
    if (!isMobile()) desktopFrame();
  }, { passive: true });
  window.addEventListener('resize', syncMode);
  syncMode();

  // Tap a dish: add it and stamp it.
  function onDish(e) {
    const btn = e.target.closest('.dish');
    if (!btn) return;
    const item = DISHES[btn.dataset.id];
    if (!item) return;
    order.add({ id: item.id, name: item.name, price: item.price, weight: item.g });
    document.querySelectorAll(`.dish[data-id="${item.id}"]`).forEach((d) => {
      d.classList.remove('stamped');
      void d.offsetWidth;
      d.classList.add('stamped');
    });
    const img = btn.querySelector('img');
    if (img && flyFood) flyFood(thumbs[item.thumb] || img.src, img.getBoundingClientRect());
  }
  pagesEl.addEventListener('click', onDish);
  bookMobile.addEventListener('click', onDish);
}

/* ================= THE RANGE ================= */

export function initRange({ flyFood }) {
  const sec = document.getElementById('range');
  const tabsEl = document.getElementById('rangeTabs');
  const cardsEl = document.getElementById('rangeCards');
  const keys = Object.keys(RANGE);
  let current = keys[0];
  let busy = false;

  const ALL = {};
  for (const k of keys) for (const it of RANGE[k].items) ALL[it.id] = it;

  tabsEl.innerHTML = keys
    .map((k, i) => `<button class="tab${i === 0 ? ' active' : ''}" type="button" role="tab" data-key="${k}">${RANGE[k].label}</button>`)
    .join('');

  function paintWall(key) {
    const r = RANGE[key];
    sec.style.setProperty('--wall', r.wall);
    sec.style.setProperty('--ink', r.ink);
    sec.style.setProperty('--accent', r.accent);
  }

  function build(key) {
    const items = [...RANGE[key].items].sort((a, b) => (b.big ? 1 : 0) - (a.big ? 1 : 0));
    cardsEl.dataset.count = String(items.length);
    cardsEl.innerHTML = items
      .map(
        (it, i) => `<button class="card${it.big ? ' card--big' : ''}${(items.length === 4 || items.length === 6) && i === items.length - 1 ? ' card--wide' : ''}" type="button" data-id="${it.id}" style="--i:${i}" aria-label="Add ${it.name} to order">
        <span class="card-in">
          <img src="${thumbs[it.thumb] || ''}" alt="" draggable="false">
          <h3>${it.name}</h3>
          <span class="card-meta"><b>${money(it.price)}</b><span>${it.g} g</span></span>
          <span class="card-plus" aria-hidden="true">+</span>
        </span>
      </button>`
      )
      .join('');
  }

  paintWall(current);
  build(current);

  tabsEl.addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (!tab || busy) return;
    const key = tab.dataset.key;
    if (key === current) return;
    current = key;
    busy = true;
    [...tabsEl.children].forEach((t) => {
      t.classList.toggle('active', t.dataset.key === key);
      t.setAttribute('aria-selected', t.dataset.key === key ? 'true' : 'false');
    });
    paintWall(key);
    cardsEl.classList.add('swap');
    setTimeout(() => {
      build(key);
      void cardsEl.offsetWidth;
      requestAnimationFrame(() => {
        cardsEl.classList.remove('swap');
        busy = false;
      });
    }, 320);
  });

  cardsEl.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const item = ALL[card.dataset.id];
    if (!item) return;
    order.add({ id: item.id, name: item.name, price: item.price, weight: item.g });
    const img = card.querySelector('img');
    if (img && flyFood) flyFood(thumbs[item.thumb] || img.src, img.getBoundingClientRect());
    const plus = card.querySelector('.card-plus');
    if (plus) {
      plus.textContent = '✓';
      clearTimeout(card._t);
      card._t = setTimeout(() => (plus.textContent = '+'), 900);
    }
  });
}

/* ================= THE OFFERS ================= */

export function initOffers({ order, flyFood, toast }) {
  const sec = document.getElementById('offers');
  const stage = document.getElementById('offersStage');
  const numsEl = document.getElementById('offerNums');
  const hintEl = document.getElementById('offerHint');
  const n = OFFERS.length;

  function innerHTML(o, i) {
    const imgs = o.thumbs.map((t) => `<img src="${thumbs[t] || ''}" alt="" draggable="false">`).join('');
    return `<div class="poster-inner">
      <p class="poster-kicker">${o.kicker}</p>
      <h3 class="poster-title"><span>${o.words[0]}</span><span>${o.words[1]}</span></h3>
      <div class="poster-food">${imgs}</div>
      <div class="poster-row">
        <span class="poster-price"><b>${money(o.price)}</b><s>was ${money(o.was)}</s></span>
        <p class="poster-note">${o.note}</p>
      </div>
      <button class="btn btn--big" type="button" data-add="${i}">Add this deal</button>
    </div>`;
  }

  stage.innerHTML = OFFERS.map(
    (o, i) => `<article class="poster" data-i="${i}" style="--wall:${o.wall};--ink:${o.ink};--accent:${o.accent}">
      <div class="tear tear-l">${innerHTML(o, i)}</div>
      <div class="tear tear-r">${innerHTML(o, i)}</div>
    </article>`
  ).join('');
  const posters = [...stage.children];

  numsEl.innerHTML = OFFERS.map((o, i) => `<button class="offer-num${i === 0 ? ' active' : ''}" type="button" role="tab" data-i="${i}" aria-label="Offer ${i + 1}">${String(i + 1).padStart(2, '0')}</button>`).join('');
  const nums = [...numsEl.children];

  let cur = 0;
  let busy = false;
  let visible = false;
  let timer = 0;
  const AUTO = 5600;
  const TEAR = 840;

  function layout() {
    posters.forEach((p, j) => {
      p.style.zIndex = j === cur ? 3 : j === (cur + 1) % n ? 2 : 1;
      p.style.pointerEvents = j === cur ? 'auto' : 'none';
    });
    nums.forEach((b, j) => {
      b.classList.toggle('active', j === cur);
      b.setAttribute('aria-selected', j === cur ? 'true' : 'false');
    });
    hintEl.textContent = isMobile() ? 'Swipe the poster, or pick a number.' : 'Swipe the poster, or pick a number.';
  }

  function resetTimer() {
    clearInterval(timer);
    timer = null;
    if (!visible) return;
    timer = setInterval(() => {
      if (!document.hidden && visible) go((cur + 1) % n);
    }, AUTO);
  }

  function go(target, instant = false) {
    if (busy || target === cur) return;
    const old = posters[cur];
    const next = posters[target];
    if (instant) {
      posters.forEach((p, j) => p.classList.toggle('gone', j !== target));
      old.classList.remove('torn');
      next.classList.remove('torn', 'gone');
      cur = target;
      layout();
      resetTimer();
      return;
    }
    busy = true;
    old.style.zIndex = 8;
    next.style.zIndex = 7;
    old.style.pointerEvents = 'none';
    old.classList.remove('torn');
    void old.offsetWidth;
    old.classList.add('torn');
    setTimeout(() => {
      old.classList.add('gone');
      old.classList.remove('torn');
      posters.forEach((p, j) => {
        if (j !== target) p.classList.add('gone');
      });
      next.classList.remove('gone', 'torn');
      cur = target;
      layout();
      busy = false;
      resetTimer();
    }, TEAR);
  }

  layout();

  // Swipe on the stage.
  let pd = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    pd = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
  });
  stage.addEventListener('pointerup', (e) => {
    if (!pd || e.pointerId !== pd.id) return;
    const dx = e.clientX - pd.x;
    const dy = e.clientY - pd.y;
    pd = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      go((cur + (dx < 0 ? 1 : -1) + n) % n);
    }
  });
  stage.addEventListener('pointercancel', () => (pd = null));

  numsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.offer-num');
    if (b) go(Number(b.dataset.i));
  });

  // Add deal buttons (there are two per poster: left and right tear).
  stage.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const o = OFFERS[Number(b.dataset.add)];
    order.add({ id: 'offer-' + o.id, name: o.addName, price: o.price, weight: o.weight });
    const img = b.closest('.poster-inner').querySelector('.poster-food img');
    if (img) flyFood(img.src, img.getBoundingClientRect());
    toast(`${o.addName} added for ${money(o.price)}.`);
  });

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      resetTimer();
    },
    { threshold: 0.45 }
  );
  io.observe(sec);
  document.addEventListener('visibilitychange', resetTimer);

  window.addEventListener('resize', layout);
}

/* ================= PHOTO WALL ================= */

export function initWall({ order, flyFood, toast }) {
  const sec = document.getElementById('wall');
  const gridEl = document.getElementById('wallGrid');
  const tapEl = sec.querySelector('.wall-tap');
  const headEl = document.getElementById('wallHeadline');
  const dishEl = document.getElementById('wallDish');
  const addBtn = document.getElementById('wallAdd');
  const prevEl = document.getElementById('wallPreviews');

  const n = WALL_PICS.length;
  let cur = 0;
  let blocks = [];
  let cols = 0;
  let rows = 0;
  let flipping = false;

  prevEl.innerHTML = WALL_PICS.map(
    (p, i) => `<button class="wall-thumb${i === 0 ? ' active' : ''}" type="button" role="tab" data-i="${i}" aria-label="${p.dish}: ${p.headline}" style="background-image:url('${p.img}')"></button>`
  ).join('');
  const thumbsEl = [...prevEl.children];

  function sizeGrid() {
    const w = gridEl.clientWidth || 600;
    const h = gridEl.clientHeight || 600;
    cols = isMobile() ? 8 : 10;
    rows = isMobile() ? 9 : 10;
    if (w > h * 1.15) cols = 12;
    gridEl.style.setProperty('--cols', cols);
    gridEl.style.setProperty('--rows', rows);
    gridEl.innerHTML = '';
    blocks = [];
    const frag = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const b = document.createElement('div');
        b.className = 'wblock';
        b.dataset.c = c;
        b.dataset.r = r;
        b.style.setProperty('--c', c);
        b.style.setProperty('--r', r);
        const f = document.createElement('div');
        f.className = 'wf';
        const k = document.createElement('div');
        k.className = 'wb';
        const pos = `calc(${c / (cols - 1)} * 100%) calc(${r / (rows - 1)} * 100%)`;
        f.style.backgroundPosition = pos;
        k.style.backgroundPosition = pos;
        f.style.backgroundImage = `url('${WALL_PICS[cur].img}')`;
        k.style.backgroundImage = `url('${WALL_PICS[cur].img}')`;
        b.append(f, k);
        frag.appendChild(b);
        blocks.push({ el: b, f, k, c, r });
      }
    }
    gridEl.appendChild(frag);
  }

  function paintInfo(i) {
    headEl.textContent = WALL_PICS[i].headline;
    dishEl.textContent = WALL_PICS[i].dish;
    addBtn.textContent = `Add ${WALL_PICS[i].dish} to order`;
    thumbsEl.forEach((t, j) => t.classList.toggle('active', j === i));
  }

  function turnTo(target, origin) {
    if (flipping || target === cur) return;
    flipping = true;
    const pic = WALL_PICS[target];
    const oc = origin ? origin.c : cols / 2;
    const or = origin ? origin.r : rows / 2;
    let maxDelay = 0;
    for (const b of blocks) {
      const d = Math.hypot(b.c - oc, b.r - or);
      const delay = Math.min(d * 26, 620);
      if (delay > maxDelay) maxDelay = delay;
      b.k.style.backgroundImage = `url('${pic.img}')`;
      b.el.style.transitionDelay = `${delay}ms`;
      b.el.classList.add('flip');
    }
    setTimeout(() => {
      for (const b of blocks) {
        b.f.style.backgroundImage = `url('${pic.img}')`;
        b.el.style.transition = 'none';
        b.el.style.transitionDelay = '';
        b.el.classList.remove('flip');
      }
      void gridEl.offsetWidth;
      requestAnimationFrame(() => {
        for (const b of blocks) b.el.style.transition = '';
      });
      cur = target;
      paintInfo(cur);
      flipping = false;
    }, maxDelay + 620);
  }

  gridEl.addEventListener('click', (e) => {
    const b = e.target.closest('.wblock');
    if (!b) return;
    const c = Number(b.dataset.c);
    const r = Number(b.dataset.r);
    turnTo((cur + 1) % n, { c, r });
    if (tapEl) tapEl.style.opacity = '0';
  });

  prevEl.addEventListener('click', (e) => {
    const t = e.target.closest('.wall-thumb');
    if (t) turnTo(Number(t.dataset.i));
  });

  addBtn.addEventListener('click', () => {
    const p = WALL_PICS[cur];
    order.add({ ...p.item });
    const t = thumbsEl[cur];
    if (thumbs[t.dataset.i] && flyFood) flyFood(p.img, t.getBoundingClientRect());
    toast(`${p.dish} is in the order.`);
  });

  paintInfo(0);
  sizeGrid();
  let lastMobile = isMobile();
  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (isMobile() !== lastMobile || Math.abs((gridEl.clientWidth || 0) - cols * 0) > 0) {
        lastMobile = isMobile();
        // rebuild only when the cell count or the shape of the wall changes a lot
        if (blocks.length !== (isMobile() ? 72 : 100) || flipping) {
          sizeGrid();
        }
      }
    }, 200);
  });

  // If the grid changes from wide to tall (or back), rebuild it once.
  let ro = new ResizeObserver(() => {
    if (flipping || !blocks.length) return;
    const wantCols = isMobile() ? 8 : 10;
    if (wantCols !== cols) sizeGrid();
  });
  ro.observe(gridEl);
}

/* ================= ORDER + PACKING ================= */

function newOrderNo() {
  return `#UB-${Math.floor(1000 + Math.random() * 9000)}`;
}

function isPizzaItem(it) {
  return /pizza|pepperoni|margherita|four cheese|hot honey/i.test(it.name) || it.id.startsWith('pizza-');
}

export function initOrder({ toast }) {
  const slipLines = document.getElementById('slipLines');
  const slipTotal = document.getElementById('slipTotal');
  const slipWeight = document.getElementById('slipWeight');
  const slipNo = document.getElementById('slipNo');
  const slipMeta = document.getElementById('slipMeta');
  const form = document.getElementById('orderForm');
  const checkout = document.getElementById('checkoutForm');
  const fName = document.getElementById('fName');
  const fPhone = document.getElementById('fPhone');
  const fAddr = document.getElementById('fAddr');
  const formErr = document.getElementById('formErr');
  const pack = document.getElementById('pack');
  const steps = [...document.getElementById('packSteps').children];
  const pkBox = document.getElementById('pkBox');
  const pkBoxItems = document.getElementById('pkBoxItems');
  const pkBag = document.getElementById('pkBag');
  const pkBagItems = document.getElementById('pkBagItems');
  const pkSticker = document.getElementById('pkSticker');
  const pkNo = document.getElementById('pkNo');
  const packMsg = document.getElementById('packMsg');
  const packAgain = document.getElementById('packAgain');
  const pkScene = document.getElementById('packScene');

  let orderNo = newOrderNo();
  let running = false;
  slipNo.textContent = orderNo;
  pkNo.textContent = orderNo;

  function renderSlip() {
    if (running) return;
    if (!order.items.length) {
      slipLines.innerHTML = `<li class="slip-empty">Nothing on the slip yet. Add something from the combos, the menu or the scale.</li>`;
    } else {
      slipLines.innerHTML = order.items
        .map(
          (it) => `<li class="slip-line" data-id="${it.id}">
            <span class="slip-name"><button class="slip-del" type="button" data-del="${it.id}" aria-label="Remove ${it.name}">×</button><span class="qty">${it.qty}×</span> ${it.name}</span>
            <span class="slip-price">${money(it.price * it.qty)}</span>
            <small>${it.weight * it.qty} g</small>
          </li>`
        )
        .join('');
    }
    slipTotal.textContent = money(order.total);
    slipWeight.textContent = `${order.weight} g`;
    slipMeta.textContent = order.items.length ? `Order slip · ${order.count} item${order.count === 1 ? '' : 's'} · counter 2` : 'Order slip · counter 2';
  }

  order.subscribe(renderSlip);

  slipLines.addEventListener('click', (e) => {
    const b = e.target.closest('.slip-del');
    if (!b || running) return;
    order.remove(b.dataset.del);
  });

  checkout.addEventListener('submit', (e) => {
    e.preventDefault();
    if (running) return;
    const name = fName.value.trim();
    fName.classList.toggle('err', !name);
    if (!name) {
      formErr.textContent = 'Tell us who is eating first.';
      fName.focus();
      return;
    }
    if (!order.count) {
      formErr.textContent = 'Your order is empty. Add something from the combos, menu, scale or pizza first.';
      return;
    }
    formErr.textContent = '';
    startPacking(name);
  });

  function tickLine(id) {
    const li = [...slipLines.children].find((el) => el.dataset.id === id && !el.classList.contains('tick'));
    if (!li) return;
    [...slipLines.children].forEach((el) => el.classList.remove('active'));
    li.classList.add('tick', 'active');
  }

  function setStep(name, state = 'on') {
    steps.forEach((s) => {
      if (s.dataset.step === name) {
        s.classList.remove('on', 'done');
        s.classList.add(state);
      }
    });
  }

  function resetPack() {
    pkBox.className = 'pk-box';
    pkBox.style.display = '';
    pkBag.className = 'pk-bag';
    pkBoxItems.innerHTML = '';
    pkBagItems.innerHTML = '';
    steps.forEach((s) => s.classList.remove('on', 'done'));
    packMsg.textContent = 'Packing…';
    packAgain.hidden = true;
  }

  async function startPacking(name) {
    running = true;
    formErr.textContent = '';
    const items = [];
    for (const it of order.items) {
      const copies = Math.min(it.qty, 8);
      for (let i = 0; i < copies; i++) items.push(it);
    }
    const pizzas = items.filter(isPizzaItem);
    const others = items.filter((it) => !isPizzaItem(it));

    form.hidden = true;
    pack.hidden = false;
    resetPack();
    pack.scrollIntoView({ block: 'center', behavior: 'smooth' });

    // 1. Box the pizza
    setStep('box');
    if (pizzas.length) {
      pkBag.classList.remove('alone');
      packMsg.textContent = 'Pizza goes into the box…';
      await sleep(380);
      pkBox.classList.add('in');
      await sleep(520);
      pkBoxItems.innerHTML = pizzas
        .slice(0, 4)
        .map((it, i) => `<img class="pk-item" src="${thumbs[it.thumb || ''] || '/img/eat-pizza.jpg'}" alt="" style="animation-delay:${i * 120}ms">`)
        .join('');
      await sleep(650);
      pkBox.classList.add('closed');
      packMsg.textContent = 'Box closed.';
      for (const p of pizzas) tickLine(p.id);
      await sleep(680);
    } else {
      pkBag.classList.add('alone');
      packMsg.textContent = 'No pizza today. Straight to the bag.';
      await sleep(360);
    }
    setStep('box', 'done');

    // 2. Fill the bag
    setStep('bag');
    packMsg.textContent = others.length ? 'The rest drops into the bag…' : 'The box is ready. Closing up…';
    pkBag.classList.add('in');
    await sleep(560);
    for (const it of others.slice(0, 7)) {
      const img = document.createElement('img');
      img.className = 'pk-item small';
      img.alt = '';
      img.src = thumbs[it.thumb || ''] || '/img/eat-burger.jpg';
      img.addEventListener('error', () => {
        img.src = '/img/eat-burger.jpg';
      });
      pkBagItems.appendChild(img);
      tickLine(it.id);
      await sleep(360);
    }
    // Make sure every line is ticked, even when the bag shows only a few items.
    [...slipLines.children].forEach((li) => li.classList.add('tick'));
    await sleep(240);
    setStep('bag', 'done');

    // 3. Fold and seal
    setStep('seal');
    packMsg.textContent = 'Folding the bag shut…';
    pkBag.classList.add('sealed');
    await sleep(520);
    packMsg.innerHTML = `Order ${orderNo} is packed.<small>${name}, it is ready at the counter. (This is a demo: nothing is sent.)</small>`;
    setStep('seal', 'done');
    slipMeta.textContent = `Order slip · ${order.count} item${order.count === 1 ? '' : 's'} · packed`;
    packAgain.hidden = false;
    running = false;
    toast(`Order ${orderNo} is packed.`);
  }

  packAgain.addEventListener('click', () => {
    if (running) return;
    running = true;
    order.clear();
    running = false;
    orderNo = newOrderNo();
    slipNo.textContent = orderNo;
    pkNo.textContent = orderNo;
    resetPack();
    pack.hidden = true;
    form.hidden = false;
    checkout.reset();
    fName.classList.remove('err');
    renderSlip();
    form.scrollIntoView({ block: 'center', behavior: 'smooth' });
    fName.focus({ preventScroll: true });
  });

  // Keep the sticker and scene tidy on small screens.
  window.addEventListener('resize', () => {
    if (pkScene) pkScene.style.setProperty('--vh', `${window.innerHeight}px`);
  });
}
