// Footer: the word UNIQ with food that falls, rests on the letters and can be knocked about.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function initFooter() {
  const footer = document.getElementById('footer');
  const canvas = document.getElementById('footerCanvas');
  const word = document.getElementById('footerWord');
  const bar = footer.querySelector('.footer-bottom');
  if (!canvas || !word) return;
  const ctx = canvas.getContext('2d');

  let W = 0;
  let H = 0;
  let floorY = 0;
  let R = 30;
  let balls = [];
  let rects = [];
  let visible = false;
  let raf = 0;
  let last = 0;
  let spawnTimer = 0;
  let spawnCount = 0;
  let pointer = { x: -999, y: -999, down: false, active: false };
  const MAX_BALLS = 14;
  const TYPES = ['burger', 'fries', 'cola', 'pizza', 'ring', 'burger', 'cola', 'fries'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Real food photos, the same ones the menu and the cards use.
  const FOOD_SRC = {
    burger: '/img/food/b-classic.webp',
    fries: '/img/food/fries-red.webp',
    cola: '/img/food/cola.webp',
    pizza: '/img/food/pizza-pepperoni.webp',
    ring: '/img/food/rings.webp',
  };
  const FOOD_SIZE = { burger: 2.15, fries: 1.85, cola: 1.9, pizza: 2.45, ring: 1.85 };
  const FOOD_IMG = {};
  for (const [type, src] of Object.entries(FOOD_SRC)) {
    const im = new Image();
    im.src = src;
    FOOD_IMG[type] = im;
  }

  function resize() {
    const fr = footer.getBoundingClientRect();
    W = footer.clientWidth;
    H = footer.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = clamp(W * 0.03, 21, 40);

    const barTop = bar ? bar.getBoundingClientRect().top - fr.top : H - 60;
    floorY = barTop - 2;

    rects = [...word.children].map((span) => {
      const r = span.getBoundingClientRect();
      const w = r.width;
      const h = r.height;
      // Trim the empty space of the line box so food rests on the letters themselves.
      return { x: r.left - fr.left + w * 0.08, y: r.top - fr.top + h * 0.17, w: w * 0.84, h: h * 0.83 };
    });
  }

  function spawn() {
    if (balls.length >= MAX_BALLS) return;
    const type = TYPES[spawnCount % TYPES.length];
    const r = R * (type === 'cola' ? 0.86 : type === 'pizza' ? 1.02 : type === 'ring' ? 0.8 : 1);
    const x = W * (0.1 + Math.random() * 0.8);
    balls.push({
      type,
      r,
      x,
      y: -r * 2.2,
      vx: (Math.random() - 0.5) * 90,
      vy: 60,
      rot: (Math.random() - 0.5) * 1.2,
      angVel: (Math.random() - 0.5) * 2,
      still: 0,
      sleeping: false,
    });
    spawnCount++;
  }

  function wake(b) {
    b.sleeping = false;
    b.still = 0;
  }

  function collideRect(b, rc) {
    const r = b.r * 0.92;
    const nx = clamp(b.x, rc.x, rc.x + rc.w);
    const ny = clamp(b.y, rc.y, rc.y + rc.h);
    const dx = b.x - nx;
    const dy = b.y - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 >= r * r) return;
    if (d2 < 0.0001) {
      // Centre is inside the letter box: push out through the closest edge.
      const left = b.x - rc.x;
      const right = rc.x + rc.w - b.x;
      const top = b.y - rc.y;
      const bottom = rc.y + rc.h - b.y;
      const m = Math.min(left, right, top, bottom);
      if (m === top) {
        b.y = rc.y - r;
        if (b.vy > 0) b.vy = -b.vy * 0.3;
        b.vx *= 0.85;
      } else if (m === bottom) {
        b.y = rc.y + rc.h + r;
        if (b.vy < 0) b.vy = -b.vy * 0.3;
      } else if (m === left) {
        b.x = rc.x - r;
        if (b.vx > 0) b.vx = -b.vx * 0.4;
      } else {
        b.x = rc.x + rc.w + r;
        if (b.vx < 0) b.vx = -b.vx * 0.4;
      }
      wake(b);
      return;
    }
    const d = Math.sqrt(d2);
    const ux = dx / d;
    const uy = dy / d;
    const push = r - d;
    b.x += ux * push;
    b.y += uy * push;
    const vn = b.vx * ux + b.vy * uy;
    if (vn < 0) {
      b.vx -= 1.32 * vn * ux;
      b.vy -= 1.32 * vn * uy;
      b.vx *= 0.9;
      b.angVel = b.vx / b.r;
      wake(b);
    }
  }

  function step(dt) {
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (!b.sleeping) {
        b.vy += 2300 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.angVel * dt;

        if (b.x < b.r) {
          b.x = b.r;
          b.vx = Math.abs(b.vx) * 0.42;
          wake(b);
        } else if (b.x > W - b.r) {
          b.x = W - b.r;
          b.vx = -Math.abs(b.vx) * 0.42;
          wake(b);
        }

        if (b.y > floorY - b.r) {
          b.y = floorY - b.r;
          if (b.vy > 0) {
            b.vy = Math.abs(b.vy) > 120 ? -b.vy * 0.28 : 0;
            b.vx *= 0.8;
            b.angVel = b.vx / b.r;
          }
          if (Math.abs(b.vx) < 9) {
            b.vx = 0;
            b.angVel *= 0.6;
          }
        }

        for (const rc of rects) collideRect(b, rc);
      }
    }

    // Ball against ball.
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const min = (a.r + b.r) * 0.88;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min || d2 < 0.0001) continue;
        const d = Math.sqrt(d2);
        const ux = dx / d;
        const uy = dy / d;
        const push = (min - d) * 0.5;
        a.x -= ux * push;
        a.y -= uy * push;
        b.x += ux * push;
        b.y += uy * push;
        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const vn = rvx * ux + rvy * uy;
        if (vn < 0) {
          const jimp = (-(1 + 0.28) * vn) / 2;
          a.vx -= jimp * ux;
          a.vy -= jimp * uy;
          b.vx += jimp * ux;
          b.vy += jimp * uy;
          wake(a);
          wake(b);
        } else if (Math.abs(a.vx) + Math.abs(a.vy) + Math.abs(b.vx) + Math.abs(b.vy) > 20) {
          wake(a);
          wake(b);
        }
      }
    }

    // Put calm balls to sleep so they rest where they landed.
    for (const b of balls) {
      if (b.sleeping) continue;
      const speed = Math.abs(b.vx) + Math.abs(b.vy);
      if (speed < 14 && b.y > floorY - b.r - 2) {
        b.still += dt;
        if (b.still > 0.35) {
          b.sleeping = true;
          b.vx = 0;
          b.vy = 0;
          b.angVel = 0;
        }
      } else {
        b.still = 0;
      }
    }
  }

  function drawFood(type, r) {
    const photo = FOOD_IMG[type];
    if (photo && photo.complete && photo.naturalWidth) {
      const size = r * (FOOD_SIZE[type] || 2.1);
      const s = size / Math.max(photo.naturalWidth, photo.naturalHeight);
      const w = photo.naturalWidth * s;
      const h = photo.naturalHeight * s;
      ctx.save();
      ctx.shadowColor = 'rgba(70, 36, 12, 0.34)';
      ctx.shadowBlur = r * 0.3;
      ctx.shadowOffsetY = r * 0.18;
      ctx.drawImage(photo, -w / 2, -h / 2, w, h);
      ctx.restore();
      return;
    }
    const stroke = () => {
      ctx.lineWidth = Math.max(1.4, r * 0.07);
      ctx.strokeStyle = 'rgba(50, 24, 8, 0.4)';
      ctx.stroke();
    };
    if (type === 'burger') {
      ctx.fillStyle = '#d68a45';
      ctx.beginPath();
      ctx.roundRect(-r * 0.78, r * 0.42, r * 1.56, r * 0.44, r * 0.2);
      ctx.fill();
      stroke();
      ctx.fillStyle = '#5a3020';
      ctx.beginPath();
      ctx.roundRect(-r * 0.9, r * 0.12, r * 1.8, r * 0.38, r * 0.17);
      ctx.fill();
      stroke();
      ctx.fillStyle = '#f8b326';
      ctx.beginPath();
      ctx.moveTo(-r * 0.86, r * 0.02);
      ctx.lineTo(r * 0.8, r * 0.02);
      ctx.lineTo(r * 0.72, r * 0.32);
      ctx.lineTo(r * 0.3, r * 0.15);
      ctx.lineTo(-r * 0.2, r * 0.34);
      ctx.lineTo(-r * 0.62, r * 0.15);
      ctx.closePath();
      ctx.fill();
      stroke();
      ctx.fillStyle = '#79c043';
      ctx.beginPath();
      ctx.roundRect(-r * 0.95, -r * 0.1, r * 1.9, r * 0.22, r * 0.11);
      ctx.fill();
      stroke();
      ctx.fillStyle = '#e2a35c';
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.1, r * 0.85, r * 0.56, 0, Math.PI, 0);
      ctx.fill();
      stroke();
      ctx.fillStyle = '#f8e6b8';
      for (const [sx, sy, a] of [
        [-0.4, -0.4, -0.5],
        [0, -0.52, 0],
        [0.36, -0.38, 0.5],
        [-0.15, -0.34, -0.2],
        [0.2, -0.28, 0.3],
      ]) {
        ctx.beginPath();
        ctx.ellipse(sx * r, sy * r, r * 0.09, r * 0.045, a, 0, 7);
        ctx.fill();
      }
    } else if (type === 'fries') {
      const cols = ['#f6cf5a', '#e8b23a', '#f9d977'];
      for (let i = 0; i < 7; i++) {
        ctx.save();
        ctx.translate(-r * 0.42 + i * r * 0.14, -r * 0.42);
        ctx.rotate((i - 3) * 0.09);
        ctx.fillStyle = cols[i % 3];
        ctx.beginPath();
        ctx.roundRect(-r * 0.075, -r * 0.36, r * 0.15, r * 0.86, r * 0.06);
        ctx.fill();
        stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#d22f1e';
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.14);
      ctx.lineTo(r * 0.62, -r * 0.14);
      ctx.lineTo(r * 0.46, r * 0.78);
      ctx.lineTo(-r * 0.46, r * 0.78);
      ctx.closePath();
      ctx.fill();
      stroke();
      ctx.fillStyle = '#f6ecd6';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.16, r * 0.28, r * 0.2, -0.1, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#d22f1e';
      ctx.font = `900 ${r * 0.26}px Arial Black, Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('U', 0, r * 0.17);
    } else if (type === 'cola') {
      ctx.save();
      ctx.rotate(-0.12);
      ctx.strokeStyle = '#c9291b';
      ctx.lineWidth = r * 0.13;
      ctx.beginPath();
      ctx.moveTo(r * 0.28, -r * 0.72);
      ctx.lineTo(r * 0.12, -r * 0.2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#d22f1e';
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.34);
      ctx.lineTo(r * 0.5, -r * 0.34);
      ctx.lineTo(r * 0.36, r * 0.8);
      ctx.lineTo(-r * 0.36, r * 0.8);
      ctx.closePath();
      ctx.fill();
      stroke();
      ctx.fillStyle = '#f6ecd6';
      ctx.beginPath();
      ctx.moveTo(-r * 0.46, -r * 0.06);
      ctx.lineTo(r * 0.46, -r * 0.06);
      ctx.lineTo(r * 0.42, r * 0.26);
      ctx.lineTo(-r * 0.42, r * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c9291b';
      ctx.font = `900 ${r * 0.3}px Arial Black, Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('U', 0, r * 0.11);
      ctx.fillStyle = '#f4efe4';
      ctx.beginPath();
      ctx.roundRect(-r * 0.56, -r * 0.52, r * 1.12, r * 0.2, r * 0.09);
      ctx.fill();
      stroke();
    } else if (type === 'pizza') {
      ctx.fillStyle = '#d99a52';
      ctx.beginPath();
      ctx.arc(0, r * 0.55, r * 0.86, Math.PI * 1.18, Math.PI * 1.82);
      ctx.lineTo(0, -r * 0.85);
      ctx.closePath();
      ctx.fill();
      stroke();
      ctx.fillStyle = '#f3c64b';
      ctx.beginPath();
      ctx.arc(0, r * 0.5, r * 0.74, Math.PI * 1.2, Math.PI * 1.8);
      ctx.lineTo(0, -r * 0.68);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c62a1d';
      for (const [px, py] of [
        [-0.2, -0.1],
        [0.16, 0.1],
        [-0.05, 0.42],
        [0.24, -0.32],
      ]) {
        ctx.beginPath();
        ctx.arc(px * r, py * r, r * 0.12, 0, 7);
        ctx.fill();
      }
    } else {
      ctx.lineWidth = r * 0.36;
      ctx.strokeStyle = '#b9792f';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, 7);
      ctx.stroke();
      ctx.lineWidth = r * 0.24;
      ctx.strokeStyle = '#e3a651';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, 7);
      ctx.stroke();
      ctx.lineWidth = r * 0.05;
      ctx.strokeStyle = 'rgba(90, 50, 15, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, 7);
      ctx.stroke();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const b of balls) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      drawFood(b.type, b.r);
      ctx.restore();
    }
  }

  function frame(now) {
    if (!visible) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000 || 0.016, 0.033);
    last = now;
    if (!reduceMotion) {
      if (spawnCount < MAX_BALLS) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = 0.5;
          spawn();
        }
      }
      step(dt);
    }
    draw();
  }

  function start() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // Pointer: moving over the food pushes it about. Dragging pushes harder.
  function local(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  canvas.addEventListener('pointerdown', (e) => {
    pointer.down = true;
    pointer.active = true;
    const p = local(e);
    pointer.x = p.x;
    pointer.y = p.y;
    canvas.classList.add('grabbing');
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = local(e);
    if (pointer.active || e.pointerType === 'mouse') {
      const strength = pointer.down ? 1.7 : 0.95;
      const reach = R * 0.9 + 46;
      for (const b of balls) {
        const dx = b.x - p.x;
        const dy = b.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d > reach || d < 0.001) continue;
        const f = 1 - d / reach;
        b.vx += (dx / d) * 1000 * f * strength;
        b.vy += (dy / d) * 760 * f * strength - 260 * f * strength;
        b.angVel += (dx / d) * 5 * f;
        wake(b);
      }
    }
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.active = true;
  });
  function endPointer() {
    pointer.down = false;
    pointer.active = false;
    canvas.classList.remove('grabbing');
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('pointerleave', () => {
    if (!pointer.down) pointer.active = false;
  });

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) {
        resize();
        start();
      }
    },
    { threshold: 0.25 }
  );
  io.observe(footer);

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      resize();
      // Keep food inside the new width.
      for (const b of balls) {
        b.x = clamp(b.x, b.r, Math.max(b.r, W - b.r));
        if (b.y > floorY - b.r) b.y = floorY - b.r;
      }
      if (visible && !raf) start();
    }, 150);
  });

  resize();
  if (reduceMotion) {
    // Still show a few pieces resting on the ground, without motion.
    for (let i = 0; i < 6; i++) {
      spawn();
      balls[balls.length - 1].y = floorY - R;
      balls[balls.length - 1].x = W * (0.15 + i * 0.14);
      balls[balls.length - 1].sleeping = true;
    }
    draw();
  }
}
