// Use --check to compare the original pose, idle, walk, run, talk and wave for each model.
import { THREE, makeHero, makeProp, envMap } from './lib.js';
const files = await (await fetch('/models.json')).json();
export const FILM = { fps: 24, shots: files.map((f, i) => ({ id: f.file, start: i, end: i + 1, async init() {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100); scene.background = new THREE.Color(0x59616b); scene.environment = envMap('night'); scene.add(new THREE.HemisphereLight(0xffffff, 0x606060, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(3, 6, 6); sun.castShadow = true; scene.add(sun); const fl = new THREE.GridHelper(12, 24, 0x222222, 0x444444); scene.add(fl); camera.position.set(0, 1.4, 11.6); camera.lookAt(0, 0.9, 0);
  const acts = []; for (let k = 0; k < (f.bones ? 6 : 4); k++) { const a = f.bones ? await makeHero(f.file, { height: 1.75 }) : await makeProp(f.file, { width: 1.4 }); a.obj.position.x = f.bones ? (k - 2.5) * 1.6 + (k > 0 ? 0.25 : -0.25) : (k - 1.5) * 1.75; if (!f.bones) { a.obj.position.y = 0.9; a.obj.rotation.y = k * Math.PI / 2; } scene.add(a.obj); acts.push(a); }
  return { scene, camera, exposure: 1, bloom: { strength: 0 }, update(lt) { if (!f.bones) return; acts[0].pose('tpose', 0); acts[1].pose('idle', 1); acts[2].pose('walk', lt); acts[2].obj.rotation.y = 1.2; acts[3].pose('run', lt); acts[3].obj.rotation.y = 1.2; acts[4].pose('idle', 1, { talk: 1 }); acts[5].pose('idle', 1, { wave: 1 }); } };
} })) };
