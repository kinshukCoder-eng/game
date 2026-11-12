import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Box3, Vector3 } from 'three';
import { ALL_SHIPS, LEGACY_SHIPS, REFERENCE_SHIPS, RACER_SHIPS } from '../src/ships/catalog.js';
import { getShipModel } from '../src/ships/models.js';

const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));
const failures = [];
const statistics = [];
const assetPaths = new Set();
const geometryFingerprints = new Map();
const tolerance = 0.0001;

function check(label, test) {
  try {
    test();
  } catch (error) {
    failures.push(`${label}: ${error.message}`);
  }
}

function validateRegistry(entries, label) {
  assert.ok(Array.isArray(entries) && entries.length > 0, `${label} must contain ships`);
  const ids = new Set();
  for (const ship of entries) {
    assert.match(ship.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Ship IDs must be stable URL-safe identifiers');
    assert.ok(!ids.has(ship.id), `Duplicate ID ${ship.id}`);
    ids.add(ship.id);
    for (const field of ['name', 'role', 'description']) {
      assert.ok(typeof ship[field] === 'string' && ship[field].trim(), `${ship.id} needs ${field}`);
    }
  }
  return ids;
}

check('Fleet registry', () => {
  validateRegistry(REFERENCE_SHIPS, 'Reference fleet');
  const originalIds = validateRegistry(LEGACY_SHIPS, 'Original fleet');
  for (const id of ['stealth', 'starcruiser', 'ufo', 'vanguard', 'sentinel', 'phoenix', 'galaxy']) {
    assert.ok(originalIds.has(id), `Saved original ship selection is no longer available: ${id}`);
  }
  const allIds = validateRegistry(ALL_SHIPS, 'Combined fleet');
  validateRegistry(RACER_SHIPS, 'Racer fleet');
  assert.equal(ALL_SHIPS.length, REFERENCE_SHIPS.length + LEGACY_SHIPS.length + RACER_SHIPS.length, 'Combined registry must include all fleets exactly once');
  for (const ship of [...REFERENCE_SHIPS, ...LEGACY_SHIPS, ...RACER_SHIPS]) assert.ok(allIds.has(ship.id), `Missing combined entry ${ship.id}`);
});

for (const ship of ALL_SHIPS) {
  check(`${ship.id} assets`, () => {
    if (REFERENCE_SHIPS.includes(ship)) {
      assert.ok(ship.reference, 'Reference model needs its supplied reference image');
      assert.ok(ship.source && ship.family && ship.accent, 'Reference model needs its source, family, and accent');
    }
    for (const field of ['reference', 'extraReference', 'image']) {
      const url = ship[field];
      if (!url) continue;
      assert.ok(url.startsWith('/') && !url.startsWith('//'), `${field} must be a local public asset`);
      const absolute = path.resolve(publicDirectory, `.${url}`);
      const relative = path.relative(publicDirectory, absolute);
      assert.ok(!relative.startsWith('..') && !path.isAbsolute(relative), `${field} escapes public directory`);
      assert.ok(existsSync(absolute) && statSync(absolute).isFile(), `Missing ${field}: ${url}`);
      assert.ok(statSync(absolute).size > 0, `Empty asset ${url}`);
      assetPaths.add(absolute);
    }
  });
}

function validateMaterial(value, label) {
  assert.ok(value?.isMaterial, `${label}: missing Three.js material`);
  assert.ok(Number.isFinite(value.opacity) && value.opacity >= 0 && value.opacity <= 1, `${label}: invalid opacity`);
  for (const field of ['color', 'emissive']) {
    if (!value[field]) continue;
    assert.ok(value[field].isColor, `${label}: invalid ${field}`);
    assert.ok(value[field].toArray().every((component) => Number.isFinite(component) && component >= 0), `${label}: nonfinite or negative ${field}`);
  }
  for (const field of ['roughness', 'metalness']) {
    if (value[field] === undefined) continue;
    assert.ok(Number.isFinite(value[field]) && value[field] >= 0 && value[field] <= 1, `${label}: invalid ${field}`);
  }
  if (value.emissiveIntensity !== undefined) assert.ok(Number.isFinite(value.emissiveIntensity) && value.emissiveIntensity >= 0, `${label}: invalid emissive intensity`);
}

function validateGeometry(mesh, label) {
  const geometry = mesh.geometry;
  assert.ok(geometry?.isBufferGeometry, `${label}: missing BufferGeometry`);
  const position = geometry.getAttribute('position');
  assert.ok(position && position.itemSize === 3 && position.count >= 3, `${label}: no triangle positions`);
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    assert.ok(attribute.count === position.count, `${label}: mismatched ${name} vertex count`);
    assert.ok(attribute.itemSize > 0 && Number.isInteger(attribute.itemSize), `${label}: invalid ${name} stride`);
    assert.ok(Array.from(attribute.array).every(Number.isFinite), `${label}: nonfinite ${name} attribute`);
  }
  assert.ok(geometry.getAttribute('normal')?.itemSize === 3, `${label}: missing surface normals`);
  const index = geometry.getIndex();
  if (index) {
    assert.ok(Array.from(index.array).every((entry) => Number.isInteger(entry) && entry >= 0 && entry < position.count), `${label}: invalid vertex index`);
  }
  const vertexCount = index ? index.count : position.count;
  assert.equal(vertexCount % 3, 0, `${label}: incomplete triangle`);
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const ab = new Vector3(), ac = new Vector3();
  let validTriangles = 0;
  for (let offset = 0; offset < vertexCount; offset += 3) {
    a.fromBufferAttribute(position, index ? index.getX(offset) : offset);
    b.fromBufferAttribute(position, index ? index.getX(offset + 1) : offset + 1);
    c.fromBufferAttribute(position, index ? index.getX(offset + 2) : offset + 2);
    const doubleAreaSquared = ab.subVectors(b, a).cross(ac.subVectors(c, a)).lengthSq();
    assert.ok(Number.isFinite(doubleAreaSquared), `${label}: invalid triangle area`);
    if (doubleAreaSquared > 1e-18) validTriangles++;
  }
  assert.ok(validTriangles > 0, `${label}: every triangle is degenerate`);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  assert.ok(Number.isFinite(geometry.boundingSphere.radius) && geometry.boundingSphere.radius > 0, `${label}: invalid bounding sphere`);
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  materials.forEach((entry, index) => validateMaterial(entry, `${label} material ${index}`));
  for (const entry of geometry.groups) {
    assert.ok(Number.isInteger(entry.materialIndex) && entry.materialIndex >= 0 && entry.materialIndex < materials.length, `${label}: invalid material group`);
    assert.ok(entry.start >= 0 && entry.count > 0 && entry.start + entry.count <= vertexCount, `${label}: invalid geometry group range`);
  }
  return { triangles: vertexCount / 3, degenerate: vertexCount / 3 - validTriangles, draws: Array.isArray(mesh.material) ? geometry.groups.length : 1 };
}

