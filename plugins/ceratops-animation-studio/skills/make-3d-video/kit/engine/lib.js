// Rendering, lights, character and prop loading, and effects.
// Use frame time and seeded randomness for repeatable images.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { makeRig, layer, mixv, PERIOD } from './anim.js';
export { THREE, SkeletonUtils };

const Q = new URLSearchParams(location.search);
export const H = +(Q.get('res') || 720), W = Math.round(H * 16 / 9 / 2) * 2;

// ---------- Rendered in ----------
// Rendering
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
// Utilities
export const rng = (seed = 1) => { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
// Progress from zero to one between a and b.
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const ease = { inOut: x => x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2, out: x => 1 - (1 - x) ** 3, in: x => x * x * x, outBack: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 };
// Turn from a toward b.
export const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; }
export const glowTex = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
// Values above one produce bloom for eyes, lenses and bulbs.
export const glowSprite = (color, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); return s; };
export const RED = new THREE.Color(8, 0.25, 0.15), WARM = 0xffb469;
// Move the camera smoothly between two positions and two targets.
export function shotCam(cam, k, pos, look, t = 0, shake = 0.012) { const a = new THREE.Vector3(...pos[0]).lerp(new THREE.Vector3(...pos[1]), k), b = new THREE.Vector3(...look[0]).lerp(new THREE.Vector3(...look[1]), k); a.x += Math.sin(t * 1.3) * shake; a.y += Math.sin(t * 1.7 + 1) * shake; cam.position.copy(a); cam.lookAt(b); }
// Use night for cool sky reflections or warm for a room with a lamp.
export function envMap(kind = 'night') {
  const es = new THREE.Scene(), sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true })), night = kind === 'night';
  const lo = new THREE.Color(night ? 0x05080e : 0x0d0806), hi = new THREE.Color(night ? 0x2a4466 : 0x4a3020);
  const pos = sky.geometry.attributes.position, col = []; for (let i = 0; i < pos.count; i++) { const c = lo.clone().lerp(hi, Math.max(0, pos.getY(i) / 50) ** 0.7); col.push(c.r, c.g, c.b); }
  sky.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); es.add(sky);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 8), new THREE.MeshBasicMaterial({ color: night ? new THREE.Color(6, 7, 9) : new THREE.Color(9, 6, 3) })); lamp.position.set(-20, 30, -30); es.add(lamp);
  return new THREE.PMREMGenerator(renderer).fromScene(es, 0.02).texture;
}
// Aim the spotlight in world coordinates with beam.aim(start, end).
export function makeBeam(scene, { color = 0xff2a1a, intensity = 260, angle = 0.2, opacity = 0.065, distance = 40 } = {}) {
  const spot = new THREE.SpotLight(color, intensity, distance, angle, 0.55, 1.6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005; scene.add(spot, spot.target);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1, 1, 40, 1, true).translate(0, -0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, o: { value: opacity } },
    vertexShader: 'varying vec3 n, e; varying float y; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); e = normalize(-p.xyz); y = -position.y; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 c; uniform float o; varying vec3 n, e; varying float y; void main() { float k = pow(abs(dot(normalize(n), normalize(e))), 2.2); gl_FragColor = vec4(c * 2.0, o * k * mix(1.6, 0.35, y)); }' })); scene.add(cone);
  const down = new THREE.Vector3(0, -1, 0);
  return { spot, cone, aim(from, to) { spot.position.copy(from); spot.target.position.copy(to); spot.target.updateMatrixWorld(); const d = to.clone().sub(from), L = d.length(), r = Math.tan(angle) * L; cone.position.copy(from); cone.quaternion.setFromUnitVectors(down, d.normalize()); cone.scale.set(r, L, r); } };
}
// Model loading
const loader = new GLTFLoader(), cache = {};
const fileUrl = f => '/project/models/' + (/\.(glb|gltf)$/i.test(f) ? f : f + '.glb');
async function load(f) { return (cache[f] ||= (async () => { const u = fileUrl(f), r = await fetch(u, { method: 'HEAD' }); if (!r.ok) { console.log(`Missing model ${f}. Using a placeholder.`); return null; } try { return (await loader.loadAsync(u)).scene; } catch (e) { console.log(`ERROR Could not load model ${f}: ${e.message}. Re-export as GLB without Draco compression.`); return null; } })()); }
const solid = o => o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } });
const bbox = o => { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); };
// Rigged character options include height in meters, eyes, turn in degrees and a robot or human placeholder.
export async function makeHero(file, { height = 1.75, eyes = null, turn = 0, dummy = 'human' } = {}) {
  const src = await load(file), inner = src ? SkeletonUtils.clone(src) : dummyFigure(dummy), wrap = new THREE.Group(); wrap.add(inner); solid(inner);
  let b = bbox(wrap); inner.scale.multiplyScalar(height / (b.max.y - b.min.y));
  b = bbox(wrap); inner.position.y -= b.min.y; inner.position.x -= (b.min.x + b.max.x) / 2; inner.position.z -= (b.min.z + b.max.z) / 2;
  const rig = makeRig(wrap, inner, file); if (!rig && turn) inner.rotation.y += turn * Math.PI / 180;
  const pivot = new THREE.Group(); pivot.add(wrap); wrap.rotation.y = rig ? turn * Math.PI / 180 : 0;
  const head = rig?.bones.head;
  if (eyes && head) { const e = { color: RED, size: 0.03 * height, dx: 0.017 * height, up: 0.052 * height, fwd: 0.075 * height, ...(eyes === true ? {} : eyes) }; pivot.updateMatrixWorld(true); const hw = new THREE.Vector3(), hs = new THREE.Vector3(); head.getWorldPosition(hw); head.getWorldScale(hs);
    for (const k of [-1, 1]) { const sp = glowSprite(e.color, e.size / hs.x); sp.position.copy(head.worldToLocal(hw.clone().add(new THREE.Vector3(k * e.dx, e.up, e.fwd)))); head.add(sp); } }
  const mixer = new THREE.AnimationMixer(inner), clips = {}; let speeds = {};
  const act = { obj: pivot, inner, rig, head, height, real: !!src,

    // Choose a procedural pose or a clip registered with addClip.
    // Mix a second motion and adjust gaze, wave, hand and talk independently.
    pose(name, t = 0, o = {}) {
      if (!rig) return;
      if (clips[name]) { for (const a of Object.values(clips)) a.setEffectiveWeight(0); const a = clips[name], d = a.getClip().duration; a.time = ((t % d) + d) % d; a.setEffectiveWeight(1); mixer.update(0); return; }
      let P = rig.make(name, t); if (o.mix && o.mix[2] > 0) P = mixv(P, rig.make(o.mix[0], o.mix[1]), o.mix[2]); rig.apply(layer(P, t, o));
    },
    // Use a clip from retarget.js.
    addClip(name, clip) { const a = mixer.clipAction(clip); a.play(); a.setEffectiveWeight(0); clips[name] = a; },

    // Travel at the gait speed in meters per second to keep feet planted.
    speed(name) {
      if (speeds[name]) return speeds[name]; const f = rig?.bones.Lfoot || rig?.bones.Lshin, T = PERIOD[name]; if (!f || !T) return 1;
      const N = 80, z = [], y = [], v = new THREE.Vector3(); for (let i = 0; i <= N; i++) { act.pose(name, T * i / N); v.setFromMatrixPosition(f.matrixWorld); wrap.worldToLocal(v); z.push(v.z); y.push(v.y); }
      const lo = Math.min(...y), hi = Math.max(...y); let s = 0, n = 0; for (let i = 0; i < N; i++) if (y[i] < lo + (hi - lo) * 0.18 && z[i + 1] < z[i]) { s += z[i] - z[i + 1]; n++; } return (speeds[name] = n ? s / (n * T / N) : 1);
    } };
  act.pose('idle', 0); return act;
}
// Unrigged props use width or height in meters, a turn toward +z and a drone or box placeholder.
export async function makeProp(file, { width, height, turn = 0, dummy = 'box' } = {}) {
  const src = await load(file), o = src ? src.clone(true) : dummyProp(dummy), wrap = new THREE.Group(); wrap.add(o); solid(o); o.rotation.y += turn * Math.PI / 180;
  let b = bbox(wrap), k = height ? height / (b.max.y - b.min.y) : (width || 1) / (b.max.x - b.min.x); o.scale.multiplyScalar(k); b = bbox(wrap); o.position.sub(b.getCenter(new THREE.Vector3())); return { obj: wrap, inner: o, size: b.getSize(new THREE.Vector3()), real: !!src };
}
// Placeholder geometry for missing models
function dummyFigure(kind) {
  const robot = kind === 'robot', M = c => new THREE.MeshStandardMaterial({ color: c, roughness: robot ? 0.35 : 0.85, metalness: robot ? 0.75 : 0 }), body = M(robot ? 0x7d8794 : 0x8a5a78), limb = M(robot ? 0x565e69 : 0xc99a7c), root = new THREE.Group();
  const B = (n, p, x, y, z) => { const b = new THREE.Bone(); b.name = 'mixamorig' + n; b.position.set(x, y, z); p.add(b); return b; };
  const seg = (b, x, y, z, r, m) => { const L = Math.hypot(x, y, z), g = robot ? new THREE.BoxGeometry(r * 1.8, L, r * 1.8) : new THREE.CapsuleGeometry(r, Math.max(0.01, L - r), 6, 14), o = new THREE.Mesh(g, m); o.position.set(x / 2, y / 2, z / 2); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize()); b.add(o); };
  const hips = B('Hips', root, 0, 0.95, 0), sp = B('Spine', hips, 0, 0.12, 0), s1 = B('Spine1', sp, 0, 0.14, 0), s2 = B('Spine2', s1, 0, 0.14, 0), neck = B('Neck', s2, 0, 0.14, 0), head = B('Head', neck, 0, 0.08, 0);
  seg(hips, 0, 0.14, 0, 0.15, body); seg(sp, 0, 0.16, 0, 0.15, body); seg(s1, 0, 0.28, 0, 0.17, body); seg(neck, 0, 0.1, 0, 0.055, limb);
  const hd = new THREE.Mesh(robot ? new THREE.BoxGeometry(0.22, 0.24, 0.22) : new THREE.SphereGeometry(0.13, 24, 16), limb); hd.position.set(0, 0.12, 0.01); head.add(hd); const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), limb); nose.position.set(0, 0.11, 0.14); head.add(nose);
  if (!robot) for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.2 })); e.position.set(k * 0.045, 0.15, 0.125); head.add(e); }
  for (const [S, k] of [['Left', 1], ['Right', -1]]) {
    const sh = B(S + 'Shoulder', s2, k * 0.06, 0.08, 0), a = B(S + 'Arm', sh, k * 0.14, 0, 0), f = B(S + 'ForeArm', a, k * 0.27, 0, 0), h = B(S + 'Hand', f, k * 0.25, 0, 0); seg(a, k * 0.27, 0, 0, 0.05, body); seg(f, k * 0.25, 0, 0, 0.042, limb); seg(h, k * 0.13, 0, 0, 0.04, limb);
    const t = B(S + 'UpLeg', hips, k * 0.1, -0.03, 0), l = B(S + 'Leg', t, 0, -0.42, 0), ft = B(S + 'Foot', l, 0, -0.42, 0), toe = B(S + 'ToeBase', ft, 0, -0.05, 0.13); seg(t, 0, -0.42, 0, 0.075, body); seg(l, 0, -0.42, 0, 0.055, limb); const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.25), body); shoe.position.set(0, -0.04, 0.06); ft.add(shoe); }
  return root;
}
function dummyProp(kind) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x4a515b, metalness: 0.7, roughness: 0.4 }); if (kind !== 'drone') { g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m)); return g; }
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12).scale(1, 0.6, 1.2), m)); for (const x of [-1, 1]) for (const z of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5).rotateZ(Math.PI / 2), m); a.position.set(x * 0.25, 0, z * 0.2); a.rotation.y = -x * z * 0.6; const r = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 24), m); r.position.set(x * 0.46, 0.06, z * 0.34); g.add(a, r); } return g;
}
