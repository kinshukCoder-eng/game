import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fallback = resolve(root, 'original_legacy_backup_2026-11-06');
const manifest = resolve(root, 'checkpoints_v2/original-manifest.json');
function walk(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap(item => item.isDirectory() ? walk(resolve(folder, item.name)) : [resolve(folder, item.name)]);
}
const files = ['src', 'scripts', 'public'].flatMap(name => walk(resolve(fallback, name))).concat(
  ['package.json', 'package-lock.json', 'index.html', 'vite.config.js', '.oxlintrc.json'].map(name => resolve(fallback, name)));
const hashes = Object.fromEntries(files.sort().map(file => [relative(fallback, file).replaceAll('\\', '/'), createHash('sha256').update(readFileSync(file)).digest('hex')]));
if (process.argv.includes('--record')) writeFileSync(manifest, JSON.stringify(hashes, null, 2));
else assert.deepEqual(hashes, JSON.parse(readFileSync(manifest, 'utf8')), 'Original files changed');
console.log(`Original fallback verified: ${files.length} files.`);
