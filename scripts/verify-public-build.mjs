import { readdir, rm } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = new URL('../dist/', import.meta.url).pathname;
// The ignored local kit is for development only. Its ES modules cannot be
// redistributed in the public repository or Pages artifact.
await rm(join(root, 'kit'), { recursive: true, force: true });

async function collect(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await collect(path));
    else files.push(relative(root, path));
  }
  return files;
}
const files = await collect(root);
const forbidden = files.filter(path => /(?:^|\/)(?:\.env[^/]*|[^/]+\.(?:mjs|zip|pem|key))$/i.test(path));
if (forbidden.length) throw new Error(`Restricted files in public build: ${forbidden.join(', ')}`);
if (!files.includes('assets/scene.glb.gz')) throw new Error('Missing licensed compressed public scene GLB');
if (!files.includes('assets/ATTRIBUTION.txt')) throw new Error('Missing public mesh attribution');
console.log(`Public build checked: ${files.length} files; licensed GLBs present; no Polyfork source modules or credentials.`);
