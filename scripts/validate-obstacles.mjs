import * as THREE from 'three';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { MAPS } from '../src/maps/catalog.js';
import { getMapObstacleTypes, getObstacleModel } from '../src/obstacles/models.js';
import { isOpenWorldMap } from '../src/maps/openWorld.js';

const failures = [], statistics = [], silhouettes = new Map();
const tolerance = 0.0001;
// Width/depth preserve the existing collision envelopes, with a small margin for
// bevels, warning lamps and the ship's forgiving collision radius. Minimum sizes
// catch invisible or tiny hazards inside an otherwise large collision zone.
const limits = {
  pillar: { min: [1.4, 4, 1], max: [3.2, 7, 4.5] },
  block: { min: [3, 1.8, 2.5], max: [4.5, 7, 4.5] },
  moving_block: { min: [3, 1.8, 2.5], max: [4.5, 7, 4.5] },
  side_block: { min: [8, 1.8, 2], max: [10.5, 7, 4.5] },
  wall: { min: [22, 1.8, 1], max: [24.5, 7, 4.5] },
  laser: { min: [20, 4.8, 0.25], max: [22.5, 5.2, 1.1] },
  boost: { min: [3, 0.1, 5.5], max: [4.2, 7, 7.1] },
};

function shapeFingerprint(model) {
  model.updateMatrixWorld(true);
  const positions = new Set();
  const point = new THREE.Vector3();
  model.traverse((object) => {
    if (!object.isMesh) return;
    const vertices = object.geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i).applyMatrix4(object.matrixWorld);
      positions.add(point.toArray().map((value) => Math.round(value * 100000)).join(','));
    }
  });
  // Independent of mesh names, material colors, triangle order and draw batching.
  return createHash('sha256').update([...positions].sort().join(';')).digest('hex');
}

function validateMaterial(material) {
  assert.ok(material?.isMaterial, 'Missing material');
  for (const key of ['color', 'emissive']) if (material[key]) {
    assert.ok(material[key].toArray().every((value) => Number.isFinite(value) && value >= 0), `Invalid ${key}`);
  }
  for (const key of ['opacity', 'roughness', 'metalness']) if (material[key] !== undefined) {
    assert.ok(Number.isFinite(material[key]) && material[key] >= 0 && material[key] <= 1, `Invalid ${key}`);
  }
  if (material.emissiveIntensity !== undefined) assert.ok(Number.isFinite(material.emissiveIntensity) && material.emissiveIntensity >= 0, 'Invalid emission');
}

for (const map of MAPS) for (const type of getMapObstacleTypes(map.id)) {
  const label = `${map.id}/${type}`;
  try {
    const model = getObstacleModel(map.id, type);
    assert.ok(model?.isObject3D, 'Builder must return a Three.js object');
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const { min, max } = isOpenWorldMap(map.id) && type === 'boost'
      ? { min: [3, 3, 0.15], max: [4.2, 5, 1] } : limits[type];
    size.toArray().forEach((value, axis) => assert.ok(Number.isFinite(value) && value >= min[axis] - tolerance && value <= max[axis] + tolerance,
      `Invalid ${'xyz'[axis]} extent ${value.toFixed(3)}; expected ${min[axis]}–${max[axis]}`));
    assert.ok(bounds.min.x >= -max[0] / 2 - tolerance && bounds.max.x <= max[0] / 2 + tolerance, 'Model shifted outside lateral collision footprint');
    assert.ok(Math.abs(bounds.getCenter(new THREE.Vector3()).z) < 0.65, 'Model shifted outside depth collision footprint');
    assert.ok(bounds.min.y >= -0.5 && bounds.max.y <= 7, 'Model must sit on the track');
    let meshes = 0, draws = 0, triangles = 0;
    model.traverse((object) => {
      assert.ok(object.matrixWorld.elements.every(Number.isFinite), 'Invalid transform');
      if (!object.isMesh) return;
      meshes++;
      const geometry = object.geometry, positions = geometry.attributes.position;
      assert.ok(positions?.itemSize === 3 && positions.count >= 3, 'Missing triangle vertices');
      for (const [name, attribute] of Object.entries(geometry.attributes)) {
        assert.equal(attribute.count, positions.count, `Mismatched ${name} attribute length`);
        assert.ok([...attribute.array].every(Number.isFinite), `Nonfinite ${name}`);
      }
      const normals = geometry.attributes.normal;
      assert.ok(normals?.itemSize === 3, 'Missing vertex normals');
      for (let i = 0; i < normals.count; i++) {
        const length = Math.hypot(normals.getX(i), normals.getY(i), normals.getZ(i));
        assert.ok(length > 0.1 && length < 1.1, 'Invalid vertex normal');
      }
      const indices = geometry.getIndex();
      if (indices) assert.ok([...indices.array].every((index) => Number.isInteger(index) && index >= 0 && index < positions.count), 'Invalid triangle index');
      const vertices = indices?.count ?? positions.count;
      assert.equal(vertices % 3, 0, 'Incomplete triangle');
      triangles += vertices / 3;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach(validateMaterial);
      for (const group of geometry.groups) {
        assert.ok(group.start >= 0 && group.count > 0 && group.start + group.count <= vertices, 'Invalid material group range');
        if (Array.isArray(object.material)) assert.ok(group.materialIndex >= 0 && group.materialIndex < materials.length, 'Missing group material');
      }
      draws += Array.isArray(object.material) ? geometry.groups.length : 1;
    });
    assert.ok(meshes > 0 && draws < 100, `Draw budget exceeded: ${draws}`);
    assert.ok(triangles > 0 && triangles < 30000, `Triangle budget exceeded: ${triangles}`);
    assert.equal(getObstacleModel(map.id, type), model, 'Models must reuse cached resources');
    const fingerprint = shapeFingerprint(model);
    const shapeKey = `${type}/${fingerprint}`;
    assert.ok(!silhouettes.has(shapeKey), `Exact shape duplicates ${silhouettes.get(shapeKey)}; changing material alone is not a redesign`);
    silhouettes.set(shapeKey, label);

    // Instances move independently; mutating a clone must never move the cached
    // prototype or other obstacles using the same shared geometry/materials.
    const clone = model.clone();
    clone.position.set(8, 3, -40);
    clone.rotation.y = 0.4;
    clone.scale.setScalar(0.8);
    if (clone.children[0]) clone.children[0].position.x += 3;
    clone.updateMatrixWorld(true);
    assert.equal(shapeFingerprint(model), fingerprint, 'Clone transform changed cached model');
    statistics.push({ model: label, draws, triangles });
  } catch (error) {
    failures.push(`${label}: ${error.message}`);
  }
}

if (failures.length) {
  console.error(`Obstacle validation failed (${failures.length}):\n${failures.map((failure) => `  - ${failure}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Validated ${statistics.length} themed map/type combinations: finite geometry/materials, collision-aligned bounds, independent clones and cached resources.`);
  console.log(`Peak draw calls: ${Math.max(...statistics.map((row) => row.draws))}; peak triangles: ${Math.max(...statistics.map((row) => row.triangles))}.`);
}
