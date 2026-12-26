/* JADY v3 — three.js background: the brand arc ("Fluid Motion").
   Mounts on [data-3d="ambient"]. Solid and outlined arcs drift slowly behind page titles and split panels.
   Renders one still frame under prefers-reduced-motion and pauses while off screen.
   Without WebGL the panel gradient stays as the fallback. */
import * as THREE from 'three';

const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
/* arc colours per light: official Sand and Caramel, dimmed at night */
const LIGHTS = {
  morning: { hi: 0xF6E3CB, lo: 0xD3A57C, line: 0xC59061, solid: 0.75, stroke: 0.6 },
  maghrib: { hi: 0xF3D9B8, lo: 0xC59061, line: 0xA06A3C, solid: 0.7, stroke: 0.55 },
  night:   { hi: 0x8A6A52, lo: 0x5E463B, line: 0xC59061, solid: 0.22, stroke: 0.25 }
};
const currentLight = () => document.documentElement.getAttribute('data-light') || 'morning';

/* the arc exactly as drawn in the logo, centred on the origin, 2 units wide */
function arcShape() {
  const P = [187.28,85.86, 177.34,93.63,171.17,104.85,166.07,116.37, 182.01,100.59,202.88,93.63,225.06,99.32, 236.25,102.34,245.43,108.16,253.76,116.12, 247.31,101.73,239.71,87.93,225.27,81.35, 220.28,79.08,215.04,77.96,209.87,77.96, 201.84,77.96,193.94,80.65,187.28,85.86];
  const x = v => (v - 209.9) / 43.85, y = v => (97.2 - v) / 43.85;
  const s = new THREE.Shape(); s.moveTo(x(P[0]), y(P[1]));
  for (let i = 2; i < P.length; i += 6) s.bezierCurveTo(x(P[i]), y(P[i+1]), x(P[i+2]), y(P[i+3]), x(P[i+4]), y(P[i+5]));
  return s;
}

function mountArcs(el) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return; }
  if (!renderer.getContext()) return;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  el.appendChild(renderer.domElement); el.classList.add('live');

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 60); cam.position.z = 10;
  const shape = arcShape(), fill = new THREE.ShapeGeometry(shape, 32), pts = shape.getPoints(48);
  const stroke = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(p.x, p.y, 0)));
  const solidMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const lineMat = new THREE.LineBasicMaterial({ transparent: true });
  const colours = new THREE.BufferAttribute(new Float32Array(fill.attributes.position.count * 3), 3); fill.setAttribute('color', colours);

  /* fx, fy: place in the frame (−1…1), s: size, r: resting angle. Kept to the edges so titles stay clear. */
  const ARCS = [
    { k: 'solid', fx: -0.86, fy: -0.62, s: 2.5, r: 0.12 }, { k: 'solid', fx: 0.95, fy: 0.34, s: 1.7, r: -1.05 },
    { k: 'line', fx: -0.98, fy: 0.5, s: 1.9, r: 1.0 }, { k: 'line', fx: 0.9, fy: -0.1, s: 2.3, r: 2.2 }, { k: 'line', fx: 0.96, fy: -0.02, s: 1.9, r: 2.3 }
  ].map((a, i) => {
    if (document.documentElement.dir !== 'rtl') { a.fx = -a.fx; a.r = -a.r; }   // solid arc sits opposite the text start
    const o = a.k === 'solid' ? new THREE.Mesh(fill, solidMat) : new THREE.LineLoop(stroke, lineMat);
    o.scale.setScalar(a.s); o.position.z = -i * 0.3; o.renderOrder = i; scene.add(o); return Object.assign(a, { o, i });
  });

  function applyLight(m) {
    const L = LIGHTS[m] || LIGHTS.morning, hi = new THREE.Color(L.hi), lo = new THREE.Color(L.lo), c = new THREE.Color(), p = fill.attributes.position;
    for (let i = 0; i < p.count; i++) { c.copy(lo).lerp(hi, (p.getY(i) + 0.44) / 0.88); colours.setXYZ(i, c.r, c.g, c.b); }
    colours.needsUpdate = true; solidMat.opacity = L.solid; lineMat.color.set(L.line); lineMat.opacity = L.stroke;
    if (reduceMQ.matches) draw(0);
  }
  let hw = 1, hh = 1;
  function draw(t) {
    ARCS.forEach(({ o, fx, fy, s, r, i }) => {
      o.position.x = fx * hw + Math.sin(t / 5200 + i * 1.7) * 0.12; o.position.y = fy * hh + Math.cos(t / 4600 + i * 2.1) * 0.14;
      o.scale.setScalar(s * Math.min(1, Math.max(0.5, hw / 3.4)));
      o.rotation.z = r + Math.sin(t / 7000 + i) * 0.14;
    });
    renderer.render(scene, cam);
  }
  function size() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    hh = Math.tan(cam.fov * Math.PI / 360) * cam.position.z; hw = hh * cam.aspect; draw(0);
  }
  let visible = true, raf = 0;
  const tick = t => { if (!el.isConnected) { renderer.dispose(); return; } draw(t); raf = visible && !reduceMQ.matches ? requestAnimationFrame(tick) : 0; };
  const start = () => { if (!raf && !reduceMQ.matches) raf = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(el);
  reduceMQ.addEventListener?.('change', start);
  addEventListener('jady:light', e => applyLight(e.detail));
  applyLight(currentLight()); new ResizeObserver(size).observe(el); size(); start();
}

function mountAll() {
  document.querySelectorAll('[data-3d="ambient"]').forEach(el => {
    if (el.dataset.on) return; el.dataset.on = '1';
    try { mountArcs(el); } catch (e) { console.warn('JADY 3D fallback:', e); }
  });
}
mountAll();
window.JADY3D = { mountAll };
