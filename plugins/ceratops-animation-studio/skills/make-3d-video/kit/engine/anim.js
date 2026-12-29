// Procedural motion for Tripo and Mixamo skeletons. No downloaded clips required.
// Poses use character coordinates. Forward is +z, the left arm points along +x, and up is +y.
// This convention works with either a T-pose or an A-pose and arbitrary bone orientations.
import * as THREE from 'three';
// Bone name matching
const RX = {
  hips: /^(hips?|pelvis)$/, spine: /^(spine|spine0*|waist|abdomen|lowerback)$/, chest: /^(spine0*1|chest)$/, upperChest: /^(spine0*2|upperchest)$/, spine3: /^spine0*3$/,
  neck: /^(neck|neck0*1|necktwist0*1)$/, head: /^head$/,
  shoulder: /^(shoulder|clavicle|collar)$/, upperArm: /^(arm|upperarm)$/, foreArm: /^(forearm|lowerarm)$/, hand: /^(hand|wrist)$/,
  thigh: /^(upleg|upperleg|thigh)$/, shin: /^(leg|lowerleg|calf|shin)$/, foot: /^(foot|ankle)$/, toe: /^(toebase|toe|toes|ball)$/,
};
const CENTER = ['hips', 'spine', 'chest', 'upperChest', 'spine3', 'neck', 'head'], SIDE = ['shoulder', 'upperArm', 'foreArm', 'hand', 'thigh', 'shin', 'foot', 'toe'];
export const BONE_LABELS = { hips: 'hips', spine: 'spine', chest: 'chest', neck: 'neck', head: 'head', upperArm: 'upper arm', foreArm: 'forearm', hand: 'hand', thigh: 'thigh', shin: 'shin', foot: 'foot', toe: 'toe' };
// Split names such as mixamorig:LeftForeArm, L_Forearm, upperarm_l and Bip01 R Calf into side and bone.
function split(name) {
  let n = name.replace(/^.*?mixamorig\d*[:_]?/i, '').replace(/^bip\d+[ _]?/i, '').replace(/^(def|org)[-_. ]/i, ''), side = '';
  let m = /^(left|right)[-_. ]?(.+)$/i.exec(n) || /^([lr])[-_. ](.+)$/i.exec(n); if (m) { side = m[1][0].toUpperCase(); n = m[2]; }
  else if ((m = /^(.+?)[-_. ](left|right|[lr])$/i.exec(n))) { side = m[2][0].toUpperCase(); n = m[1]; }
  else if ((m = /^([LR])([A-Z].+)$/.exec(n))) { side = m[1]; n = m[2]; }
  return [side, n.toLowerCase().replace(/[^a-z0-9]/g, '')];
}
export function findBones(root) {
  const b = {}, fingers = []; let any = 0;
  root.traverse(o => {
    if (!o.isBone) return; any++; const [side, n] = split(o.name);
    if (side) { for (const k of SIDE) if (RX[k].test(n) && !b[side + k]) { b[side + k] = o; return; } if (/(index|middle|ring|pinky|little)/.test(n)) fingers.push([side, o]); }
    else for (const k of CENTER) if (RX[k].test(n) && !b[k]) { b[k] = o; return; }
  });
  // Use the thigh parent if the pelvis has an unfamiliar name.
  if (!b.hips && b.Lthigh) b.hips = b.Lthigh.parent;

  // Shift one-based spine chains such as Spine01 and Spine02 down one slot.
  const sp = ['spine', 'chest', 'upperChest', 'spine3'].map(k => b[k]).filter(Boolean); ['spine', 'chest', 'upperChest', 'spine3'].forEach((k, i) => { if (sp[i]) b[k] = sp[i]; else delete b[k]; });
  return { b, fingers, any };
}
// Procedural poses
const D2R = Math.PI / 180, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
const bump = (p, c, w) => { let d = Math.abs(((p - c) % 1 + 1.5) % 1 - 0.5); return d >= w ? 0 : (0.5 + 0.5 * cos(Math.PI * d / w)); };
const arm = (out, swing, flex, tw = 0) => { const s = swing * D2R, e = (swing + flex) * D2R; return { u: [out, -cos(s), sin(s)], f: [out * 0.8, -cos(e), sin(e)], tw, curl: 14 }; };
const base = () => ({ hips: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], lift: 0, side: 0,
  L: { thigh: 0, abd: 3, knee: 0, foot: 0, ...arm(0.2, 2, 12) }, R: { thigh: 0, abd: 3, knee: 0, foot: 0, ...arm(0.2, 2, 12) } });
