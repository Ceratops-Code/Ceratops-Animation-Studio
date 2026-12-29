// Render a 3D film with Node.js, Chromium and FFmpeg.
// node render.mjs --project example --check     Inspect model dimensions, bones and orientation.
// node render.mjs --project example --sheet 12  Review the contact sheet.
// node render.mjs --project example --stills 1.2,3.5  Export selected frames.
// node render.mjs --project example --video --res 720  Use 1080 for final output.
// node render.mjs --project example --serve  Preview in a browser.
// Use --fps 24, --range 2-5, --shots s1,s2 or --audio path to override the timeline voice.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process'; import { once } from 'node:events'; import { fileURLToPath } from 'node:url';
const KIT = path.dirname(fileURLToPath(import.meta.url)), a = {}, v = process.argv.slice(2);
for (let i = 0; i < v.length; i++) if (v[i].startsWith('--')) a[v[i].slice(2)] = v[i + 1] && !v[i + 1].startsWith('--') ? v[++i] : true;
const die = m => { console.error('ERROR: ' + m); process.exit(1); };
const project = typeof a.project === 'string' ? (fs.existsSync(path.resolve(a.project)) ? path.resolve(a.project) : path.join(KIT, a.project)) : path.join(KIT, 'example');
if (!fs.existsSync(path.join(project, 'timeline.js'))) die(`Missing timeline.js in ${project}`);
if (!fs.existsSync(path.join(KIT, 'node_modules', 'three'))) die('Run npm install in ' + KIT);
if (!a.serve && spawnSync('ffmpeg', ['-version']).status !== 0) die('FFmpeg is missing. Install it and reopen the terminal.');
const res = +(a.res || 720), out = path.join(project, 'out'); if (![360, 480, 720, 1080].includes(res)) die('--res accepts 360, 480, 720, 1080');
// Read model size, triangle count and bones.
const mdir = path.join(project, 'models'), models = (fs.existsSync(mdir) ? fs.readdirSync(mdir) : []).filter(f => /\.glb$/i.test(f)).map(file => {
  const b = fs.readFileSync(path.join(mdir, file)), m = { file, mb: +(b.length / 1048576).toFixed(1), tris: 0, bones: 0, names: [] };
  try { const j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))); for (const x of j.meshes || []) for (const p of x.primitives) m.tris += (p.indices != null ? j.accessors[p.indices].count : j.accessors[p.attributes.POSITION].count) / 3; m.names = (j.skins?.[0]?.joints || []).map(i => j.nodes[i].name); m.bones = m.names.length; m.draco = (j.extensionsUsed || []).some(e => /draco|meshopt/i.test(e)); } catch (e) { m.bad = e.message; } m.tris = Math.round(m.tris); return m; });
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg' };
const inside = (root, u) => { const p = path.resolve(root, '.' + u); return p === root || p.startsWith(root + path.sep) ? p : null; };
const srv = http.createServer((rq, rs) => {
  let u; try { u = decodeURIComponent(rq.url.split('?')[0]); } catch { rs.writeHead(400); return rs.end(); }
  if (u === '/models.json') { rs.writeHead(200, { 'Content-Type': MIME['.json'] }); return rs.end(JSON.stringify(models)); }
  const p = u === '/' ? path.join(KIT, 'player.html') : u.startsWith('/project/') ? inside(project, u.slice(8)) : inside(KIT, u);
  if (!p || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rs.writeHead(404); return rs.end(); }
  rs.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Length': fs.statSync(p).size }); if (rq.method === 'HEAD') return rs.end(); fs.createReadStream(p).pipe(rs);
}).listen(a.serve ? +(a.port || 5333) : 0, '127.0.0.1'); await once(srv, 'listening'); const url = `http://127.0.0.1:${srv.address().port}/`;
if (a.serve) { console.log('Open in a browser: ' + url + '?res=720   (stop: Ctrl+C)'); await new Promise(() => {}); }

if (a.check) { if (!models.length) die('No .glb files in models');
  for (const m of models) { console.log(`\n${m.file}: ${m.mb} MB, triangles ${m.tris}, bones ${m.bones || 'none (unrigged object)'}${m.bad ? ', unreadable file: ' + m.bad : ''}`); if (m.tris > 60000 || m.mb > 40) console.log('  Large model. Reduce to 10,000–20,000 triangles with Smart Mesh.'); if (m.draco) console.log('  Re-export without Draco or meshopt compression.'); if (m.bones) console.log('  bones: ' + m.names.filter(n => !/index|middle|ring|pinky|thumb/i.test(n)).join(', ')); } }
