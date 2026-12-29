// Robots march toward the camera while a drone sweeps the street with a red beam.
import { THREE, makeHero, makeProp, makeBeam, glowSprite, shotCam, ease, prog } from '/engine/lib.js';
import { buildStreet } from '/sets/street.js';

export default { async init({ start, end }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 200), D = end - start; buildStreet(scene);
  const robots = []; for (const [x, z] of [[0, 0], [-1.9, -2.2], [1.9, -2.2], [0, -4.4], [-1.9, -6.6], [1.9, -6.6]]) { const h = await makeHero('robot', { height: 2.3, eyes: true, dummy: 'robot' }); scene.add(h.obj); robots.push({ h, x, z }); }
  // Match travel speed to the march cycle.
  const speed = robots[0].h.speed('march');
  const drone = await makeProp('drone', { width: 1.5, dummy: 'drone' }); scene.add(drone.obj); const lens = glowSprite(new THREE.Color(6, 0.25, 0.15), 0.22); lens.position.set(0, -0.05, drone.size.z / 2); drone.obj.add(lens);
  const beam = makeBeam(scene, { angle: 0.17, intensity: 300 });
  return { scene, camera, fadeIn: 0.4, exposure: 1.45, bloom: { strength: 0.5 }, update(lt) {
    const lead = -5 + speed * lt;
    for (const { h, x, z } of robots) { h.obj.position.set(x, 0, lead + z); h.pose('march', lt, { look: [x ? 0 : 14 * Math.sin(lt * 1.6), 0] }); }
    drone.obj.position.set(1.5 * Math.sin(lt * 0.9 - 0.6), 3.7 + 0.12 * Math.sin(lt * 2.4), lead - 0.4); drone.obj.rotation.set(0.12, 0.35 * Math.sin(lt * 0.9), -0.12 * Math.cos(lt * 0.9));
    beam.aim(drone.obj.position.clone().add(new THREE.Vector3(0, -0.1, 0.35)), new THREE.Vector3(-1.4 + 2.4 * ease.inOut(prog(lt, 0, D)), 0, lead + 2.6));
    shotCam(camera, ease.inOut(prog(lt, 0, D)), [[-2.6, 0.75, 4.6], [-1.6, 1.15, 4.9]], [[0.2, 1.75, -5], [0.1, 1.9, -2]], lt);
  } };
} };
