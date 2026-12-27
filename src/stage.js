// Small helpers to set up 3D stages and to render thumbnail images of food.
import * as THREE from 'three';

let shadowTex = null;

export function shadowTexture() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
}

// A soft dark disc under the food. Cheap and it makes food feel grounded.
export function contactShadow(size = 3.2, opacity = 0.55, y = 0.01) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({
      map: shadowTexture(),
      transparent: true,
      opacity,
      depthWrite: false,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.renderOrder = -1;
  return m;
}

export function addLights(scene) {
  scene.add(new THREE.HemisphereLight(0xfff3e0, 0x3a2418, 1.15));
  const key = new THREE.DirectionalLight(0xfff1d6, 2.4);
  key.position.set(3, 6, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc98a, 1.1);
  rim.position.set(-4, 3, -3);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xbfd8ff, 0.55);
  fill.position.set(0, 2, 6);
  scene.add(fill);
}

// One renderer per canvas. It renders only while the canvas is on screen.
export function createStage(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure || 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov || 32, 1, 0.1, 60);
  const pos = opts.pos || [0, 1.6, 7];
  camera.position.set(pos[0], pos[1], pos[2]);
  const look = opts.look || [0, 1, 0];
  camera.lookAt(look[0], look[1], look[2]);
  addLights(scene);

  let visible = false;
  let running = false;
  let raf = 0;
  let last = performance.now();
  const clock = { t: 0, dt: 0 };
  let update = opts.update || (() => {});

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // On tall, narrow screens, pull the camera back so the food still fits.
    camera.updateProjectionMatrix();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    clock.dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock.t += clock.dt;
    update(clock, camera);
    renderer.render(scene, camera);
  }

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      const shouldRun = visible && !document.hidden;
      if (shouldRun && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    },
    { rootMargin: '80px' }
  );
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!document.hidden && visible && !running) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  });

  // Render one frame right away, even before the observer fires.
  resize();
  update(clock, camera);
  renderer.render(scene, camera);

  return {
    renderer,
    scene,
    camera,
    clock,
    resize,
    setUpdate(fn) {
      update = fn;
    },
  };
}

// Renders any builder into a square PNG data URL. One shared hidden renderer.
let thumbRenderer = null;
let thumbScene = null;
let thumbCam = null;

export function makeThumb(builder, opts = {}) {
  const size = opts.size || 320;
  if (!thumbRenderer) {
    thumbRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    thumbRenderer.setPixelRatio(1);
    thumbRenderer.outputColorSpace = THREE.SRGBColorSpace;
    thumbRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    thumbRenderer.toneMappingExposure = 1.05;
    thumbRenderer.setClearColor(0x000000, 0);
    thumbScene = new THREE.Scene();
    addLights(thumbScene);
    thumbCam = new THREE.PerspectiveCamera(opts.fov || 30, 1, 0.1, 60);
  }
  thumbRenderer.setSize(size, size, false);

  // Empty the scene, keep the lights.
  for (let i = thumbScene.children.length - 1; i >= 0; i--) {
    const c = thumbScene.children[i];
    if (!c.isLight) thumbScene.remove(c);
  }

  const group = builder();
  const bbox = new THREE.Box3().setFromObject(group);
  const center = bbox.getCenter(new THREE.Vector3());
  const extent = bbox.getSize(new THREE.Vector3());
  const radius = Math.max(extent.x, extent.y, extent.z) * 0.62;
  const dist = radius / Math.tan((thumbCam.fov * Math.PI) / 360) * 1.16;
  const angle = opts.angle ?? 0.42;
  thumbCam.position.set(Math.sin(angle) * dist, center.y + dist * (opts.lift ?? 0.34), Math.cos(angle) * dist);
  thumbCam.lookAt(center.x, center.y - radius * 0.06, center.z);
  thumbScene.add(group);

  thumbRenderer.render(thumbScene, thumbCam);
  const url = thumbRenderer.domElement.toDataURL('image/png');
  thumbScene.remove(group);
  return url;
}

// A little canvas texture helper.
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function seeded(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
