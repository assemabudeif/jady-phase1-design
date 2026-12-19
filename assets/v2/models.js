// Procedural, physically-based product models for JADY. Works with three r170.
export function makeModels(THREE, opts = {}) {
  const SERIF = opts.serif || 'Gelasio, "Crimson Text", serif';
  const SANS = opts.sans || 'Inter, sans-serif';
  const V2 = (x, y) => new THREE.Vector2(x, y);
  const lathe = (pts, seg = 128) => new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), seg);
  // smooth profile: body radius r, height h, bottom fillet f, shoulder to neck rn at hs..hn
  function profile(r, h, f, rn, hs, hn, top) {
    const p = [[0, 0]];
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI / 2; p.push([r - f + Math.cos(a) * f, f + Math.sin(a) * f]); }
    p.push([r, h]);
    for (let i = 1; i <= 14; i++) { const t = i / 14, e = 1 - Math.pow(1 - t, 2.2); p.push([r + (rn - r) * (t < .999 ? Math.sin(t * Math.PI / 2) ** 1.6 : 1), h + (hs - h) * e]); }
    p.push([rn, hn]); if (top) p.push([rn * 0.6, hn], [0, hn]);
    return p;
  }
  const mats = {
    glass: (tint = '#ffffff', att = '#ffffff', ad = 3) => new THREE.MeshPhysicalMaterial({ color: tint, metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.35, ior: 1.5, attenuationColor: new THREE.Color(att), attenuationDistance: ad, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1, envMapIntensity: 1.25 }),
    frost: (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.2, envMapIntensity: 0.9 }),
    gloss: (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1 }),
    metal: (c, r = 0.22) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, metalness: 1, clearcoat: 0.6, envMapIntensity: 1.3 }),
    rubber: (c = '#1c1a17') => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, metalness: 0, sheen: 0.4, sheenRoughness: 0.6, sheenColor: new THREE.Color('#444') }),
    liquid: (c, op = 1) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.08, transmission: 0.55, thickness: 1, ior: 1.38, attenuationColor: new THREE.Color(c), attenuationDistance: 0.6, envMapIntensity: 0.8 }),
  };
  function labelTex(p, w = 2048, h = 1024, style = 'paper') {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    if (style === 'paper') { g.fillStyle = p.paper || '#F7F3EA'; g.fillRect(0, 0, w, h); const n = g.createLinearGradient(0, 0, w, 0); n.addColorStop(0, 'rgba(0,0,0,.05)'); n.addColorStop(.5, 'rgba(255,255,255,0)'); n.addColorStop(1, 'rgba(0,0,0,.05)'); g.fillStyle = n; g.fillRect(0, 0, w, h); }
    const ink = p.ink || '#2a2622', acc = p.lb;
    g.textAlign = 'center';
    g.fillStyle = acc; g.fillRect(w * .36, h * .14, w * .28, 4);
    g.font = `500 ${h * .062}px ${SANS}`; g.letterSpacing = `${h * .02}px`; g.fillStyle = acc; g.fillText(p.b.toUpperCase(), w / 2, h * .27);
    g.letterSpacing = '0px';
    const words = p.n.replace(/ (Serum|Cream|Cleanser|Shampoo|Water|Baume)/, '\n$1').split('\n');
    g.fillStyle = ink; let fs = h * (words[0].length > 16 ? .1 : .13); g.font = `400 ${fs}px ${SERIF}`;
    while (g.measureText(words[0]).width > w * .44 && fs > 30) { fs -= 4; g.font = `400 ${fs}px ${SERIF}`; }
    words.forEach((t, i) => g.fillText(t, w / 2, h * .46 + i * fs * 1.12));
    g.font = `400 ${h * .045}px ${SANS}`; g.fillStyle = ink; g.globalAlpha = .7; g.letterSpacing = `${h * .012}px`;
    g.fillText((p.sub || '').toUpperCase(), w / 2, h * .72); g.fillText(p.sz.toUpperCase(), w / 2, h * .86); g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function wrap(r, y0, y1, tex, arc = Math.PI * 0.95, mat = {}) {
    const geo = new THREE.CylinderGeometry(r, r, y1 - y0, 128, 1, true, -arc / 2, arc);
    const m = new THREE.MeshPhysicalMaterial(Object.assign({ map: tex, transparent: true, roughness: 0.55, metalness: 0, side: THREE.FrontSide, envMapIntensity: .6 }, mat));
    const mesh = new THREE.Mesh(geo, m); mesh.position.y = (y0 + y1) / 2; return mesh;
  }
  const M = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; return x; };

  function build(p) {
    const G = new THREE.Group(), ty = p.id === 18 ? 'can' : p.ty;
    const capMetal = mats.metal(p.metalCap || '#C9B48A', 0.25);
    if (ty === 'drop') {
      const body = profile(.42, 1.2, .07, .15, 1.42, 1.52, false);
      G.add(M(lathe(body), mats.glass(p.g, p.att || p.g, p.ad || 1.6)));
      G.add(M(lathe(profile(.39, 1.0, .05, .39, 1.0, 1.0, true)), mats.liquid(p.liq || p.g)));
      G.add(wrap(.425, .18, 1.0, labelTex(p, 2048, 1024, 'paper'), Math.PI * .92));
      G.add(M(new THREE.CylinderGeometry(.2, .2, .26, 96), p.capBlack ? mats.gloss('#1d1b18') : capMetal).translateY(1.62));
      G.add(M(new THREE.CylinderGeometry(.205, .205, .02, 96), capMetal).translateY(1.5));
      const bulb = [[.155, 1.74], [.15, 1.8], [.14, 1.86], [.135, 1.95]]; for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; bulb.push([.135 * Math.cos(a), 1.95 + .15 * Math.sin(a)]); }
      G.add(M(lathe(bulb), mats.rubber(p.c)));
    } else if (ty === 'pump') {
      const body = profile(.52, 2.0, .1, .2, 2.18, 2.26, true);
      G.add(M(lathe(body), p.clear ? mats.glass(p.g, p.g, 2) : mats.frost(p.g)));
      if (p.clear) G.add(M(lathe(profile(.48, 1.7, .08, .48, 1.7, 1.7, true)), mats.liquid(p.liq || p.g)));
      G.add(wrap(.523, .35, 1.75, labelTex(p, 2048, 1024, p.clear ? 'paper' : 'print'), Math.PI * .9));
      G.add(M(new THREE.CylinderGeometry(.25, .25, .2, 96), mats.gloss(p.c)).translateY(2.34));
      G.add(M(new THREE.CylinderGeometry(.06, .06, .16, 48), mats.gloss(p.c)).translateY(2.52));
      const head = M(new THREE.CylinderGeometry(.2, .2, .16, 64), mats.gloss(p.c)); head.position.y = 2.66; G.add(head);
      const noz = M(new THREE.CylinderGeometry(.055, .055, .42, 32), mats.gloss(p.c)); noz.rotation.z = Math.PI / 2; noz.position.set(.32, 2.68, 0); G.add(noz);
    } else if (ty === 'tube') {
      const pts = profile(.4, 1.6, .02, .4, 1.6, 1.6, false); const g = lathe(pts.map(q => [q[0], q[1] + .38]), 128);
      const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const t = Math.min(1, Math.max(0, (y - 1.1) / .88)); const e = t * t * (3 - 2 * t); pos.setX(i, pos.getX(i) * (1 + .32 * e)); pos.setZ(i, pos.getZ(i) * (1 - .955 * e)); } g.computeVertexNormals();
      G.add(M(g, mats.frost(p.g)));
      const seal = M(new THREE.BoxGeometry(1.06, .16, .035), mats.frost(p.g)); seal.position.y = 2.02; G.add(seal);
      for (let i = 0; i < 9; i++) { const r = M(new THREE.BoxGeometry(1.04, .006, .04), mats.frost('#d8d2c6')); r.position.y = 1.96 + i * .014; G.add(r); }
      const tex = labelTex(p, 2048, 1024, 'print'); const lw = wrap(.403, .55, 1.25, tex, Math.PI * .9); G.add(lw);
      G.add(M(lathe(profile(.3, .38, .04, .3, .38, .38, true)), mats.gloss(p.c)));
      G.add(M(new THREE.CylinderGeometry(.16, .3, .06, 64), mats.gloss(p.c)).translateY(.41));
    } else if (ty === 'jar') {
      G.add(M(lathe(profile(.9, .78, .08, .9, .78, .8, true)), mats.gloss(p.g)));
      G.add(wrap(.903, .12, .7, labelTex(p, 2048, 600, 'print'), Math.PI * .8));
      G.add(M(lathe(profile(.93, .34, .05, .9, .4, .4, true).map(q => [q[0], q[1] + .78])), p.metalLid ? capMetal : mats.gloss(p.c)));
    } else if (ty === 'spray' || ty === 'bottle') {
      const clear = ty === 'spray' || p.clear;
      const body = ty === 'spray' ? profile(.46, 1.45, .12, .18, 1.62, 1.7, false) : profile(.48, 1.85, .1, .3, 1.95, 2.0, true);
      G.add(M(lathe(body), clear ? mats.glass(p.g, p.att || p.g, p.ad || 1.2) : mats.frost(p.g)));
      if (clear) G.add(M(lathe(profile(.42, ty === 'spray' ? 1.3 : 1.6, .1, .42, 1.3, 1.3, true)), mats.liquid(p.liq || p.g)));
      G.add(wrap(ty === 'spray' ? .462 : .483, .3, ty === 'spray' ? 1.15 : 1.5, labelTex(p, 2048, 1024, clear ? 'paper' : 'print'), Math.PI * .85));
      if (ty === 'spray') {
        G.add(M(new THREE.CylinderGeometry(.2, .2, .14, 64), capMetal).translateY(1.75));
        G.add(M(new THREE.CylinderGeometry(.13, .15, .26, 64), mats.gloss('#f4efe6')).translateY(1.95));
        G.add(M(new THREE.CylinderGeometry(.045, .045, .1, 24), mats.gloss('#2a2622')).rotateZ(Math.PI/2).translateY(-.12).translateX(2.0));
      } else {
        G.add(M(new THREE.CylinderGeometry(.36, .36, .36, 96), mats.gloss(p.c)).translateY(2.18));
        G.add(M(new THREE.CylinderGeometry(.34, .36, .02, 96), mats.gloss(p.c)).translateY(2.37));
      }
    } else if (ty === 'can') {
      G.add(M(lathe(profile(.4, 1.75, .06, .26, 1.92, 1.98, true)), mats.metal('#F1EEE8', 0.32)));
      G.add(wrap(.402, .25, 1.6, labelTex(p, 2048, 1024, 'print'), Math.PI * .9));
      G.add(M(new THREE.CylinderGeometry(.41, .41, .5, 96, 1, false), mats.glass('#cfe0ea', '#cfe0ea', 3)).translateY(2.2));
      G.add(M(new THREE.CylinderGeometry(.09, .09, .16, 32), mats.gloss('#fff')).translateY(2.05));
    }
    G.userData.h = new THREE.Box3().setFromObject(G).getSize(new THREE.Vector3()).y;
    return G;
  }
  // ---- environment pieces for still-life scenes ----
  function travertine(w = 1024, h = 1024, base = '#E4D6BE') {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${150 + rnd() * 40},${130 + rnd() * 30},${100 + rnd() * 30},${.05 + rnd() * .08})`; const y = rnd() * h; g.fillRect(0, y, w, 1 + rnd() * 6); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,95,60,${rnd() * .18})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 9, .5 + rnd() * 1.6, 0, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function plaster(w = 512, h = 512, base = '#D9C6A6') {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h);
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 4000; i++) { const v = rnd() > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${rnd() * .05})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 6); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function leafGobo(seed = 3, w = 1024) {
    const c = document.createElement('canvas'); c.width = c.height = w; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, w);
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.filter = 'blur(6px)'; g.fillStyle = '#000'; g.strokeStyle = '#000';
    for (let b = 0; b < 3; b++) {
      let x = rnd() * w * .6, y = rnd() * w * .3, a = .6 + rnd() * .8; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y);
      for (let i = 0; i < 16; i++) { const nx = x + Math.cos(a) * 46, ny = y + Math.sin(a) * 46; g.lineTo(nx, ny);
        for (const sd of [-1, 1]) { g.save(); g.translate(nx, ny); g.rotate(a + sd * (0.6 + rnd() * .3)); g.beginPath(); g.ellipse(48, 0, 50, 10, 0, 0, 7); g.fill(); g.restore(); }
        x = nx; y = ny; a += (rnd() - .5) * .3; }
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function sprig(seed = 5) {
    const G = new THREE.Group(); let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(.09, .32, 0, .62); leafShape.quadraticCurveTo(-.09, .32, 0, 0);
    const lg = new THREE.ShapeGeometry(leafShape, 16); const lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) { const y = lp.getY(i), x = lp.getX(i); lp.setZ(i, -Math.abs(x) * 0.6 + Math.sin(y * 4) * .02); } lg.computeVertexNormals();
    const top = new THREE.MeshPhysicalMaterial({ color: '#56603a', roughness: .5, side: THREE.DoubleSide, sheen: .5, sheenColor: new THREE.Color('#9aa37c') });
    const under = new THREE.MeshPhysicalMaterial({ color: '#9da283', roughness: .7, side: THREE.DoubleSide });
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.8, .02, .15), new THREE.Vector3(1.6, .03, -.05), new THREE.Vector3(2.4, .02, .1)]);
    G.add(M(new THREE.TubeGeometry(curve, 40, .018, 8), new THREE.MeshStandardMaterial({ color: '#6b5a3e', roughness: .8 })));
    for (let i = 1; i < 15; i++) { const t = i / 15, pt = curve.getPoint(t); const l = M(lg, rnd() > .4 ? top : under); l.position.copy(pt); l.rotation.set(-Math.PI / 2 + (rnd() - .5) * .5, 0, (i % 2 ? 1 : -1) * (0.9 + rnd() * .4) - Math.PI / 2 * 0 + (i % 2 ? -1.2 : 1.2)); l.rotation.z = (i % 2 ? -1 : 1) * (0.7 + rnd() * .5) + Math.atan2(0, 1) - Math.PI / 2; l.scale.setScalar(.8 + rnd() * .4 - t * .3); G.add(l); }
    return G;
  }
  return { build, travertine, plaster, leafGobo, sprig, mats };
}
