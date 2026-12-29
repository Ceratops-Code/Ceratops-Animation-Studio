import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const catalog = JSON.parse(readFileSync('.agents/plugins/marketplace.json', 'utf8'));
assert.equal(catalog.plugins.length, 1);
const [entry] = catalog.plugins;
assert.equal(entry.source.source, 'local');
const root = entry.source.path;
const plugin = JSON.parse(readFileSync(join(root, '.codex-plugin/plugin.json'), 'utf8'));
assert.equal(plugin.name, entry.name);
assert.equal(plugin.name, catalog.name);
assert.match(plugin.version, /^\d+\.\d+\.\d+$/);

const skills = join(root, plugin.skills);
const names = [
  'make-2d-video', 'make-3d-video', 'master-prompt', 'new-video',
  'render-video', 'tripo-characters', 'video-sound', 'video-styles',
];
assert.deepEqual(readdirSync(skills).sort(), names);
for (const name of names) {
  const path = join(skills, name, 'SKILL.md');
  const body = readFileSync(path, 'utf8');
  assert.ok(body.startsWith(`---\nname: ${name}\ndescription: "`), path);
  for (const match of body.matchAll(/\]\(([^)]+)\)/g)) {
    assert.ok(existsSync(join(dirname(path), match[1])), `${path}: ${match[1]}`);
  }
}

for (const name of ['make-2d-video', 'make-3d-video']) {
  const kit = join(skills, name, 'kit');
  const pkg = JSON.parse(readFileSync(join(kit, 'package.json'), 'utf8'));
  assert.equal(pkg.type, 'module');
  assert.ok(pkg.dependencies.playwright && pkg.dependencies.three);
  for (const file of readdirSync(kit, { recursive: true })) {
    if (file.endsWith('.js') || file.endsWith('.mjs')) {
      execFileSync(process.execPath, ['--check', join(kit, file)], { stdio: 'inherit' });
    }
  }
}
execFileSync('uv', [
  'run', '--project', 'scripts', '--locked', 'python',
  join(skills, 'make-2d-video/kit/tools/verify_kit.py'),
], { stdio: 'inherit' });
const subtitleTest = `
from parse_script import parse_srt_vtt
cue = "WEBVTT\\n\\n00:00:01.000 --> 00:00:03.000 align:start position:0%\\n<b>Hello</b>\\nworld"
assert parse_srt_vtt(cue) == [{"start": 1, "end": 3, "text": "Hello world"}]
srt = "1\\n00:00:01,000 --> 00:00:03,000\\nHello world"
assert parse_srt_vtt(srt) == parse_srt_vtt(cue)
`;
execFileSync('uv', [
  'run', '--project', 'scripts', '--locked', 'python', '-B', '-c',
  'import sys; sys.path.insert(0, sys.argv[1]); ' + subtitleTest,
  join(skills, 'make-2d-video/kit/tools'),
], { stdio: 'inherit' });
console.log('Plugin catalog, eight skills, references and both engines passed.');
