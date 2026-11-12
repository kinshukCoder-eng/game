import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addHullFinish } from './hullFinish.js';
import { buildRavager, buildQuinjet, buildMilano, buildNovaStarblaster, buildKreeShuttle, buildXWing } from './fighters.js';
import { buildHelicarrier, buildClassicHelicarrier, buildStarDestroyer, buildDarkAster, buildSanctuary, buildAsgardianArk } from './capitalShips.js';
import { buildQShip, buildStatesman, buildDarkElfSkiff, buildGoldenArk, buildRingCruiser, buildSpireVessel } from './exoticShips.js';
import { buildStarcruiser, buildSentinel, buildUfo } from './originalHeavy.js';
import { buildStealth, buildVanguard, buildPhoenix, buildGalaxy } from './originalFighters.js';
import { buildVectorRacer } from './racer.js';

const builders = {
  'vector-racer': buildVectorRacer,
  'x-wing': buildXWing, milano: buildMilano, ravager: buildRavager, quinjet: buildQuinjet,
  'nova-starblaster': buildNovaStarblaster, 'kree-shuttle': buildKreeShuttle,
  helicarrier: buildHelicarrier, 'classic-helicarrier': buildClassicHelicarrier,
  'star-destroyer': buildStarDestroyer, 'dark-aster': buildDarkAster,
  sanctuary: buildSanctuary, 'asgardian-ark': buildAsgardianArk,
  'q-ship': buildQShip, statesman: buildStatesman, 'dark-elf-skiff': buildDarkElfSkiff,
  'golden-ark': buildGoldenArk, 'ring-cruiser': buildRingCruiser, 'spire-vessel': buildSpireVessel,
  stealth: buildStealth, starcruiser: buildStarcruiser, ufo: buildUfo,
  vanguard: buildVanguard, sentinel: buildSentinel, phoenix: buildPhoenix, galaxy: buildGalaxy,
};
const cache = new Map();

export function fitShipCamera(camera, model, direction, margin = 1.2) {
  const forward = new THREE.Vector3(...direction).normalize();
  const right = new THREE.Vector3().crossVectors(camera.up, forward).normalize();
  const up = new THREE.Vector3().crossVectors(forward, right).normalize();
  const half = new THREE.Vector3(...model.userData.size).multiplyScalar(0.5);
  const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  let distance = 0;
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const corner = new THREE.Vector3(x * half.x, y * half.y, z * half.z);
    distance = Math.max(distance, corner.dot(forward) + margin * Math.max(
      Math.abs(corner.dot(up)) / tangent,
      Math.abs(corner.dot(right)) / (tangent * camera.aspect),
    ));
  }
  camera.position.copy(forward.multiplyScalar(Math.max(9, distance)));
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
}

// Bake static detail into one draw call per material. The same geometry powers the
// garage, thumbnail renderer and game; no separate approximation is used in flight.
export function getShipModel(id) {
  if (cache.has(id)) return cache.get(id);
  if (!builders[id]) throw new Error(`Unknown ship: ${id}`);
  const source = builders[id]();
  source.updateMatrixWorld(true);
  const batches = new Map();
  source.traverse((mesh) => {
    if (!mesh.isMesh) return;
    if (Array.isArray(mesh.material)) throw new Error(`Use individual material meshes in ${id}`);
    let geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    if (geometry.index) {
      const indexed = geometry;
      geometry = indexed.toNonIndexed();
      indexed.dispose();
    }
    for (const attribute of Object.keys(geometry.attributes)) {
      if (attribute !== 'position' && attribute !== 'normal') geometry.deleteAttribute(attribute);
    }
    if (!geometry.attributes.normal) geometry.computeVertexNormals();
    if (mesh.matrixWorld.determinant() < 0) {
      for (const attribute of Object.values(geometry.attributes)) {
        for (let vertex = 0; vertex < attribute.count; vertex += 3) {
          for (let component = 0; component < attribute.itemSize; component++) {
            const first = vertex * attribute.itemSize + component;
            const last = (vertex + 2) * attribute.itemSize + component;
            const value = attribute.array[first];
            attribute.array[first] = attribute.array[last];
            attribute.array[last] = value;
          }
        }
      }
    }
    const key = mesh.material.uuid;
    if (!batches.has(key)) batches.set(key, { material: mesh.material, geometries: [] });
    batches.get(key).geometries.push(geometry);
  });
  const model = new THREE.Group();
  for (const batch of batches.values()) {
    const geometry = mergeGeometries(batch.geometries, false);
    if (!geometry) throw new Error(`Unable to merge ${id}`);
    addHullFinish(batch.material);
    model.add(new THREE.Mesh(geometry, batch.material));
    batch.geometries.forEach((part) => part.dispose());
  }
  const originals = new Set();
  source.traverse((mesh) => { if (mesh.isMesh) originals.add(mesh.geometry); });
  originals.forEach((geometry) => geometry.dispose());
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const scale = 10 / Math.max(size.x, size.y, size.z);
  for (const mesh of model.children) {
    mesh.geometry.translate(-center.x, -center.y, -center.z);
    mesh.geometry.scale(scale, scale, scale);
    mesh.geometry.computeBoundingBox();
    mesh.geometry.computeBoundingSphere();
  }
  model.name = id;
  model.userData.size = size.multiplyScalar(scale).toArray();
  cache.set(id, model);
  return model;
}
