// The 3D layer of the shirt page. Every object sits exactly on its place in the page (1 unit = 1 pixel), so it scrolls with the text.
import { WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, Mesh, Group, MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, SphereGeometry, CylinderGeometry, LatheGeometry, TorusGeometry, BoxGeometry, PlaneGeometry, ExtrudeGeometry, CircleGeometry, Shape, ShapePath, Path, Vector2, Color, DirectionalLight, CanvasTexture, SRGBColorSpace, NoToneMapping, PCFShadowMap, DoubleSide, BackSide } from 'three';
import FONT from './font.json';
const S = window.SHIRT, OR = 0xff5a1f, $ = (i) => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const spring = (x = 0, k = 170, c = 15) => ({ x, v: 0, to: x, k, c, step(d) { const n = Math.ceil(d / 0.008), h = d / n; for (let i = 0; i < n; i++) { this.v += (this.k * (this.to - this.x) - this.c * this.v) * h; this.x += this.v * h; } return this.x; } });

function start() {
  const cv = $('gl'), r = new WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.outputColorSpace = SRGBColorSpace; r.toneMapping = NoToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(11, 1, 100, 30000);
  // ── a photo studio to reflect: dark room, big soft lights, one warm strip ──
  const room = new Scene(), lamp = (w, h, x, y, z, c, i) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  room.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: 0x15151a, side: BackSide })));
  lamp(16, 6, 0, 13, 7, 0xffffff, 11); lamp(3, 15, -13, 2, 8, 0xffffff, 9); lamp(1.6, 14, 13, 1, 5, 0xffffff, 8); lamp(18, 5, 0, -13, 4, 0xff5a1f, 1.5); lamp(5, 1.2, -4, 5, 17, 0xffffff, 3);
  const pm = new PMREMGenerator(r); scene.environment = pm.fromScene(room, 0.025).texture; pm.dispose();
  const sun = new DirectionalLight(0xffffff, 1.45); sun.castShadow = true; sun.shadow.mapSize.set(1024, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 1.2; scene.add(sun, sun.target);

  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  const phys = (o) => new MeshPhysicalMaterial(o), add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };

  // ── eyes ──
  const iris = tex(2048, 1024, (c, w, h) => {
    const g0 = c.createLinearGradient(0, 0, 0, h); g0.addColorStop(0, '#d9d6cf'); g0.addColorStop(0.45, '#fbfaf6'); g0.addColorStop(1, '#d6d2ca'); c.fillStyle = g0; c.fillRect(0, 0, w, h);
    c.translate(w * 0.25, h * 0.5); c.scale(1, 0.8); const R = 196, g = c.createRadialGradient(0, 0, 0, 0, 0, R);
    [[0, '#050302'], [0.4, '#050302'], [0.45, '#4a2a14'], [0.62, '#8f5a2c'], [0.78, '#b87b42'], [0.9, '#5a341b'], [0.97, '#1a0e07'], [1, 'rgba(26,14,7,0)']].forEach(([a, b]) => g.addColorStop(a, b)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    c.lineCap = 'round'; for (let i = 0; i < 260; i++) { const a = i / 260 * 6.283, q = Math.sin(i * 12.9898) * 43758.5 % 1; c.strokeStyle = q > 0 ? 'rgba(255,206,140,.20)' : 'rgba(30,12,2,.28)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45); c.lineTo(Math.cos(a) * R * (0.7 + 0.2 * Math.abs(q)), Math.sin(a) * R * (0.7 + 0.2 * Math.abs(q))); c.stroke(); }
    c.fillStyle = '#030202'; c.beginPath(); c.arc(0, 0, R * 0.44, 0, 7); c.fill();
  });
  const eyeM = phys({ map: iris, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.75 }), lidM = phys({ color: 0x2b2b31, roughness: 0.6, clearcoat: 0.35, clearcoatRoughness: 0.4, side: DoubleSide });
  const ball = new SphereGeometry(1, 64, 48), cap = new SphereGeometry(1.05, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const eyes = [0, 1].map(() => { const g = new Group(), b = add(g, ball, eyeM), t = add(g, cap, lidM), d = add(g, cap, lidM); d.scale.y = -1; const dn = new Group(); g.remove(d); dn.add(d); g.add(dn); scene.add(g); return { g, b, t, dn }; });
  eyes.forEach((e) => { e.t.rotation.order = e.dn.rotation.order = 'ZXY'; e.lt = spring(0, 700, 42); e.lb = spring(0, 700, 42); e.x = e.y = 0; });
  const tilt = spring(0, 160, 18), wide = spring(1, 260, 12);

  // ── the big words, filling with orange from the bottom ──
  const fill = { h: { value: -1e5 }, t: { value: 0 } }, wordM = phys({ color: 0xffffff, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.08, specularIntensity: 0.5, envMapIntensity: 1.1 });
  wordM.onBeforeCompile = (s) => {
    s.uniforms.uH = fill.h; s.uniforms.uT = fill.t;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uH; uniform float uT;').replace('#include <color_fragment>', `#include <color_fragment>
      float lvl = uH + sin(vW.x * .045 + uT * 2.1) * 5. + sin(vW.x * .021 - uT * 1.4) * 4.; float on = smoothstep(.8, -.8, vW.y - lvl); float edge = smoothstep(5., 0., abs(vW.y - lvl)) * on;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .072, .006) + edge * vec3(.14, .18, .04), on);`);
  };
  const words = [], geos = {};
  function glyph(ch) {
    if (geos[ch]) return geos[ch];
    const ag = FONT.ar[ch], sp = new ShapePath(); (ag || FONT.g[ch]).p.forEach(([o, ...a]) => { a = a.map((v) => v / FONT.u); if (o === 'M') sp.moveTo(...a); else if (o === 'L') sp.lineTo(...a); else if (o === 'Q') sp.quadraticCurveTo(...a); else sp.bezierCurveTo(...a); });
    const g = new ExtrudeGeometry(sp.toShapes(false), { depth: 0.17, curveSegments: 9, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.012, bevelOffset: -0.008, bevelSegments: 4 });
    g.translate(ag ? -ag.cx / FONT.u : -FONT.g[ch].w / FONT.u / 2, ag ? -0.27 : -FONT.cap / FONT.u / 2, -0.17); return (geos[ch] = g);
  }
  S.goal.forEach((line, li) => (S.ar ? [line] : [...line]).forEach((ch, ci) => { if (ch === ' ') return; const m = add(scene, glyph(ch), wordM); words.push({ m, li, ci, ch, s: spring(still ? 1 : 0, 120, 13), at: 0.15 + (S.ar ? li * 4 : li * 4 + ci) * 0.045 }); }));

  // ── barbell ──
  const bar = new Group(); scene.add(bar);
  const chrome = phys({ color: 0xf2f3f7, metalness: 1, roughness: 0.24, envMapIntensity: 1.7 }), dark = phys({ color: 0x141417, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.35 }), orange = phys({ color: 0xe44d16, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12 }), steel = phys({ color: 0xc9cbd2, metalness: 1, roughness: 0.34, envMapIntensity: 1.5 });
  const label = (bg, fg) => tex(1024, 1024, (c, w) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.fillStyle = fg; c.font = '800 118px Big, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    [['HABIBI GAINS', -1], ['HABIBI GAINS', 1]].forEach(([t, s]) => { const R = 348, st = 0.222; [...t].forEach((ch, i) => { c.save(); c.rotate((s < 0 ? 0 : Math.PI) + (i - (t.length - 1) / 2) * st); c.translate(0, -R); c.fillText(ch, 0, 0); c.restore(); }); });
  });
  const facing = (bg, fg) => phys({ map: label(bg, fg), roughness: 0.6, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.7 });
  const fDark = facing('#17171a', '#ff5a1f'), fOr = facing('#e44d16', '#0c0c0e');
  function plate(R, T, body, face) {
    const g = new Group(), v = (a, b) => new Vector2(a, b), e = 5, h = T / 2, prof = [v(9, -h + 3), v(R * 0.3, -h + 3), v(R * 0.34, -h), v(R - e, -h)];
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI / 2; prof.push(v(R - e + Math.cos(a) * e, -h + e + Math.sin(a) * e)); } for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; prof.push(v(R - e + Math.cos(a) * e, h - e + Math.sin(a) * e)); }
    prof.push(v(R - e, h), v(R * 0.34, h), v(R * 0.3, h - 3), v(9, h - 3)); const b = add(g, new LatheGeometry(prof, 96), body); b.rotation.z = Math.PI / 2;
    for (const s of [1, -1]) { const f = add(g, new CircleGeometry(R - e, 72), face, s * (h + 0.4)); f.rotation.y = s * Math.PI / 2; f.castShadow = false; const hub = add(g, new CylinderGeometry(R * 0.27, R * 0.3, 3, 48), steel, s * (h + 1.2)); hub.rotation.z = Math.PI / 2; hub.receiveShadow = false; const ring = add(g, new TorusGeometry(R * 0.88, 1.4, 10, 90), body === dark ? orange : dark, s * (h + 0.3)); ring.rotation.y = Math.PI / 2; ring.castShadow = false; }
    return g;
  }
  const rod = (R, L, m, x) => { const o = add(bar, new CylinderGeometry(R, R, L, 40), m, x); o.rotation.z = Math.PI / 2; return o; };
  rod(4.6, 190, chrome, 0); for (const s of [-1, 1]) { rod(8, 78, chrome, s * 132); rod(13, 9, steel, s * 92); rod(8.6, 3, steel, s * 171); const p = plate(74, 20, dark, fDark); p.position.x = s * 107; bar.add(p); }
  const SLOT = [[128, 1], [-128, 1], [146, 0.86], [-146, 0.86]], plates = SLOT.map(([x, k]) => { const g = plate(66 * k, 15, orange, fOr); bar.add(g); g.visible = false; return { g, x, s: spring(0, 120, 14), on: false }; });
  const lift = spring(0, 90, 7), hit = spring(0, 300, 9), yaw = spring(0, 40, 9), pitch = spring(0, 40, 9);

  // ── switches: a tray, a glowing floor, and a knob that rolls ──
  const pill = (w, h, P = Shape) => { const s = new P(), q = h / 2, x = w / 2 - q; s.moveTo(-x, -q); s.lineTo(x, -q); s.absarc(x, 0, q, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-x, q); s.absarc(-x, 0, q, Math.PI / 2, Math.PI * 1.5, false); return s; };
  const ICON = S.icons, knobTex = (k) => tex(512, 512, (c, w) => { c.fillStyle = '#f7f6f3'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.scale(10.5, 10.5); c.translate(-12, -12); c.fillStyle = '#0c0c0e'; c.strokeStyle = '#0c0c0e'; c.lineWidth = 1.9; c.lineCap = 'round'; ICON[k][0] === '~' ? c.stroke(new Path2D(ICON[k].slice(1))) : c.fill(new Path2D(ICON[k])); });
  const trayM = phys({ color: 0x202025, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 }), knobM = phys({ color: 0xf7f6f3, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
  const sw = [...document.querySelectorAll('.btn')].map((el) => {
    const k = el.dataset.k, main = el.classList.contains('main'), slot = el.querySelector('.sw'), g = new Group(); scene.add(g);
    return { el, k, main, slot, g, x: spring(S.done[k] ? 1 : 0, main ? 130 : 190, main ? 14 : 13), press: spring(0, 500, 26), w: 0 };
  });
  function buildSwitch(o, w, h) {
    if (o.w === w) return; o.w = w; o.h = h; o.g.clear(); const wall = o.main ? 7 : 5, out = pill(w, h); out.holes.push(pill(w - wall * 2, h - wall * 2, Path));
    add(o.g, new ExtrudeGeometry(out, { depth: 12, curveSegments: 40, bevelEnabled: true, bevelThickness: 3, bevelSize: 2.4, bevelOffset: -2.4, bevelSegments: 5 }), trayM, 0, 0, -12);
    o.floorM = phys({ color: o.main ? 0xe44d16 : 0x0d0d10, roughness: 0.8, clearcoat: 0, specularIntensity: 0.35, envMapIntensity: 0.4, emissive: OR, emissiveIntensity: 0 });
    const fl = add(o.g, new ExtrudeGeometry(pill(w - wall, h - wall), { depth: 2, bevelEnabled: false, curveSegments: 40 }), o.floorM, 0, 0, -11); fl.castShadow = false;
    const R = h / 2 - wall - 2.5, T = o.main ? 20 : 15, e = 4.5, pr = [new Vector2(0, -T / 2)], kn = new Group();
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI; pr.push(new Vector2(R - e + Math.cos(a) * e, (i < 5.5 ? -1 : 1) * (T / 2 - e) + Math.sin(a) * e)); } pr.push(new Vector2(0, T / 2));
    const kb = add(kn, new LatheGeometry(pr, 72), knobM); kb.rotation.x = Math.PI / 2; const fc = add(kn, new CircleGeometry(R - e, 60), phys({ map: knobTex(o.k), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }), 0, 0, T / 2 + 0.3); fc.castShadow = false;
    kn.position.z = 4; o.g.add(kn); o.kn = kn; o.travel = w - h; o.R = R;
  }

  // ── placing everything on the page ──
  let W = 0, H = 0, L = {};
  function layout() {
    const box = cv.parentElement; W = cv.clientWidth; H = box.offsetHeight + 24; const q = Math.min(2, devicePixelRatio || 1, Math.sqrt(5.2e6 / (W * H)));
    r.setPixelRatio(q); r.setSize(W, H, false); cv.style.height = H + 'px'; cam.aspect = W / H; cam.position.set(0, 0, H / 2 / Math.tan(cam.fov * Math.PI / 360)); cam.updateProjectionMatrix();
    sun.position.set(-260, 620, 900); const c = sun.shadow.camera; c.left = -W / 2 - 60; c.right = W / 2 + 60; c.top = H / 2 + 200; c.bottom = -H / 2 - 200; c.near = 10; c.far = 2600; c.updateProjectionMatrix();
    const at = (e) => { const w = e.offsetWidth, h = e.offsetHeight; let x = w / 2, y = h / 2, q = e; while (q && q !== box) { x += q.offsetLeft; y += q.offsetTop; q = q.offsetParent; } return { x: x - box.offsetWidth / 2, y: H / 2 - y, w, h }; };
    L.eyes = [...document.querySelectorAll('.eye')].map(at); L.bar = at($('bar3d')); sw.forEach((s) => { const p = at(s.slot); s.p = p; buildSwitch(s, p.w, p.h); });
    const fs = parseFloat(getComputedStyle($('goal')).fontSize), ls = -0.045, spans = [...document.querySelectorAll('.goal .base span')].map(at), wOf = (ch) => (ch === ' ' ? 0.235 : FONT.g[ch].w / FONT.u) + ls;
    L.fs = fs; words.forEach((q) => { if (S.ar) { q.x = spans[q.li].x; q.y = spans[q.li].y; return; } const line = S.goal[q.li], tot = [...line].reduce((a, c) => a + wOf(c), 0) - ls; let x = -tot / 2; for (let i = 0; i < q.ci; i++) x += wOf(line[i]); q.x = (x + (wOf(q.ch) - ls) / 2) * fs + spans[q.li].x; q.y = spans[q.li].y; });
    L.goal = at($('goal'));
  }
  const lvl = spring(0, 26, 6);
  function goalLevel(n) { const g = L.goal, b = g.y - g.h / 2 - 8; return b + (g.h + 26) * [0.07, 0.42, 0.76, 1.12][n]; }

  let taps = 0, px = 0, py = 0, last = 0, t = 0, n0 = -1;
  addEventListener('pointermove', (e) => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener('touchmove', (e) => { px = e.touches[0].clientX / innerWidth * 2 - 1; }, { passive: true });
  function tick(d) {
    t += d; const n = S.count();
    // eyes
    const [a, b] = S.blink ? [1, 1] : S.lids(), ek = 1 - Math.exp(-d * 17); tilt.to = S.tilt; tilt.step(d); wide.to = S.wide() ? 1.13 : 1; wide.step(d);
    eyes.forEach((e, i) => {
      const p = L.eyes[i], g = S.look[i], z = (i ? -1 : 1) * tilt.x; e.x += (g.x - e.x) * ek; e.y += (g.y - e.y) * ek; e.lt.to = Math.max(a, S.shut[i]); e.lb.to = Math.max(b, S.shut[i] * 0.95); const T = e.lt.step(d), U = e.lb.step(d), sq = 1 - S.shut[i] * 0.05;
      e.g.position.set(p.x + e.x * 3, p.y - e.y * 3, 0); e.g.scale.set(p.w / 2 * wide.x, p.h / 2 * wide.x * sq, 34); e.b.rotation.set(e.y * 0.56, e.x * 0.6, 0);
      e.t.rotation.set(-Math.PI / 2 + T * 1.62, 0, z); e.dn.rotation.set(Math.PI / 2 - U * 1.62, 0, -z * 0.35); e.t.visible = T > 0.02; e.dn.visible = U > 0.02;
    });
    // words
    yaw.to = px * 0.22; pitch.to = py * 0.1; yaw.step(d); pitch.step(d);
    let F = null; if (S.finger) { const q = cv.getBoundingClientRect(); F = [S.finger.x - q.left - W / 2, H / 2 - (S.finger.y - q.top)]; } // letters press in under the finger
    words.forEach((w) => { if (t > w.at) w.s.to = 1; const s = w.s.step(d); const dx = F ? (F[0] - w.x) / (S.ar ? 90 : 46) : 9, dy = F ? (F[1] - w.y) / (S.ar ? 60 : 46) : 9; w.k ||= spring(0, 260, 11); w.k.to = Math.exp(-dx * dx - dy * dy); const k = still ? 0 : w.k.step(d); if (F) { w.dx = Math.max(-1, Math.min(1, dx)); w.dy = Math.max(-1, Math.min(1, dy)); } w.m.visible = s > 0.02; w.m.scale.setScalar(L.fs * Math.max(0.01, s) * (1 - k * 0.17)); w.m.position.set(w.x, w.y - (1 - s) * 60 - k * 4, 0); w.m.rotation.set((1 - s) * -1.5 - 0.2 + pitch.x * 0.5 - k * (w.dy || 0) * 0.5, -0.13 + yaw.x + k * (w.dx || 0) * 0.6 + (still ? 0 : Math.sin(t * 0.9 + w.x * 0.012) * 0.09), 0); });
    if (n !== n0) { if (n0 < 0) lvl.x = still ? goalLevel(n) : L.goal.y - L.goal.h / 2 - 40; lvl.to = goalLevel(n); if (n === S.total) lift.v += n0 < 0 ? 0 : 5; n0 = n; }
    lvl.to = goalLevel(n); fill.h.value = still ? lvl.to : lvl.step(d); fill.t.value = still ? 0 : t;
    // plates fly on, one per switch, and shake the bar when they land
    S.order.forEach((k, i) => { const p = plates[i], on = !!S.done[k]; if (on !== p.on) { p.on = on; p.s.to = on ? 1 : 0; if (n0 >= 0 && t < 0.2) p.s.x = on ? 1 : 0; p.hit = false; } const s = still ? p.s.to : p.s.step(d); p.g.visible = s > 0.01; const sd = Math.sign(p.x); p.g.position.set(p.x + sd * (1 - s) * 260, (1 - Math.min(1, s)) * 50, (1 - Math.min(1, s)) * 120); p.g.rotation.x = (1 - s) * 7; if (on && !p.hit && s > 0.97) { p.hit = true; if (t > 0.6) hit.v += sd * 1.5; } });
    lift.to = n === S.total ? 1 : 0; const Q = S.bar; if (Q.tap !== taps) { taps = Q.tap; lift.v += 9; hit.v += Math.random() < 0.5 ? 2.2 : -2.2; } if (!Q.held) { if (Math.abs(Q.v) > 5) { Q.v *= Math.exp(-d * 1.5); Q.turn += Q.v * d; } else { const e = Math.round(Q.turn / 6.2832) * 6.2832; Q.v += ((e - Q.turn) * 30 - Q.v * 7) * d; Q.turn += Q.v * d; } } const lf = still ? lift.to : lift.step(d), ht = hit.step(d), B = L.bar;
    bar.position.set(B.x, B.y + lf * 12 + (still ? 0 : Math.sin(t * 1.3) * 3), 0); bar.scale.setScalar(Math.min(1.12, W / 393) * 1.04); bar.rotation.set(0.16 + pitch.x * 0.8 - lf * 0.05, -0.5 + Q.turn + yaw.x * 1.5 + (still ? 0 : Math.sin(t * 0.55) * 0.12), 0.05 + ht * 0.1);
    // switches
    sw.forEach((o) => {
      const on = !!S.done[o.k], pr = S.press === o.k; o.press.to = pr ? 1 : 0; const nudge = o.main && !on && !still && !S.touched && t < 9 ? Math.max(0, Math.sin(t * 1.6 - 1)) ** 14 * 0.09 : 0; o.x.to = on ? 1 : pr ? 0.04 : nudge; const held = S.drag && S.drag.k === o.k; if (held) { o.x.x = S.drag.x; o.x.v = 0; } const xx = held ? S.drag.x : still ? o.x.to : o.x.step(d), x = xx > 1 ? 1 + (xx - 1) * 0.12 : xx < 0 ? xx * 0.12 : xx, q = o.press.step(d), st = Math.min(0.24, Math.abs(o.x.v) * 0.035), dir = S.ar ? -1 : 1;
      o.g.position.set(o.p.x, o.p.y - q * 1.5, 0); o.g.rotation.set(-0.06 + pitch.x * 0.6, yaw.x * 0.5, 0); o.kn.position.x = dir * (x - 0.5) * o.travel; o.kn.position.z = 4 - q * 5; o.kn.rotation.z = -dir * x * Math.PI * 2; o.kn.scale.set(1, 1, 1); o.g.scale.set(1, 1 - q * 0.02, 1);
      const cs = Math.cos(o.kn.rotation.z), k = 1 + st; if (st > 0.004) { o.kn.scale.set(1 + (k - 1) * cs * cs, 1 + (k - 1) * (1 - cs * cs), 1); }
      // the label steps aside while the knob rolls over it
      if (o.main) { const l = o.label ||= document.querySelector('.btn.main .t'), a = Math.max(0, Math.min(1, x < 0.5 ? 1 - (x - 0.08) / 0.14 : (x - 0.82) / 0.16)); if (a !== o.la) { o.la = a; l.style.opacity = a; } const m = x < 0.5 ? 0 : -68 * dir; if (m !== o.lm) { o.lm = m; l.style.transform = `translateX(${m}px)`; } }
      if (!o.main) { const e = Math.max(0, Math.min(1, x)); o.floorM.color.setRGB(0.004 + e * 0.77, 0.004 + e * 0.07, 0.004 + e * 0.004); o.floorM.emissiveIntensity = e * 0.12; }
    });
  }
  function frame(ms) { requestAnimationFrame(frame); if (document.hidden) { last = ms; return; } const d = Math.min(0.034, (ms - last) / 1000 || 0.016); last = ms; tick(d); r.render(scene, cam); }
  document.documentElement.classList.add('gl'); S.fit(); layout(); tick(0.016); r.render(scene, cam); requestAnimationFrame(frame);
  let to = 0; const re = () => { clearTimeout(to); to = setTimeout(() => { S.fit(); layout(); tick(0.001); r.render(scene, cam); }, 60); }; addEventListener('resize', re); new ResizeObserver(re).observe(document.querySelector('.wrap'));
  window.__step = (s) => { for (let i = 0; i < s * 60; i++) tick(1 / 60); r.render(scene, cam); };
}
document.fonts.load('800 20px Big').catch(() => {}).then(() => { try { start(); } catch (e) { console.warn('3D off', e); } });
