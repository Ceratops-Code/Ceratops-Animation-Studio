// Brick cellar with an earth floor, jars and a warm hanging bulb.
// Call set.update(t) to swing the bulb. Adjust set.bulb.intensity for brightness.
// Interior bounds are x ±2.4, z -3 to 3.2, ceiling 2.75. Place the camera near z 2.6 facing -z.
import { THREE, canvasTex, rng, glowSprite, WARM, envMap } from '../engine/lib.js';

const TAU = Math.PI * 2, dataTex = t => { t.colorSpace = THREE.NoColorSpace; return t; };
function tile(w, h, x, y, rad, fn) { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const X = x + dx, Y = y + dy; if (X < -rad || X > w + rad || Y < -rad || Y > h + rad) continue; fn(X, Y); } }
function bricks() {
  const r = rng(11), S = 1024, rows = 14, bw = S / 4, rh = S / rows, mo = 8, L = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < 4; i++) {
    const q = r(), c = q < 0.1 ? [46, 30, 26] : q < 0.22 ? [128, 72, 52] : q < 0.32 ? [86, 60, 48] : [98 + r() * 26, 46 + r() * 14, 32 + r() * 10];
    L.push({ x: i * bw + (j % 2) * bw / 2 + mo / 2, y: j * rh + mo / 2, w: bw - mo, h: rh - mo, c, hb: 150 + r() * 70,
      jit: Array.from({ length: 8 }, () => (r() - 0.5) * 5), sp: Array.from({ length: 70 }, () => [r(), r(), r(), 1 + r() * 3]),
      chip: r() < 0.35 ? [r() < 0.5, r() < 0.5, 8 + r() * 18] : null });
  }
  const wash = Array.from({ length: 11 }, () => ({ x: r() * S, y: r() * S, s: 50 + r() * 150, b: Array.from({ length: 50 }, () => [r() - 0.5, r() - 0.5, 0.15 + r() * 0.45, r()]) }));
  const draw = bump => g => {
    const n = rng(bump ? 5 : 6);
    g.fillStyle = bump ? '#2a2a2a' : '#59514a'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 9000; i++) { const v = n(); g.fillStyle = bump ? `rgba(${v > .5 ? 90 : 0},${v > .5 ? 90 : 0},${v > .5 ? 90 : 0},.4)` : `rgba(${60 + v * 60 | 0},${55 + v * 55 | 0},${48 + v * 45 | 0},.5)`; g.fillRect(n() * S, n() * S, 2, 2); }
    for (const b of L) for (const dx of [-S, 0, S]) {
      if (b.x + dx > S || b.x + b.w + dx < 0) continue;
      const x = b.x + dx, y = b.y, J = b.jit;
      g.fillStyle = bump ? `rgb(${b.hb | 0},${b.hb | 0},${b.hb | 0})` : `rgb(${b.c[0] | 0},${b.c[1] | 0},${b.c[2] | 0})`;
      g.beginPath(); g.moveTo(x + J[0], y + J[1]); g.lineTo(x + b.w + J[2], y + J[3]); g.lineTo(x + b.w + J[4], y + b.h + J[5]); g.lineTo(x + J[6], y + b.h + J[7]); g.closePath(); g.fill();
      for (const [u, v, k, s] of b.sp) { g.fillStyle = bump ? (k > .5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.25)') : (k > .5 ? 'rgba(170,100,70,.22)' : 'rgba(20,10,6,.3)'); g.fillRect(x + u * b.w, y + v * b.h, s, s * 0.7); }
      if (!bump) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y + b.h - 4, b.w, 4); g.fillStyle = 'rgba(255,200,160,.08)'; g.fillRect(x, y, b.w, 3); }
      if (b.chip) { const [cx, cy, s] = b.chip, px = cx ? x + b.w : x, py = cy ? y + b.h : y; g.fillStyle = bump ? '#2a2a2a' : '#4a433a'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (cx ? -s : s), py); g.lineTo(px, py + (cy ? -s * 0.6 : s * 0.6)); g.fill(); }
    }
    if (!bump) for (const wv of wash) tile(S, S, wv.x, wv.y, wv.s * 1.3, (X, Y) => { for (const [a, b2, rr, k] of wv.b) { g.fillStyle = `rgba(${196 + k * 20 | 0},${190 + k * 18 | 0},${172 + k * 15 | 0},${0.08 + k * 0.12})`; g.beginPath(); g.arc(X + a * wv.s * 2, Y + b2 * wv.s, rr * wv.s * 0.5, 0, TAU); g.fill(); } });
  };
  return { map: canvasTex(S, S, draw(false)), bump: dataTex(canvasTex(S, S, draw(true))) };
}
function floorTex() {
  const r = rng(23), S = 1024;
  const blots = Array.from({ length: 46 }, () => [r() * S, r() * S, 40 + r() * 170, r(), 0.4 + r() * 0.6, r() * 3]);
  const cracks = Array.from({ length: 12 }, () => { let x = r() * S, y = r() * S; const p = [[x, y]]; for (let k = 0; k < 9; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; p.push([x, y]); } return [p, 0.6 + r() * 1.8]; });
  const map = canvasTex(S, S, g => {
    const n = rng(24);
    g.fillStyle = '#3d362e'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26000; i++) { const v = 35 + n() * 45; g.fillStyle = `rgba(${v + 8 | 0},${v + 2 | 0},${v - 6 | 0},.55)`; g.fillRect(n() * S, n() * S, 1 + n() * 2, 1 + n() * 2); }
    for (const [x, y, s, k, e, a] of blots) tile(S, S, x, y, s, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, s); gr.addColorStop(0, k < .6 ? 'rgba(14,10,8,.42)' : 'rgba(140,122,98,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(X, Y, s, s * e, a, 0, TAU); g.fill(); });
    for (const [p, lw] of cracks) for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.strokeStyle = 'rgba(8,6,5,.75)'; g.lineWidth = lw; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); g.stroke(); }
    for (let i = 0; i < 160; i++) { const x = n() * S, y = n() * S, a = n() * TAU, l = 6 + n() * 16; g.strokeStyle = `rgba(${150 + n() * 50 | 0},${120 + n() * 40 | 0},${60 + n() * 30 | 0},.35)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  });
  const rough = dataTex(canvasTex(S, S, g => { g.fillStyle = '#dadada'; g.fillRect(0, 0, S, S); for (const [x, y, s, k, e, a] of blots) if (k < .35) tile(S, S, x, y, s, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, s); gr.addColorStop(0, 'rgba(70,70,70,.85)'); gr.addColorStop(1, 'rgba(218,218,218,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(X, Y, s, s * e, a, 0, TAU); g.fill(); }); }));
  return { map, rough };
}
function woodTex(seed, [R, G, B], planks = 4) {
  const r = rng(seed), S = 512, ph = S / planks;
  return canvasTex(S, S, g => {
    for (let p = 0; p < planks; p++) {
      const y0 = p * ph, k = 0.75 + r() * 0.4;
      g.fillStyle = `rgb(${R * k | 0},${G * k | 0},${B * k | 0})`; g.fillRect(0, y0, S, ph);
      for (let i = 0; i < 52 / Math.sqrt(planks / 4); i++) { const yy = y0 + r() * ph, a = 0.05 + r() * 0.17, nn = 1 + (r() * 3 | 0), amp = 1 + r() * 5, phs = r() * TAU, dark = r() < 0.72;
        g.strokeStyle = dark ? `rgba(28,15,7,${a})` : `rgba(255,214,160,${a * 0.45})`; g.lineWidth = 0.5 + r() * 1.8; g.beginPath();
        for (let x = 0; x <= S; x += 8) { const y = yy + Math.sin(x / S * TAU * nn + phs) * amp; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      if (r() < 0.6) { const kx = r() * S, ky = y0 + ph * (0.3 + r() * 0.4), ks = 4 + r() * 8; tile(S, S, kx, ky, ks * 4, (X, Y) => { for (let ring = 4; ring >= 0; ring--) { g.strokeStyle = `rgba(30,15,6,${0.16 + ring * 0.05})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(X, Y, ks * (1 + ring * 0.7), ks * 0.45 * (1 + ring * 0.5), 0, 0, TAU); g.stroke(); } g.fillStyle = 'rgba(25,12,5,.8)'; g.beginPath(); g.ellipse(X, Y, ks, ks * 0.45, 0, 0, TAU); g.fill(); }); }
      if (planks > 1) { g.fillStyle = 'rgba(8,5,3,.9)'; g.fillRect(0, y0, S, 2); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y0 + 2, S, 4); }
    }
    for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, s = 20 + r() * 60; tile(S, S, x, y, s, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, s); gr.addColorStop(0, 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X - s, Y - s, s * 2, s * 2); }); }
  });
}
export function buildCellar(scene, { seed = 5, light = 11 } = {}) {
  const r = rng(seed), std = o => new THREE.MeshStandardMaterial(o), add = (geo, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  scene.background = new THREE.Color(0x060403); scene.environment = envMap('warm'); scene.environmentIntensity = 0.6;
  const br = bricks(), fl = floorTex(), wood = woodTex(7, [104, 70, 42]), rep = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
  const wall = (w, h, x, y, z, ry) => { const m = add(new THREE.PlaneGeometry(w, h), std({ map: rep(br.map, w / 1.9, h / 1.9), bumpMap: rep(br.bump, w / 1.9, h / 1.9), bumpScale: 3, roughness: 0.95 }), x, y, z, false); m.rotation.y = ry; };
  wall(4.8, 2.75, 0, 1.375, -3, 0); wall(6.2, 2.75, -2.4, 1.375, 0.1, Math.PI / 2); wall(6.2, 2.75, 2.4, 1.375, 0.1, -Math.PI / 2); wall(4.8, 2.75, 0, 1.375, 3.2, Math.PI);
  const f = add(new THREE.PlaneGeometry(4.8, 6.2), std({ map: rep(fl.map, 1.6, 2), roughnessMap: rep(fl.rough, 1.6, 2), roughness: 1 }), 0, 0, 0.1, false); f.rotation.x = -Math.PI / 2;
  const wm = std({ map: wood, roughness: 0.85 }), c = add(new THREE.PlaneGeometry(4.8, 6.2), std({ map: rep(wood, 2, 5), roughness: 0.9, color: 0x8a7a6a }), 0, 2.75, 0.1, false); c.rotation.x = Math.PI / 2;
  for (const z of [-2.2, -0.9, 0.4, 1.7]) add(new THREE.BoxGeometry(4.8, 0.16, 0.14), wm, 0, 2.67, z);
  // Shelves of jars on the back and left walls.
  const jars = [0x8a2f1c, 0x6f8a2c, 0xc27a1e, 0x5a2348, 0xa89a4a], lid = std({ color: 0xb08a3a, metalness: 0.7, roughness: 0.4 });
  const shelf = (x, z, len, ry) => { const g = new THREE.Group(), put = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    for (const y of [0.45, 0.95, 1.45, 1.95]) { put(new THREE.BoxGeometry(len, 0.04, 0.34), wm, 0, y, 0); for (let u = -len / 2 + 0.12; u < len / 2 - 0.08; u += 0.17 + r() * 0.08) { if (r() < 0.16) continue; const h = 0.17 + r() * 0.1, rad = 0.055 + r() * 0.02, col = new THREE.Color(jars[Math.floor(r() * jars.length)]); put(new THREE.CylinderGeometry(rad, rad, h, 14), std({ color: col, roughness: 0.12, envMapIntensity: 1.6, emissive: col, emissiveIntensity: 0.05 }), u, y + 0.02 + h / 2, (r() - 0.5) * 0.1); put(new THREE.CylinderGeometry(rad * 0.85, rad * 0.85, 0.025, 14), lid, u, y + 0.035 + h, g.children[g.children.length - 1].position.z); } }
    for (const k of [-1, 1]) for (const zz of [-0.15, 0.15]) put(new THREE.BoxGeometry(0.05, 2.15, 0.05), wm, k * (len / 2 - 0.02), 1.075, zz); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); };
  shelf(-0.95, -2.78, 2.2, 0); shelf(1.35, -2.78, 1.8, 0); shelf(-2.17, -0.9, 2.4, Math.PI / 2);
  for (const [x, z, s, ry] of [[1.85, -1.7, 0.62, 0.2], [1.95, -1.0, 0.5, -0.3], [1.86, -1.65, 0.4, 0.7]]) { const o = add(new THREE.BoxGeometry(s, s * 0.75, s), wm, x, s * 0.375 + (s === 0.4 ? 0.465 : 0), z); o.rotation.y = ry; }
  // Hanging bulb and faint cool light from above.
  const lamp = new THREE.Group(); lamp.position.set(-0.5, 2.6, 0.1); scene.add(lamp); const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.4), std({ color: 0x111111 })); wire.position.y = -0.2; const ball = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 4.4, 2) })); ball.position.y = -0.45; const halo = glowSprite(new THREE.Color(1.1, 0.6, 0.25), 0.7); halo.position.y = -0.45;
  const bulb = new THREE.PointLight(WARM, light, 12, 1.8); bulb.position.y = -0.5; bulb.castShadow = true; bulb.shadow.mapSize.set(1024, 1024); bulb.shadow.bias = -0.002; bulb.shadow.normalBias = 0.03; lamp.add(wire, ball, halo, bulb);
  const front = new THREE.PointLight(0xffc890, light * 0.45, 9, 1.6); front.position.set(-1.4, 1.7, 2.9); scene.add(front, new THREE.HemisphereLight(0x6a5644, 0x20160e, 1.1));
  return { bulb, front, lamp, update(t) { lamp.rotation.z = 0.05 * Math.sin(t * 2.1); lamp.rotation.x = 0.03 * Math.sin(t * 1.7 + 1); bulb.intensity = light * (1 + 0.03 * Math.sin(t * 37) * Math.sin(t * 13.7)); } };
}
