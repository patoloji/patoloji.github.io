// Recreate the optional offline previews with Blender and Node. No runtime CDN.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const here = file => fileURLToPath(new URL(file, import.meta.url));
const dest = here('../../media/3d/');
const models = { atlas: 'atlas.py', clinicopath: 'chart.py', qupath: 'objective.py' };
const blender = process.argv[2] || 'blender';
mkdirSync(dest, { recursive: true });

await build({
  entryPoints: [here('viewer.mjs')], outfile: join(dest, 'viewer.js'),
  bundle: true, format: 'iife', target: 'es2021', minify: true, legalComments: 'none',
  // Escape shader line endings so GLSL whitespace survives Git's text normalization.
  supported: { 'template-literal': false },
  banner: { js: '/*! Three.js | MIT license in three-license.txt */' },
});
copyFileSync(here('node_modules/three/LICENSE'), join(dest, 'three-license.txt'));

const temporary = mkdtempSync(join(tmpdir(), 'patoloji-models-'));
for (const [id, file] of Object.entries(models)) {
  const glb = join(temporary, id + '.glb');
  execFileSync(blender, ['--background', '--factory-startup', '--python-exit-code', '1',
    '--python', here(file), '--', glb], { stdio: 'inherit' });
  const bytes = readFileSync(glb);
  const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)));
  if (!json.meshes?.length || [...json.buffers, ...(json.images || [])].some(item => item.uri)) {
    throw new Error('Expected a self-contained model for ' + id);
  }
  // Classic scripts also work when visitors open index.html directly from disk.
  const data = gzipSync(bytes, { level: 9 }).toString('base64');
  writeFileSync(join(dest, id + '.js'),
    `(window.patolojiModels ??= {}).${id} = "${data}";\n`);
  unlinkSync(glb);
}
rmdirSync(temporary);
