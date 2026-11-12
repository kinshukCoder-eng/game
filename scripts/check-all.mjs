import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const validators = [
  'validate-fleet.mjs',
  'validate-obstacles.mjs',
  'validate-map-boundaries.mjs',
  'validate-racer.mjs',
  'validate-flight-camera.mjs',
  'check-originals.mjs',
];

for (const validator of validators) {
  console.log(`\nChecking ${validator}`);
  const result = spawnSync(process.execPath, [fileURLToPath(new URL(validator, import.meta.url))], {
    cwd: projectRoot, stdio: 'inherit', shell: false,
  });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) {
    console.error(`Validation stopped at ${validator}${result.signal ? ` (${result.signal})` : ''}.`);
    process.exit(result.status ?? 1);
  }
}
console.log(`\nAll ${validators.length} validation suites passed.`);