for (const ship of ALL_SHIPS) {
  check(`${ship.id} model`, () => {
    const model = getShipModel(ship.id);
    assert.ok(model?.isObject3D, 'Builder must return a Three.js object');
    model.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(model);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    assert.ok(size.toArray().every((entry) => Number.isFinite(entry) && entry > 0), 'Model must have finite three-dimensional bounds');
    assert.ok(center.length() < tolerance, `Model is not centered: ${center.toArray()}`);
    assert.ok(Math.abs(Math.max(...size.toArray()) - 10) < tolerance, `Longest normalized dimension must be 10, got ${size.toArray()}`);
    assert.ok(Array.isArray(model.userData.size) && model.userData.size.length === 3, 'Missing flight sizing metadata');
    model.userData.size.forEach((entry, index) => assert.ok(Number.isFinite(entry) && Math.abs(entry - size.getComponent(index)) < tolerance, 'Flight sizing metadata does not match actual geometry'));
    let draws = 0, triangles = 0, degenerate = 0, meshes = 0;
    // Ignore materials, triangle order and mesh batching when comparing shapes.
    // A copied model with a different paint job must not pass as an original hull.
    const uniquePositions = new Set();
    model.traverse((object) => {
      assert.ok(object.matrixWorld.elements.every(Number.isFinite), 'Nonfinite world transform');
      if (!object.isMesh) return;
      const result = validateGeometry(object, `${ship.id} mesh ${meshes++}`);
      draws += result.draws;
      triangles += result.triangles;
      degenerate += result.degenerate;
      const positions = object.geometry.getAttribute('position');
      for (let index = 0; index < positions.count; index++) {
        uniquePositions.add([positions.getX(index), positions.getY(index), positions.getZ(index)]
          .map((value) => Math.round(value * 100000)).join(','));
      }
    });
    assert.ok(meshes > 0 && draws > 0, 'Model must contain renderable meshes');
    assert.ok(draws < 100, `Draw-call budget exceeded: ${draws} (maximum 99)`);
    assert.ok(triangles < 100000, `Triangle budget exceeded: ${triangles} (maximum 99,999)`);
    const fingerprint = createHash('sha256').update([...uniquePositions].sort().join(';')).digest('hex');
    if (!geometryFingerprints.has(fingerprint)) geometryFingerprints.set(fingerprint, []);
    geometryFingerprints.get(fingerprint).push(ship.id);
    statistics.push({ ship: ship.id, draws, triangles, degenerate, bounds: size.toArray().map((n) => n.toFixed(2)).join(' × ') });
  });
}

check('Distinct original hulls', () => {
  for (const ship of [...LEGACY_SHIPS, ...RACER_SHIPS]) {
    const matches = [...geometryFingerprints.values()].find((ids) => ids.includes(ship.id));
    assert.ok(matches, `${ship.id} has no validated 3D model`);
    assert.equal(matches.length, 1, `${ship.id} duplicates another hull: ${matches.join(', ')}`);
  }
});

console.table(statistics);
if (failures.length) {
  console.error(`Fleet validation failed (${failures.length}):\n${failures.map((failure) => `  - ${failure}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Validated ${ALL_SHIPS.length} playable models (${REFERENCE_SHIPS.length} reference + ${LEGACY_SHIPS.length} original + ${RACER_SHIPS.length} racer hulls) and ${assetPaths.size} local assets.`);
}
