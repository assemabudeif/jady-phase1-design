/* JADY v2 — three.js scenes.
   Mounts on: [data-3d="hero"]   arch + drifting light motes, sun/moon follows Dubai light
              [data-3d="ambient"] quieter arch scene for split panels
              [data-3d="bottle"] product bottle, drag to turn (data-glass, data-cap)
   Each mount keeps its fallback markup until WebGL is confirmed, renders one still
   frame under prefers-reduced-motion, and pauses while off screen. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const LIGHTS = {
  morning: { sun: 0xF6E7C4, glow: 0xF3E4C8, sunY: 2.6, mote: 0xF1E3C2, arch: 0xC9B48A, amb: 0.9 },
  maghrib: { sun: 0xF3C98B, glow: 0xE9B98A, sunY: 0.9, mote: 0xF3C98B, arch: 0xD9A86A, amb: 0.75 },
  night:   { sun: 0xEADDC2, glow: 0x8C9472, sunY: 2.9, mote: 0xD8C08F, arch: 0xB7BB9E, amb: 0.45 }
};
const currentLight = () => document.documentElement.getAttribute('data-light') || 'morning';

function makeRenderer(el) {
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { return null; }
  if (!r.getContext()) return null;
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.domElement.setAttribute('aria-hidden', 'true');
  el.appendChild(r.domElement);
  return r;
}

/* the house arch: an ogee-pointed arch, drawn as a thin tube */
function archCurve(w, h, peak) {
  const V = (x, y) => new THREE.Vector3(x, y, 0);
  const p = new THREE.CurvePath();
  p.add(new THREE.LineCurve3(V(-w, 0), V(-w, h)));
  p.add(new THREE.CubicBezierCurve3(V(-w, h), V(-w, h + peak * 0.45), V(-w * 0.06, h + peak * 0.66), V(0, h + peak)));
  p.add(new THREE.CubicBezierCurve3(V(0, h + peak), V(w * 0.06, h + peak * 0.66), V(w, h + peak * 0.45), V(w, h)));
  p.add(new THREE.LineCurve3(V(w, h), V(w, 0)));
  return p;
}

function loop(el, renderer, frame) {
  let visible = true, raf = 0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduceMQ.matches) start(); });
  io.observe(el);
  function tick(t) { if (!el.isConnected) { renderer.dispose(); io.disconnect(); return; } frame(t); if (visible && !reduceMQ.matches) raf = requestAnimationFrame(tick); else raf = 0; }
  function start() { if (!raf) raf = requestAnimationFrame(tick); }
  reduceMQ.addEventListener?.('change', () => { if (!reduceMQ.matches) start(); else frame(0); });
  if (reduceMQ.matches) frame(0); else start();
}

