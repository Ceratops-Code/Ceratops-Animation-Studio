//   const src = await loadMotion('/project/motions/dance.fbx');
//   hero.addClip('dance', retarget(src, hero));   hero.pose('dance', t);
// Transfer a motion from Mixamo FBX, CMU BVH or GLB.
// Apply each source bone’s world-space rotation relative to rest to the corresponding target bone.
import * as THREE from 'three';
import { findBones } from './anim.js';

export async function loadMotion(url) {
  const ext = url.split('?')[0].split('.').pop().toLowerCase(); let root, clips;
  if (ext === 'fbx') { const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js'); root = await new FBXLoader().loadAsync(url); clips = root.animations; }
  else if (ext === 'bvh') { const { BVHLoader } = await import('three/addons/loaders/BVHLoader.js'); const r = await new BVHLoader().loadAsync(url); root = new THREE.Group(); root.add(r.skeleton.bones[0]); clips = [r.clip]; }
  else if (ext === 'glb' || ext === 'gltf') { const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'); const g = await new GLTFLoader().loadAsync(url); root = g.scene; clips = g.animations; }
  else throw new Error(`Motion ${url}: supported formats are .fbx, .bvh and .glb`);
  if (!clips.length) throw new Error(`No animation in ${url}. Download Mixamo FBX Binary with a character or Without Skin.`);
  return { root, clips, url };
}
const p = new THREE.Vector3(), s = new THREE.Vector3();
const wq = o => { const q = new THREE.Quaternion(); o.matrixWorld.decompose(p, q, s); return q; }, wp = o => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
const yawOf = b => { const k = ['upperArm', 'thigh'].find(k => b['L' + k] && b['R' + k]); if (!k) return new THREE.Quaternion(); const d = wp(b['L' + k]).sub(wp(b['R' + k])); return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-d.z, d.x)); };
const legLen = b => Math.abs(wp(b.hips).y - wp(b.Lfoot || b.Lshin).y) || 1;
// Select a clip by index or name, trim it in seconds and use inPlace to remove travel.
export function retarget(src, hero, { clip = 0, from = 0, to = null, inPlace = true, fps = 30 } = {}) {
  if (!hero.rig) throw new Error('Motion transfer requires a skeleton.');
  const c = typeof clip === 'number' ? src.clips[clip] : src.clips.find(x => x.name === clip); if (!c) throw new Error(`Unknown motion «${clip}». Available: ${src.clips.map(x => x.name).join(', ')}`);
  const sb = findBones(src.root).b, tb = hero.rig.bones, keys = Object.keys(tb).filter(k => sb[k]); if (!sb.hips || keys.length < 8) throw new Error(`Unrecognized skeleton in ${src.url}. Matched ${keys.length} bones. Use a humanoid rig.`);
  src.root.updateMatrixWorld(true); const yaw = yawOf(sb).invert(), yawI = yaw.clone().invert(), sRest = {}; for (const k of keys) sRest[k] = wq(sb[k]).invert();
  const obj = hero.obj, saved = [obj.parent, obj.position.clone(), obj.quaternion.clone()]; obj.parent?.remove(obj); obj.position.set(0, 0, 0); obj.quaternion.identity();
  hero.pose('tpose', 0); obj.updateMatrixWorld(true); const hip0 = hero.rig.rest.get(tb.hips).p.clone(), k = legLen(tb) / legLen(sb), hipInv = tb.hips.parent.matrixWorld.clone().invert(), set = new Map(keys.map(x => [tb[x], x])), order = []; obj.traverse(o => set.has(o) && order.push(o));
  const mixer = new THREE.AnimationMixer(src.root); mixer.clipAction(c).play(); to ??= c.duration; const n = Math.max(2, Math.round((to - from) * fps) + 1), times = new Float32Array(n), QT = new Map(order.map(o => [o, new Float32Array(n * 4)])), PT = new Float32Array(n * 3); let start = null, footLow = Infinity;
  const q = new THREE.Quaternion(), D = {};
  for (let i = 0; i < n; i++) {
    times[i] = (to - from) * i / (n - 1); mixer.setTime(Math.min(from + times[i], c.duration - 1e-4)); src.root.updateMatrixWorld(true);
    for (const b of order) { const x = set.get(b); q.copy(wq(sb[x])).multiply(sRest[x]).premultiply(yaw).multiply(yawI).multiply(hero.rig.rest.get(b).q).premultiply(wq(b.parent).invert()); const A = QT.get(b); if (i && q.dot(D.p ||= new THREE.Quaternion()) && q.dot(D.p.fromArray(A, i * 4 - 4)) < 0) q.set(-q.x, -q.y, -q.z, -q.w); b.quaternion.copy(q); b.updateMatrixWorld(true); q.toArray(A, i * 4); }
    const h = wp(sb.hips).applyQuaternion(yaw); start ||= h.clone(); footLow = Math.min(footLow, ...['Lfoot', 'Rfoot', 'Ltoe', 'Rtoe'].filter(x => sb[x]).map(x => wp(sb[x]).y));
    PT.set([inPlace ? 0 : (h.x - start.x) * k, h.y, inPlace ? 0 : (h.z - start.z) * k], i * 3);
  }
  // Foot height in the rest pose.
  const foot0 = Math.min(...['Lfoot', 'Ltoe'].filter(x => tb[x]).map(x => hero.rig.rest.get(tb[x]).p.y), hip0.y);
  for (let i = 0; i < n; i++) { p.set(hip0.x + PT[i * 3], (PT[i * 3 + 1] - footLow) * k + foot0, hip0.z + PT[i * 3 + 2]).applyMatrix4(hipInv); p.toArray(PT, i * 3); }
  const tracks = order.map(o => new THREE.QuaternionKeyframeTrack(o.name + '.quaternion', times, QT.get(o))); tracks.push(new THREE.VectorKeyframeTrack(tb.hips.name + '.position', times, PT));
  obj.position.copy(saved[1]); obj.quaternion.copy(saved[2]); saved[0]?.add(obj); hero.pose('idle', 0); return new THREE.AnimationClip(c.name || 'move', to - from, tracks);
}
