// Assemble the film and render a frame at time t in seconds.
import { THREE, renderer, W, H } from './lib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';

const Q = new URLSearchParams(location.search), check = Q.get('check');
const { FILM } = await import(check ? '/engine/check.js' : '/project/timeline.js');
const range = (Q.get('range') || '').split('-').map(Number), only = Q.get('shots')?.split(','), end = Math.max(...FILM.shots.map(s => s.end));
const shots = [];
for (const s of FILM.shots) {
  // Load only requested shots.
  if (only && !only.includes(s.id)) continue; if (range.length === 2 && (s.end <= range[0] || s.start >= range[1])) continue;
  try { const mod = s.init ? { default: s } : await import(`/project/shots/${s.id}.js`); shots.push({ ...s, ...(await mod.default.init(s)) }); console.log('Scene ready: ' + s.id); }
  catch (e) { console.log(`ERROR scene ${s.id}: ${e.stack || e}`); shots.push({ ...s, missing: true }); }
}
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setSize(W, H);
const rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera()); composer.addPass(rp);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.7, 0.55, 0.85); composer.addPass(bloom);
const vig = new ShaderPass(VignetteShader); vig.uniforms.offset.value = 1.0; vig.uniforms.darkness.value = 1.0; composer.addPass(vig); composer.addPass(new OutputPass());
// Use a purple frame for a failed shot.
const miss = new THREE.Scene(); miss.background = new THREE.Color(0x880088); const missCam = new THREE.PerspectiveCamera();
window.renderAt = t => {
  const s = shots.find(x => t >= x.start && t < x.end) || shots[shots.length - 1];
  if (!s || s.missing) { renderer.toneMappingExposure = 1; rp.scene = miss; rp.camera = missCam; composer.render(); return 'SCENE FAILED ' + (s?.id || ''); }
  const lt = t - s.start; s.update(lt, t); const b = s.bloom || {}; bloom.strength = b.strength ?? 0.7; bloom.radius = b.radius ?? 0.55; bloom.threshold = b.threshold ?? 0.85;
  // Fade to black over the specified seconds.
  let k = 1; if (s.fadeIn) k = Math.min(k, lt / s.fadeIn); if (s.fadeOut) k = Math.min(k, (s.end - t) / s.fadeOut);
  renderer.toneMappingExposure = (s.exposure ?? 1.3) * Math.max(0, k); rp.scene = s.scene; rp.camera = s.camera; s.camera.aspect = W / H; s.camera.updateProjectionMatrix(); composer.render(); return s.id;
};
const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info'); window.GPU = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?';
window.SHOT_RANGES = shots.map(({ start, end }) => [start, end]);
window.FILM_END = end; window.FPS = FILM.fps || 24; window.VOICE = FILM.voice ? '/project/' + FILM.voice : null; window.READY = true;
