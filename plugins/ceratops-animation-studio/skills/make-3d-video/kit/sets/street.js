// Night street with wet asphalt, houses, lamps, abandoned cars and the moon. The road follows z.
// Road spans x -7 to 7, sidewalks extend to 11 and buildings sit beyond.
import { THREE, canvasTex, rng, envMap } from '../engine/lib.js';

const std = o => new THREE.MeshStandardMaterial(o);
function facade(seed, cols, rows) { const r = rng(seed); return canvasTex(cols * 96, rows * 110, (g, w, h) => {
  g.fillStyle = '#2b2d31'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { const v = 30 + r() * 25; g.fillStyle = `rgba(${v},${v},${v + 4},.5)`; g.fillRect(r() * w, r() * h, 3, 3); }
  for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(10,10,12,.25)'; g.fillRect(r() * w, r() * h * 0.2, 4 + r() * 8, h * (0.2 + r() * 0.5)); }
  const cw = w / cols, rh = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = i * cw + cw * 0.22, y = j * rh + rh * 0.2, ww = cw * 0.56, hh = rh * 0.55, q = r();
    g.fillStyle = '#15171a'; g.fillRect(x - 4, y - 4, ww + 8, hh + 8); g.fillStyle = q < 0.05 ? '#7a5630' : q < 0.25 ? '#050506' : '#0d1218'; g.fillRect(x, y, ww, hh);
    if (q >= 0.25) { g.fillStyle = 'rgba(120,150,190,.10)'; g.fillRect(x, y, ww * 0.45, hh); } }
}); }
export function buildStreet(scene, { seed = 31, fog = 0.03, moon = 5, light = 1 } = {}) {
  const r = rng(seed), FOG = new THREE.Color(0x13233a), add = (geo, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  scene.background = FOG.clone(); scene.fog = new THREE.FogExp2(FOG, fog); scene.environment = envMap('night'); scene.environmentIntensity = 1.5 * light;
  const ml = new THREE.DirectionalLight(0x9db8e8, moon); ml.position.set(-18, 26, -30); ml.castShadow = true; ml.shadow.mapSize.set(2048, 2048); Object.assign(ml.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 110 }); ml.shadow.bias = -0.0004; ml.shadow.normalBias = 0.03; scene.add(ml);
  const fill = new THREE.DirectionalLight(0x86a6d8, 2.4 * light); fill.position.set(-9, 7, 20); scene.add(fill, new THREE.HemisphereLight(0x4a6690, 0x10131a, 1.8 * light));
  // Cracked asphalt and reflective puddles.
  const asphalt = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#17191c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 20 + r() * 30; g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(r() * w, r() * h, 2, 2); } for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(5,5,6,.7)'; g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); } }, [2, 28]);
  const puddles = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, rx = 30 + r() * 120, ry = 15 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, '#383838'); gr.addColorStop(0.7, '#484848'); gr.addColorStop(1, 'rgba(200,200,200,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, 7); g.fill(); } }, [2, 28]); puddles.colorSpace = THREE.NoColorSpace;
  const road = add(new THREE.PlaneGeometry(14, 200), std({ map: asphalt, roughnessMap: puddles, roughness: 1, metalness: 0.15, color: 0x9aa4b4 }), 0, 0, 0, false); road.rotation.x = -Math.PI / 2;
  const lane = canvasTex(64, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(190,190,170,.4)'; for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 6, y, 12, 64); }, [1, 20]);
  const lm = add(new THREE.PlaneGeometry(0.6, 200), std({ map: lane, transparent: true, roughness: 0.6 }), 0, 0.006, 0, false); lm.rotation.x = -Math.PI / 2;
  const plain = std({ color: 0x24262a, roughness: 0.95 }), metal = std({ color: 0x1c1e21, metalness: 0.7, roughness: 0.45 });
  let n = 0; for (const side of [-1, 1]) {
    add(new THREE.BoxGeometry(4, 0.18, 200), std({ color: 0x23272d, roughness: 0.85 }), side * 9, 0.09, 0);
    for (let z = 34; z > -90;) { const w = 9 + r() * 8, h = 11 + r() * 12, d = 10, cols = Math.max(2, Math.round(w / 2.6)), rows = Math.max(3, Math.round(h / 3.1)), x = side * (11 + d / 2), cz = z - w / 2; n++;
      const tex = facade(100 + n * 13 + seed, cols, rows), mats = Array(6).fill(plain); mats[side > 0 ? 1 : 0] = std({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.9 });
      add(new THREE.BoxGeometry(d, h, w), mats, x, h / 2, cz); add(new THREE.BoxGeometry(d + 0.6, 0.4, w + 0.4), plain, x, h + 0.2, cz);
      for (let j = 1; j < rows; j += 2) for (let i = 0; i < cols; i++) if ((i + j + n) % 3 === 0) { const y = j * h / rows, bz = cz - w / 2 + (i + 0.5) * w / cols; add(new THREE.BoxGeometry(0.9, 0.12, 1.6), plain, side * 10.6, y + 0.2, bz); add(new THREE.BoxGeometry(0.06, 0.8, 1.6), metal, side * 10.17, y + 0.6, bz, false); }
      z -= w + 0.3; }
    for (let z = 20; z > -80; z -= 14) { add(new THREE.CylinderGeometry(0.07, 0.1, 7, 8), metal, side * 7.6, 3.5, z); add(new THREE.BoxGeometry(1.6, 0.1, 0.1), metal, side * 6.9, 6.95, z, false); }
  }
  const wreck = (x, z, ry, c) => { const g = new THREE.Group(), box = (w, h, d, y, zz, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(0, y, zz); g.add(o); }; const m = std({ color: c, roughness: 0.55, metalness: 0.5 }); box(1.8, 0.55, 4.2, 0.55, 0, m); box(1.55, 0.5, 2.1, 1.05, -0.2, std({ color: 0x0a0c10, roughness: 0.15, metalness: 0.4 })); box(1.5, 0.06, 1.9, 1.33, -0.2, m);
    for (const wx of [-0.85, 0.85]) for (const wz of [-1.3, 1.3]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 16).rotateZ(Math.PI / 2), std({ color: 0x0b0b0c, roughness: 0.9 })); o.position.set(wx, 0.34, wz); g.add(o); } g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.position.set(x, 0, z); g.rotation.set(0, ry, 0.03); scene.add(g); };
  wreck(5.6, -6, 0.15, 0x3b2a22); wreck(-5.4, -20, -0.3, 0x2a3138); wreck(5.3, -34, 0.05, 0x40403a);
  for (let i = 0; i < 70; i++) { const s = 0.05 + r() * 0.2, side = r() < 0.5 ? -1 : 1, o = add(new THREE.BoxGeometry(s, s * 0.5, s * 1.4), plain, side * (4.6 + r() * 2.2), s * 0.25, 10 - r() * 50); o.rotation.y = r() * 6; }
  return { moon: ml, fill };
}
