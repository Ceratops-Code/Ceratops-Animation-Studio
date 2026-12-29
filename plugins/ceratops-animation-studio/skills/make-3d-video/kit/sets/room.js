// Bedroom at night with wallpaper, parquet, a moonlit window and a bedside lamp.
// Interior bounds are x ±2.6, z -2.4 to 3, ceiling 2.7. Look toward -z from near z 2.8.
import { THREE, canvasTex, rng, WARM, envMap } from '../engine/lib.js';

function wallpaperTex(seed, mw, mh) {
  const r = rng(seed), ppm = 170, w = Math.min(1024, Math.round(mw * ppm)), h = Math.min(512, Math.round(mh * ppm)), sx = w / mw, sy = h / mh;
  return canvasTex(w, h, (g) => {
    g.fillStyle = '#5b6157'; g.fillRect(0, 0, w, h);
    // Striped diamond wallpaper.
    const step = 0.26 * sx;
    for (let x = 0; x < w; x += step) { g.fillStyle = 'rgba(160,165,140,.16)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(30,32,28,.18)'; g.fillRect(x + step * 0.5, 0, 1.5, h); }
    for (let x = 0, i = 0; x < w; x += step, i++) for (let y = (i % 2) * 0.13 * sy; y < h; y += 0.26 * sy) {
      g.fillStyle = 'rgba(175,170,140,.14)'; g.beginPath(); const cx = x + step * 0.25, cy = y; g.moveTo(cx, cy - 9); g.lineTo(cx + 6, cy); g.lineTo(cx, cy + 9); g.lineTo(cx - 6, cy); g.fill(); }
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '20,20,18' : '150,150,130'},${0.04 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
    // Streaks from the ceiling.
    for (let i = 0; i < 14; i++) { const x = r() * w, len = h * (0.15 + r() * 0.45), ww = 3 + r() * 14; const gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(45,35,20,.45)'); gr.addColorStop(1, 'rgba(45,35,20,0)'); g.fillStyle = gr; g.fillRect(x, 0, ww, len); }
    // Circular water stain.
    for (let k = 0; k < 2; k++) { const x = r() * w, y = r() * h * 0.35, rad = 40 + r() * 70; for (let j = 0; j < 4; j++) { g.strokeStyle = `rgba(60,45,25,${0.2 - j * 0.04})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, rad * (1 - j * 0.18), rad * 0.7 * (1 - j * 0.18), 0.3, 0, 7); g.stroke(); } g.fillStyle = 'rgba(50,40,25,.12)'; g.beginPath(); g.ellipse(x, y, rad, rad * 0.7, 0.3, 0, 7); g.fill(); }
    // Darken the top and bottom edges.
    let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(0.12, 'rgba(0,0,0,0)'); gr.addColorStop(0.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
function parquetTex(seed) {
  const r = rng(seed), S = 1024, L = 512, W = 128;
  const t = canvasTex(S, S, (g) => {
    g.fillStyle = '#1c130c'; g.fillRect(0, 0, S, S);
    const plank = (x, y, w, h) => {
      const v = r(), base = [[92, 62, 38], [78, 52, 32], [104, 72, 44], [70, 46, 28]][Math.floor(v * 4)];
      g.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`; g.fillRect(x + 2, y + 2, w - 4, h - 4);
      const horiz = w > h; g.globalAlpha = 0.25;
      for (let k = 0; k < 14; k++) { g.strokeStyle = r() < 0.5 ? '#2a1a0e' : '#8a6440'; g.lineWidth = 1 + r() * 2; g.beginPath();
        if (horiz) { const yy = y + 4 + r() * (h - 8); g.moveTo(x, yy); g.bezierCurveTo(x + w * 0.3, yy + (r() - 0.5) * 10, x + w * 0.7, yy + (r() - 0.5) * 10, x + w, yy); }
        else { const xx = x + 4 + r() * (w - 8); g.moveTo(xx, y); g.bezierCurveTo(xx + (r() - 0.5) * 10, y + h * 0.3, xx + (r() - 0.5) * 10, y + h * 0.7, xx, y + h); } g.stroke(); }
      g.globalAlpha = 1;
      // Worn varnish.
      g.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.25})`; g.fillRect(x + 2, y + 2, w - 4, h - 4);
    };
    const ax = [W, W], bx = [L, -L];
    for (let i = -12; i < 12; i++) for (let j = -4; j < 4; j++) {
      const ox = i * ax[0] + j * bx[0], oy = i * ax[1] + j * bx[1];
      for (const [dx, dy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S], [S, S], [-S, -S], [S, -S], [-S, S]]) {
        const X = ox + dx, Y = oy + dy; if (X > S + L || Y > S + L || X < -L - W || Y < -L - W) continue;
        plank(X, Y, L, W); plank(X, Y + W, W, L);
      }
    }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '200,190,170'},${0.05 + r() * 0.06})`; g.fillRect(r() * S, r() * S, 2, 2); }
  });
  t.center.set(0.5, 0.5); t.rotation = Math.PI / 4; return t;
}
export function buildRoom(scene, { seed = 11, lamp = 1, moon = 5 } = {}) {
  const std = o => new THREE.MeshStandardMaterial(o), add = (geo, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; }, box = (w, h, d, m, x, y, z) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  scene.background = new THREE.Color(0x0c1626); scene.environment = envMap('night'); scene.environmentIntensity = 0.45;
  const paper = (w, h, s) => std({ map: wallpaperTex(s, w, h), roughness: 0.95 }), wood = std({ color: 0x4a3020, roughness: 0.6 }), white = std({ color: 0xcfcabd, roughness: 0.7 }), H = 2.7, wm = paper(5.2, H, seed);
  // Build the back wall in four pieces around the window.
  const part = (x0, x1, y0, y1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.2), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + (x0 + x1) / 2 + 2.6) / 5.2, (p.getY(i) + (y0 + y1) / 2) / H); add(g, wm, (x0 + x1) / 2, (y0 + y1) / 2, -2.5); };
  part(-2.6, -0.75, 0, H); part(0.75, 2.6, 0, H); part(-0.75, 0.75, 0, 0.9); part(-0.75, 0.75, 2.2, H);
  for (const k of [-1, 1]) { add(new THREE.BoxGeometry(0.1, H, 5.6), paper(5.4, H, seed + 3 + k), k * 2.65, H / 2, 0.3); box(0.03, 0.1, 5.4, white, k * 2.58, 0.05, 0.3); }
  const pq = parquetTex(seed); pq.repeat.set(2.2, 2.3); const f = add(new THREE.PlaneGeometry(5.2, 5.6), std({ map: pq, roughness: 0.45 }), 0, 0, 0.3, false); f.rotation.x = -Math.PI / 2; box(5.4, 0.1, 5.8, std({ color: 0x6a6860, roughness: 1 }), 0, H + 0.05, 0.3);
  // Window frame, sill, curtains and moon.
  for (const x of [-0.75, 0, 0.75]) box(0.06, 1.3, 0.08, white, x, 1.55, -2.45); for (const y of [0.9, 1.8, 2.2]) box(1.5, 0.06, 0.08, white, 0, y, -2.45); box(1.7, 0.05, 0.3, white, 0, 0.88, -2.3); box(2.6, 0.04, 0.04, wood, 0, 2.38, -2.25);
  for (const k of [-1, 1]) { const g = new THREE.PlaneGeometry(0.55, 2.2, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 45)); g.computeVertexNormals(); add(g, std({ color: 0x5a2a2c, roughness: 0.95, side: THREE.DoubleSide }), k * 1.02, 1.27, -2.25); }
  const disc = add(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.5, 3), fog: false }), -1.2, 5.2, -14, false); disc.receiveShadow = false;
  const ml = new THREE.DirectionalLight(0x9db8e8, moon); ml.position.set(-2.5, 5, -7); ml.target.position.set(0.3, 0, 0.6); ml.castShadow = true; ml.shadow.mapSize.set(2048, 2048); Object.assign(ml.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); ml.shadow.bias = -0.0005; scene.add(ml, ml.target);
  // Bed, bedside lamp and rug.
  box(1.2, 0.28, 2.1, wood, 1.85, 0.24, -1.1); box(1.12, 0.2, 2.0, std({ color: 0xa8a294, roughness: 0.95 }), 1.85, 0.46, -1.1); box(1.18, 0.12, 1.35, std({ color: 0x33485e, roughness: 1 }), 1.85, 0.55, -0.72); box(0.8, 0.14, 0.4, std({ color: 0xd8d3c6, roughness: 1 }), 1.85, 0.62, -1.82); box(1.25, 0.95, 0.07, wood, 1.85, 0.55, -2.2);
  box(0.5, 0.5, 0.42, wood, 0.98, 0.25, -2.1); add(new THREE.CylinderGeometry(0.03, 0.07, 0.26, 16), wood, 0.98, 0.63, -2.1); add(new THREE.CylinderGeometry(0.09, 0.15, 0.2, 24, 1, true), std({ color: 0xd8a868, emissive: WARM, emissiveIntensity: 0.8 * lamp, side: THREE.DoubleSide }), 0.98, 0.84, -2.1, false);
  const rug = add(new THREE.PlaneGeometry(1.9, 1.3), std({ color: 0x5c2f2a, roughness: 1 }), -0.3, 0.008, 0.2, false); rug.rotation.x = -Math.PI / 2;
  box(0.9, 1.9, 0.45, wood, -2.1, 0.95, -2.1); box(0.02, 1.7, 0.02, white, -2.1, 0.95, -1.87);
  const warm = new THREE.PointLight(WARM, 2.6 * lamp, 8, 1.6); warm.position.set(0.98, 0.98, -1.8); warm.castShadow = true; warm.shadow.bias = -0.003; warm.shadow.normalBias = 0.03; const front = new THREE.PointLight(0xffd0a0, 11 * lamp + 5, 9, 1.6); front.position.set(-1.2, 1.9, 2.6); scene.add(warm, front, new THREE.HemisphereLight(0x52688a, 0x1c1814, 0.7));
  return { moon: ml, warm, front };
}