// Walking, marching and running use the same gait with different parameters.
function gait(t, o) {
  const P = base(), ph = t / o.period;
  for (const [s, off] of [['L', 0], ['R', 0.5]]) {
    const p = ((ph + off) % 1 + 1) % 1, c = cos(TAU * p), L = P[s];
    L.thigh = o.bias + o.amp * c + (o.high || 0) * bump(p, 0.8, 0.28);
    L.knee = o.kneeMin + o.kneeHit * bump(p, 0.14, 0.14) + o.knee * bump(p, 0.74, 0.27);
    // Positive sole rotation points the toes down.
    const sole = -o.heel * bump(p, 0.0, 0.12) + o.toe * bump(p, 0.62, 0.2);
    L.foot = sole + L.thigh - L.knee;
    Object.assign(L, arm(o.armOut, -o.arm * c + o.armBias, o.elbow + o.elbowK * (0.5 - 0.5 * c)));
  }
  const s1 = sin(TAU * ph), c1 = cos(TAU * ph), c2 = cos(2 * TAU * ph);
  P.hips = [o.lean * 0.4, -o.twist * c1, o.sway * s1]; P.spine = [o.lean * 0.3, o.twist * c1, -o.sway * s1]; P.chest = [o.lean * 0.3 + c2 * o.nod, o.twist * c1, 0]; P.neck = [-o.lean * 0.5, -o.twist * 0.6 * c1, 0]; P.head = [-o.lean * 0.3 - c2 * o.nod, -o.twist * 0.4 * c1, 0];
  P.side = o.shift * s1; P.lift = o.fly * Math.max(0, cos(2 * TAU * (ph - 0.02)));
  return P;
}
const WALK = { period: 1.1, amp: 24, bias: 4, kneeMin: 5, kneeHit: 10, knee: 52, heel: 14, toe: 26, arm: 22, armBias: 2, armOut: 0.2, elbow: 14, elbowK: 14, lean: 3, twist: 5, sway: 2.5, nod: 1, shift: 0.02, fly: 0 };
const MARCH = { ...WALK, period: 1.0, amp: 23, high: 14, knee: 46, heel: 8, toe: 14, arm: 30, elbow: 8, elbowK: 10, lean: 0, twist: 2.5, sway: 1, nod: 0, shift: 0.01 };
const RUN = { ...WALK, period: 0.68, amp: 40, bias: 14, kneeMin: 14, kneeHit: 18, knee: 82, heel: 4, toe: 34, arm: 42, armBias: -8, armOut: 0.24, elbow: 82, elbowK: 14, lean: 16, twist: 8, sway: 3, nod: 2, shift: 0.01, fly: 0.07 };
export const MOVES = {
  // Idle breathing
  idle: t => { const P = base(), b = sin(TAU * t / 3.6), w = sin(TAU * t / 7.3); P.spine = [0.6 * b, 0, 1.2 * w]; P.chest = [-1.6 * b, 0, 0]; P.neck = [0.6 * b, 2 * w, 0]; P.head = [0.6 * b, 3 * sin(TAU * t / 6.1 + 1), -1.2 * w]; P.hips = [0, 0, -1.2 * w]; P.side = 0.012 * w;
    for (const s of ['L', 'R']) { Object.assign(P[s], arm(0.2 + 0.015 * b, 2 + 1.5 * sin(TAU * t / 4.4 + (s === 'L' ? 0 : 1.3)), 14 + 2 * b)); P[s].abd = 3.5; } return P; },
  // Walk
  walk: t => gait(t, WALK),
  // March upright with straight arms.
  march: t => gait(t, MARCH),
  // March in place.
  step: t => gait(t, { ...MARCH, amp: 0, bias: 0, high: 48, knee: 78, kneeHit: 0, kneeMin: 2, heel: 0, toe: 22 }),
  // Run
  run: t => gait(t, RUN),
};
export const PERIOD = { walk: WALK.period, march: MARCH.period, step: MARCH.period, run: RUN.period };
const mixv = (a, b, w) => typeof a === 'number' ? a + (b - a) * w : Array.isArray(a) ? a.map((x, i) => mixv(x, b[i], w)) : Object.fromEntries(Object.keys(a).map(k => [k, b[k] === undefined ? a[k] : mixv(a[k], b[k], w)]));
const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// Character skeleton
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler();
const wpos = o => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), wquat = o => { const q = new THREE.Quaternion(); o.matrixWorld.decompose(v1, q, v2); return q; };
// The outer group starts at the origin without rotation. The inner group contains the model. Return null for a missing skeleton.
export function makeRig(wrap, inner, name = 'character') {
  const { b, fingers, any } = findBones(inner);
  if (!any) { console.log(`WARNING ${name}: No skeleton. The character will stand still. Rig it and export the GLB again.`); return null; }
  const need = ['hips', 'Lthigh', 'Rthigh', 'Lshin', 'Rshin', 'LupperArm', 'RupperArm', 'LforeArm', 'RforeArm'], lost = need.filter(k => !b[k]);
  const soft = ['spine', 'chest', 'neck', 'head', 'Lfoot', 'Rfoot', 'Lhand', 'Rhand'].filter(k => !b[k]);
  const say = k => { const s = /^[LR][a-z]/.test(k) ? (k[0] === 'L' ? 'left ' : 'right ') : ''; return s + (BONE_LABELS[s ? k.slice(1) : k] || k); };
  if (lost.length) console.log(`WARNING ${name}: Missing bones: ${lost.map(say).join('; ')}. These parts will stay still. Inspect bone names with --check.`);
  if (soft.length) console.log(`${name}: Optional bones missing: ${soft.map(say).join('; ')}`);
  // Orient the model toward +z using the left-to-right limb positions.
  wrap.updateMatrixWorld(true); const pair = ['upperArm', 'thigh', 'hand'].find(k => b['L' + k] && b['R' + k]);
  if (pair) { const s = wpos(b['L' + pair]).sub(wpos(b['R' + pair])); inner.rotation.y -= Math.atan2(-s.z, s.x); wrap.updateMatrixWorld(true); }
  const rest = new Map(); for (const o of [...Object.values(b), ...fingers.map(f => f[1])]) rest.set(o, { inv: wquat(o.parent).invert(), q: wquat(o), p: wpos(o) });
  const hipsInv = b.hips ? b.hips.parent.matrixWorld.clone().invert() : null;
  const dir = (a, c, fb) => a && c ? rest.get(c).p.clone().sub(rest.get(a).p).normalize() : new THREE.Vector3(...fb);
  const A = {}; for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1; A[s] = { u: dir(b[s + 'upperArm'], b[s + 'foreArm'], [k, 0, 0]) }; A[s].f = b[s + 'hand'] ? dir(b[s + 'foreArm'], b[s + 'hand'], [k, 0, 0]) : A[s].u.clone(); }
  // Save the initial leg angle to account for a wide stance in the file.
  const spread = {}; for (const s of ['L', 'R']) { const d = dir(b[s + 'thigh'], b[s + 'foot'] || b[s + 'shin'], [0, -1, 0]); spread[s] = Math.atan2(d.x * (s === 'L' ? 1 : -1), -d.y) / D2R; }
  // Apply rotation from rest in character coordinates.
  const set = (o, q) => { if (!o) return; const r = rest.get(o); o.quaternion.copy(r.inv).multiply(q).multiply(r.q); };
  const rot = (o, e) => set(o, q1.setFromEuler(eu.set(e[0] * D2R, e[1] * D2R, e[2] * D2R, 'YXZ')));
  const spineN = ['chest', 'upperChest', 'spine3'].filter(k => b[k]);
  const wi = new THREE.Matrix4();
  const tpose = () => { const P = base(); for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1; Object.assign(P[s], { u: [A[s].u.x * k, A[s].u.y, A[s].u.z], f: [A[s].f.x * k, A[s].f.y, A[s].f.z], tw: 0, curl: 0, abd: spread[s] }); } return P; };
  function apply(P) {
    rot(b.hips, P.hips); rot(b.spine, P.spine); for (const k of spineN) rot(b[k], P.chest.map(x => x / spineN.length)); rot(b.neck, P.neck); rot(b.head, P.head);
    for (const s of ['L', 'R']) {
      const k = s === 'L' ? 1 : -1, S = P[s];
      const U = new THREE.Quaternion().setFromUnitVectors(A[s].u, v1.set(S.u[0] * k, S.u[1], S.u[2]).normalize()); set(b[s + 'upperArm'], U);
      const f = v2.set(S.f[0] * k, S.f[1], S.f[2]).normalize().applyQuaternion(q1.copy(U).invert()), F = new THREE.Quaternion().setFromUnitVectors(A[s].f, f);
      F.multiply(q2.setFromAxisAngle(A[s].f, -S.tw * D2R)); set(b[s + 'foreArm'], F);
      const z = (S.abd - spread[s]) * k; rot(b[s + 'thigh'], [-S.thigh, 0, z]); rot(b[s + 'shin'], [S.knee, 0, 0]); rot(b[s + 'foot'], [S.foot, 0, -z]);
    }
    for (const [s, o] of fingers) rot(o, [0, 0, (s === 'L' ? -1 : 1) * P[s].curl]);
    // Place the lowest point of the feet on the ground.
    if (!b.hips) return; const r = rest.get(b.hips); b.hips.position.copy(v1.set(r.p.x, r.p.y, r.p.z).applyMatrix4(hipsInv)); wrap.updateWorldMatrix(true, true); wi.copy(wrap.matrixWorld).invert();
    let low = Infinity; for (const k of ['Lfoot', 'Rfoot', 'Ltoe', 'Rtoe']) if (b[k]) low = Math.min(low, v1.setFromMatrixPosition(b[k].matrixWorld).applyMatrix4(wi).y - rest.get(b[k]).p.y);
    if (!isFinite(low)) low = 0; b.hips.position.copy(v1.set(r.p.x + P.side, r.p.y - low + P.lift, r.p.z).applyMatrix4(hipsInv)); wrap.updateWorldMatrix(false, true);
  }
  const make = (name, t) => { if (name === 'tpose') return tpose(); if (name === 'wake') return mixv(tpose(), MOVES.idle(t), smooth(t / 0.9)); const f = MOVES[name]; if (!f) { console.log(`WARNING: Unknown motion «${name}». Available: ${Object.keys(MOVES).join(', ')}, tpose, wake`); return MOVES.idle(t); } return f(t); };
  return { bones: b, apply, make, rest };
}
// Layer gaze, waving and talking over the base movement.
export function layer(P, t, o = {}) {
  if (o.talk) { const w = o.talk, n = (a, f) => sin(t * a + f) * 0.6 + sin(t * a * 1.7 + f * 2.3) * 0.4, Q = mixv(P, {}, 0);
    Q.head = [P.head[0] + 5 * n(5.1, 0), P.head[1] + 7 * n(2.3, 1), P.head[2] + 4 * n(3.1, 2)]; Q.chest = [P.chest[0] + 2 * n(2.7, 1), P.chest[1] + 4 * n(1.9, 0), P.chest[2]];
    for (const s of ['L', 'R']) { const f = s === 'L' ? 0 : 1.9; Q[s] = { ...P[s], u: [0.38, -1, 0.28 + 0.14 * n(2.6, f)], f: [0.05 + 0.4 * n(2.2, f + 1), 0.25 + 0.5 * n(3.3, f), 1], tw: 25 + 20 * n(2.6, f), curl: 16 }; }
    P = mixv(P, Q, w); }
  if (o.wave) { const s = o.hand === 'L' ? 'L' : 'R', k = sin(TAU * t * 1.7), Q = { ...P, [s]: { ...P[s], u: [0.9, 0.12, 0.28], f: [0.12 + 0.42 * k, 1, 0.22], tw: 90, curl: 3 } }; Q.chest = [P.chest[0], P.chest[1], P.chest[2] + (s === 'R' ? 3 : -3)]; P = mixv(P, Q, o.wave); }
  if (o.look) { const [y = 0, x = 0] = o.look; P = { ...P, chest: [P.chest[0], P.chest[1] + y * 0.15, P.chest[2]], neck: [P.neck[0] + x * 0.4, P.neck[1] + y * 0.35, P.neck[2]], head: [P.head[0] + x * 0.6, P.head[1] + y * 0.5, P.head[2]] }; }
  return P;
}
export { mixv, smooth };