const { chromium } = await import('playwright'); let br;
try { br = await chromium.launch({ channel: 'chromium', args: ['--disable-extensions', '--ignore-gpu-blocklist', '--enable-gpu', '--enable-unsafe-swiftshader'] }); } catch (e) { die(/Executable doesn't exist/.test(e.message) ? 'Install Chromium with npx playwright install chromium' : e.message); }
const close = async c => { await br.close(); srv.close(); process.exit(c); }; let bad = 0;
const pg = await br.newPage({ viewport: { width: Math.round(res * 16 / 9), height: res } });
pg.on('pageerror', e => { bad++; console.log('Page error: ' + e.message); }); pg.on('console', m => { const t = m.text(); if (/^ERROR/.test(t)) bad++; if (!/GL Driver|GPU stall|THREE\.|KHR_|404/.test(t)) console.log('  ' + t); });
const qs = new URLSearchParams({ render: 1, res }); for (const k of ['shots', 'range']) if (typeof a[k] === 'string') qs.set(k, a[k]); if (a.check) qs.set('check', 1);
const t0 = Date.now(); await pg.goto(url + '?' + qs); await pg.waitForFunction('window.READY===true||!!window.ERR', null, { timeout: 600000 });
const err = await pg.evaluate('window.ERR'); if (err) { console.error('ERROR: ' + err); await close(1); }
const info = await pg.evaluate('({ranges:window.SHOT_RANGES,end:window.FILM_END,fps:window.FPS,voice:window.VOICE,gpu:window.GPU})'); console.log(`Loaded in ${((Date.now() - t0) / 1000).toFixed(1)} s, renderer: ${info.gpu}`); if (/swiftshader|llvmpipe|basic render/i.test(info.gpu)) console.log('  Software rendering is active. Preview with --sheet and --res 480.');
const [requestedStart, requestedEnd] = typeof a.range === 'string' ? a.range.split('-').map(Number) : [0, info.end], fps = +(a.fps || info.fps); if (!(requestedEnd > requestedStart)) { console.error('ERROR: Use --range like this: 2-5'); await close(1); }
// Sample the selected shots in timeline order, excluding gaps between them.
const ranges = [];
for (const [start, end] of info.ranges) {
  const from = Math.max(start, requestedStart), to = Math.min(end, requestedEnd);
  if (to <= from) continue;
  const previous = ranges.at(-1);
  if (previous && previous[1] === from) previous[1] = to;
  else ranges.push([from, to]);
}
if (!ranges.length) { console.error('No shots in the selected range'); await close(1); }
const from = ranges[0][0];
const duration = ranges.reduce((total, [start, end]) => total + (end - start), 0);
fs.mkdirSync(out, { recursive: true });
const grab = async (t, absolute = false) => {
  if (!a.check && !absolute) {
    let offset = t - from;
    for (const [start, end] of ranges) {
      if (offset < end - start) { t = start + offset; break; }
      offset -= end - start;
    }
  }
  if (!ranges.some(([start, end]) => t >= start && t < end)) {
    console.error('Frame outside the selected shots: ' + t);
    await close(1);
  }
   const [id, d] = await pg.evaluate(t => { const id = window.renderAt(t); return [id, document.querySelector('canvas').toDataURL('image/jpeg', 0.95)]; }, t); return [id, Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'), t]; };
const ff = async (args, feed) => { const p = spawn('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); let dead = false; p.stdin.on('error', () => { dead = true; }); const done = once(p, 'close'); await feed(async b => { if (!dead && !p.stdin.write(b)) await Promise.race([once(p.stdin, 'drain'), done]); }); p.stdin.end(); const [c] = await done; if (c !== 0) { console.error('ERROR: FFmpeg failed to write the file'); await close(1); } };
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(2, 14);
if (a.check || a.sheet) { const n = a.check ? models.length : Math.max(2, +(a.sheet === true ? 12 : a.sheet)), cols = a.check ? 1 : Math.min(4, Math.ceil(Math.sqrt(n))), rows = Math.ceil(n / cols), file = path.join(out, a.check ? 'check.jpg' : 'sheet.jpg');
  await ff(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '1', '-i', '-', '-vf', `scale=${a.check ? 1280 : 640}:-2,tile=${cols}x${rows}:padding=6`, '-frames:v', '1', '-update', '1', '-q:v', '3', file], async put => { for (let i = 0; i < n; i++) { const t = a.check ? i + 0.3 : from + duration * (i + 0.5) / n; const [id, b, time] = await grab(t); console.log(`  frame ${i + 1}: ${time.toFixed(2)} s, ${id}`); await put(b); } }); console.log('CONTACT SHEET ' + file); }
if (typeof a.stills === 'string') for (const t of a.stills.split(',').map(Number)) { const [id, b] = await grab(t, true), f = path.join(out, `frame_${t.toFixed(2)}.jpg`); fs.writeFileSync(f, b); console.log(`FRAME ${f} (${id})`); }
if (a.video || !(a.check || a.sheet || a.stills)) {
  const N = Math.round(duration * fps), file = path.join(out, `film_${res}p_${stamp}.mp4`), t1 = Date.now(); let au = typeof a.audio === 'string' ? path.resolve(a.audio) : info.voice ? path.join(project, info.voice.replace('/project/', '')) : null;
  if (au && !fs.existsSync(au)) { console.error('Missing voiceover: ' + au); await close(1); }
  // Match the soundtrack to the same source intervals used for the picture.
  const audio = [];
  if (au) {
    audio.push('-i', au, '-map', '0:v');
    const clips = ranges.map(([start, end], i) =>
      `[1:a]atrim=start=${start}:end=${end},asetpts=PTS-STARTPTS[a${i}]`);
    const inputs = ranges.map((_, i) => `[a${i}]`).join('');
    audio.push('-filter_complex', `${clips.join(';')};${inputs}concat=n=${ranges.length}:v=0:a=1,apad[mix]`,
      '-map', '[mix]', '-c:a', 'aac', '-b:a', '192k');
  }
  await ff(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', ...audio, '-t', String(N / fps), '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-crf', res >= 1080 ? '17' : '20', '-preset', 'medium', '-movflags', '+faststart', file],
    async put => { for (let i = 0; i < N; i++) { const [, b] = await grab(from + i / fps); await put(b); if (i % (fps * 2) === 0) console.log(`  ${i} of ${N} frames, ${Math.round((Date.now() - t1) / 1000)} s`); } });
  if (bad) { fs.unlinkSync(file); await close(2); }
  console.log(`DONE ${file}\nRendered in ${((Date.now() - t1) / 1000).toFixed(1)} s for ${(N / fps).toFixed(1)} s of video, total including setup ${((Date.now() - t0) / 1000).toFixed(1)} s${au ? ', with audio' : ', silent'}`); }
if (bad) console.log(`Assembly errors: ${bad}, see above`); await close(bad ? 2 : 0);