function mountArch(el, quiet) {
  const renderer = makeRenderer(el); if (!renderer) return;
  el.classList.add('live');
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  cam.position.set(0, 2.2, 11);

  const group = new THREE.Group(); scene.add(group);
  const archMat = new THREE.MeshBasicMaterial({ color: 0xC9B48A, transparent: true, opacity: quiet ? 0.45 : 0.7 });
  const outer = new THREE.Mesh(new THREE.TubeGeometry(archCurve(3.2, 3.4, 2.6), 240, 0.018, 8, false), archMat);
  const inner = new THREE.Mesh(new THREE.TubeGeometry(archCurve(2.75, 3.1, 2.3), 240, 0.009, 8, false), archMat.clone());
  inner.material.opacity *= 0.6;
  outer.position.y = inner.position.y = -3.4;
  group.add(outer, inner);

  // sun / moon: soft sprite
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 128;
  const g = cvs.getContext('2d'); const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.35, 'rgba(255,255,255,.55)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(cvs);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xF6E7C4, transparent: true, depthWrite: false, opacity: 0.85 }));
  sun.scale.setScalar(quiet ? 2.2 : 3); group.add(sun);

  // drifting light motes
  const COUNT = quiet ? 220 : 520;
  const pos = new Float32Array(COUNT * 3), spd = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) { pos[i*3] = (Math.random() - .5) * 14; pos[i*3+1] = (Math.random() - .5) * 9; pos[i*3+2] = (Math.random() - .5) * 6; spd[i] = 0.06 + Math.random() * 0.18; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(pg, new THREE.PointsMaterial({ map: glowTex, size: 0.09, color: 0xF1E3C2, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(motes);

  const target = { sunY: 2.6 };
  function applyLight(m) {
    const L = LIGHTS[m] || LIGHTS.morning;
    sun.material.color.set(L.sun); motes.material.color.set(L.mote); archMat.color.set(L.arch); inner.material.color.set(L.arch);
    target.sunY = L.sunY; motes.material.opacity = L.amb;
    if (reduceMQ.matches) { sun.position.y = L.sunY; renderer.render(scene, cam); }
  }
  applyLight(currentLight()); sun.position.set(0, target.sunY, -0.5);
  addEventListener('jady:light', e => applyLight(e.detail));

  // place the arch away from the text column
  const rtl = document.documentElement.dir === 'rtl';
  function size() {
    const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const wide = w > 760; group.position.x = quiet ? 0 : (wide ? (rtl ? -3.4 : 3.4) : 0); group.scale.setScalar(wide || quiet ? 1 : 0.8);
  }
  new ResizeObserver(size).observe(el); size();

  const mouse = { x: 0, y: 0 };
  if (!quiet) addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });

  let last = 0;
  loop(el, renderer, t => {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    const p = pg.attributes.position.array;
    for (let i = 0; i < COUNT; i++) { p[i*3+1] += spd[i] * dt; p[i*3] += Math.sin(t / 2400 + i) * 0.0015; if (p[i*3+1] > 4.6) p[i*3+1] = -4.6; }
    pg.attributes.position.needsUpdate = true;
    sun.position.y += (target.sunY - sun.position.y) * 0.03;
    const breathe = 1 + Math.sin(t / 1800) * 0.04; sun.scale.setScalar((quiet ? 2.2 : 3) * breathe);
    cam.position.x += (mouse.x * 0.8 - cam.position.x) * 0.04; cam.position.y += (2.2 - mouse.y * 0.5 - cam.position.y) * 0.04;
    cam.lookAt(0, 0.6, 0);
    group.rotation.y = Math.sin(t / 6000) * 0.08;
    renderer.render(scene, cam);
  });
}

/* product bottle: lathe body, satin cap, printed label */
function mountBottle(el) {
  const renderer = makeRenderer(el); if (!renderer) return;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const glass = new THREE.Color(el.dataset.glass || '#DDE3E2'), capC = new THREE.Color(el.dataset.cap || '#1F2A2E');

  const prof = [];
  const R = 0.62, H = 2.1;
  prof.push(new THREE.Vector2(0, 0), new THREE.Vector2(R * 0.92, 0), new THREE.Vector2(R, 0.08));
  for (let i = 0; i <= 10; i++) prof.push(new THREE.Vector2(R, 0.08 + (H - 0.5) * i / 10));
  prof.push(new THREE.Vector2(R * 0.97, H - 0.3), new THREE.Vector2(R * 0.8, H - 0.12), new THREE.Vector2(R * 0.42, H - 0.02), new THREE.Vector2(R * 0.4, H + 0.12), new THREE.Vector2(0, H + 0.12));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), new THREE.MeshPhysicalMaterial({ color: glass, roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.3 }));
  body.castShadow = true;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.62, 64), new THREE.MeshStandardMaterial({ color: capC, roughness: 0.35, metalness: 0.25 }));
  cap.position.y = H + 0.42; cap.castShadow = true;

  const lc = document.createElement('canvas'); lc.width = 512; lc.height = 256; const g = lc.getContext('2d');
  g.fillStyle = '#FBF8F1'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#343B22'; g.textAlign = 'center';
  g.font = '400 64px "Bodoni Moda", Didot, serif'; g.fillText('J A D Y', 256, 120);
  g.font = '300 22px Jost, sans-serif'; g.fillStyle = '#5F594D'; g.fillText(el.dataset.label || 'SAMPLE', 256, 170);
  const tex = new THREE.CanvasTexture(lc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const label = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, 0.75, 96, 1, true, -Math.PI * 0.42, Math.PI * 0.84), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  label.position.y = 0.95;

  const obj = new THREE.Group(); obj.add(body, cap, label); scene.add(obj);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.22 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const key = new THREE.DirectionalLight(0xfff4e2, 2.2); key.position.set(-2.5, 8, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 8; scene.add(key);
  scene.add(new THREE.DirectionalLight(0xffffff, 1.1).translateX(5).translateY(4).translateZ(-5));

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.target.set(0, 1.25, 0); ctl.enableZoom = false; ctl.enablePan = false; ctl.enableDamping = true;
  ctl.autoRotate = !reduceMQ.matches; ctl.autoRotateSpeed = 1.4; ctl.minPolarAngle = 1.05; ctl.maxPolarAngle = 1.62;
  renderer.domElement.setAttribute('aria-hidden', 'true'); renderer.domElement.style.cursor = 'grab';
  function size() { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const d = 8.2 / Math.min(1, cam.aspect * 1.2); cam.position.set(0, 1.9, d); ctl.update(); }
  new ResizeObserver(size).observe(el); size();
  el.classList.add('live');
  const t0 = performance.now(); obj.position.y = -0.4; obj.rotation.y = -1.4;
  loop(el, renderer, t => {
    if (!reduceMQ.matches) { const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3); obj.position.y = -0.4 * (1 - e); obj.rotation.y = -1.4 * (1 - e); }
    else { obj.position.y = 0; obj.rotation.y = 0; }
    ctl.update(); renderer.render(scene, cam);
  });
}

function mountAll() {
  document.querySelectorAll('[data-3d]').forEach(el => {
    if (el.dataset.on) return; el.dataset.on = '1';
    const k = el.dataset['3d'];
    try { if (k === 'hero') mountArch(el, false); else if (k === 'ambient') mountArch(el, true); else if (k === 'bottle') mountBottle(el); }
    catch (e) { console.warn('JADY 3D fallback:', e); }
  });
}
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(mountAll, mountAll);
window.JADY3D = { mountAll };
