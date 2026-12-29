// The woman in the cellar waves and speaks.
import { THREE, makeHero, shotCam, yawTo, ease, prog } from '/engine/lib.js';
import { buildCellar } from '/sets/cellar.js';

export default { async init({ start, end }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 50), D = end - start, set = buildCellar(scene);
  const grandma = await makeHero('grandma', { height: 1.55, dummy: 'human' }); grandma.obj.position.set(0.25, 0, -0.9); scene.add(grandma.obj);
  return { scene, camera, fadeOut: 0.3, exposure: 1.25, bloom: { strength: 0.35 }, update(lt) {
    set.update(lt); shotCam(camera, ease.inOut(prog(lt, 0, D)), [[-0.75, 1.35, 2.9], [-0.35, 1.3, 1.9]], [[0.15, 0.95, -0.9], [0.2, 1.05, -0.9]], lt);
    grandma.obj.rotation.y = yawTo(grandma.obj.position, camera.position) * 0.8;
    const wave = prog(lt, 0, 0.35) * (1 - prog(lt, 1.35, 1.75)), talk = prog(lt, 1.3, 1.7);
    grandma.pose('idle', lt, { wave: ease.inOut(wave), talk: ease.inOut(talk), look: [0, -2] });
  } };
} };
