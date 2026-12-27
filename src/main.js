// Uniq Burger — boot, preloader, nav, order pill, glide and section start-up.
import './styles.css';
import { order, money } from './order.js';
import { buildThumbs } from './thumbs.js';
import { initHero, initScale, initPizza } from './scenes.js';
import { initStack } from './stack.js';
import { initBook, initRange, initOffers, initWall, initOrder } from './ui.js';
import { initFooter } from './footer.js';

const $ = (s) => document.querySelector(s);

/* ---------- toast ---------- */
let toastTimer = 0;
function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2100);
}

/* ---------- food that flies to the order pill ---------- */
const navOrder = $('#navOrder');
const flyLayer = $('#flyLayer');

function flyFood(src, fromRect) {
  if (!src || !fromRect || !flyLayer) return;
  const to = navOrder.getBoundingClientRect();
  const img = new Image();
  img.className = 'fly-food';
  img.alt = '';
  img.src = src;
  const size = 72;
  img.style.left = `${fromRect.left + fromRect.width / 2 - size / 2}px`;
  img.style.top = `${fromRect.top + fromRect.height / 2 - size / 2}px`;
  flyLayer.appendChild(img);
  const dx = to.left + to.width / 2 - (fromRect.left + fromRect.width / 2);
  const dy = to.top + to.height / 2 - (fromRect.top + fromRect.height / 2);
  const anim = img.animate(
    [
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 80}px) scale(0.85) rotate(180deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.2) rotate(360deg)`, opacity: 0.7 },
    ],
    { duration: 700, easing: 'cubic-bezier(.3,.7,.3,1)' }
  );
  const done = () => {
    img.remove();
    navOrder.classList.remove('bump');
    void navOrder.offsetWidth;
    navOrder.classList.add('bump');
  };
  anim.onfinish = done;
  anim.oncancel = () => img.remove();
}

/* ---------- nav: total + weight + current section ---------- */
function updateNav(o) {
  $('#navTotal').textContent = money(o.total);
  $('#navWeight').textContent = `${o.weight} g`;
}
order.subscribe(updateNav);

const tickets = [...document.querySelectorAll('#nav .ticket')];
const sectionIds = tickets.map((a) => a.getAttribute('href').slice(1));
let navTick = false;
function markCurrent() {
  navTick = false;
  const line = window.innerHeight * 0.42;
  let currentId = sectionIds[0];
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.getBoundingClientRect().top <= line) currentId = id;
  }
  tickets.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + currentId));
}
window.addEventListener(
  'scroll',
  () => {
    if (navTick) return;
    navTick = true;
    requestAnimationFrame(markCurrent);
  },
  { passive: true }
);
markCurrent();

/* ---------- scroll glide: stop between two sections and it finishes the move ---------- */
const snapSections = [...document.querySelectorAll('.snap')];
let lastPointer = -1e9;
let idleTimer = 0;
let gliding = false;
let glideTimer = 0;

window.addEventListener('pointerdown', () => (lastPointer = performance.now()), { passive: true });

function glideTo(top) {
  gliding = true;
  clearTimeout(glideTimer);
  window.scrollTo({ top, behavior: 'smooth' });
  glideTimer = setTimeout(() => (gliding = false), 720);
}

function maybeGlide() {
  if (gliding) return;
  if (document.body.classList.contains('is-loading')) return;
  if (performance.now() - lastPointer < 450) return;
  if (document.documentElement.scrollHeight <= window.innerHeight + 4) return;
  // Do not fight a visitor who is turning pages inside the book.
  const vh = window.innerHeight;
  for (const sec of snapSections) {
    const r = sec.getBoundingClientRect();
    if (r.height > vh * 1.12) continue;
    if (r.bottom <= vh * 0.05 || r.top >= vh * 0.95) continue;
    if (r.top > vh * 0.02 && r.top < vh * 0.28) {
      glideTo(Math.round(window.scrollY + r.top));
      return;
    }
    if (r.top < 0 && r.bottom > vh * 0.72 && r.bottom < vh * 0.98) {
      glideTo(Math.round(window.scrollY + r.bottom - vh));
      return;
    }
  }
}

window.addEventListener(
  'scroll',
  () => {
    if (gliding) return;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(maybeGlide, 180);
  },
  { passive: true }
);

/* ---------- build food pictures, then start every section ---------- */
buildThumbs();

initHero({ order, flyFood });
initStack({ order, flyFood, toast });
initBook({ toast, flyFood });
initRange({ flyFood });
initScale({ order, flyFood, toast });
initPizza({ order, flyFood, toast });
initOffers({ order, flyFood, toast });
initWall({ order, flyFood, toast });
initOrder({ toast });
initFooter();

/* ---------- preloader: logo builds, bursts, then flies into the nav bar ---------- */
const preloader = $('#preloader');
const preLogo = $('#preLogo');
let launched = false;
const startedAt = performance.now();

function launch() {
  if (launched) return;
  launched = true;
  const markEl = $('#preMark');
  if (!preloader || !preLogo || !markEl) {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    return;
  }
  const mark = markEl.getBoundingClientRect();
  const navMark = document.querySelector('.brand .brand-logo').getBoundingClientRect();
  const logoRect = preLogo.getBoundingClientRect();
  preLogo.style.transformOrigin = `${mark.left + mark.width / 2 - logoRect.left}px ${mark.top + mark.height / 2 - logoRect.top}px`;
  const scale = navMark.width / Math.max(mark.width, 1);
  const dx = navMark.left + navMark.width / 2 - (mark.left + mark.width / 2);
  const dy = navMark.top + navMark.height / 2 - (mark.top + mark.height / 2);
  preLogo.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
  preLogo.classList.add('fly');
  setTimeout(() => {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    preloader.classList.add('done');
    setTimeout(() => preloader.remove(), 450);
  }, 660);
}

const MIN_LOADING = 1850;
function onReady() {
  const wait = Math.max(0, MIN_LOADING - (performance.now() - startedAt));
  setTimeout(launch, wait);
}
if (document.readyState === 'complete') onReady();
else window.addEventListener('load', onReady);
// Never leave the visitor stuck on the white page.
setTimeout(launch, 3600);
