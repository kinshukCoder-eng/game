import * as THREE from 'three';
import { buildOriginalObstacle } from './originalModels.js';

const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const crystalGeometry = new THREE.OctahedronGeometry(1, 0);
const materials = new Map();
function material(color, glow = 0, metalness = 0.2, roughness = 0.75) {
  const key = `${color}/${glow}/${metalness}/${roughness}`;
  if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: glow, metalness, roughness, flatShading: true,
  }));
  return materials.get(key);
}
function box(parent, color, position, scale, glow = 0, metalness = 0.2) {
  const mesh = new THREE.Mesh(boxGeometry, material(color, glow, metalness));
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}

// All themes retain the same upright centre mast and animated crossbar pivot.
// Decorations on the crossbar are children so they rock with the beam.
export function buildLaserObstacle(mapId) {
  if (mapId === 'original-map') return buildOriginalObstacle(mapId, 'laser');
  const root = new THREE.Group();
  const beam = new THREE.Group();
  beam.name = 'laser-beam';
  beam.position.set(0, 2.5, -0.25);
  root.add(beam);

  if (mapId === 'neon-city') {
    box(root, '#35303e', [0, 2.5, 0.18], [0.85, 5, 0.7], 0, 0.7);
    for (const y of [0.65, 1.5, 3.5, 4.35]) {
      box(root, '#f5b15b', [0, y, 0.55], [0.5, 0.12, 0.035], 0.9);
    }
    box(beam, '#78583d', [0, 0, 0], [21.2, 0.42, 0.2], 0, 0.75);
    box(beam, '#ffac37', [0, 0, 0.13], [21.2, 0.23, 0.05], 2.1);
    for (const x of [-9, -6, -3, 3, 6, 9]) box(beam, '#332b38', [x, 0, 0.17], [0.14, 0.42, 0.06]);
  } else if (mapId === 'canyon-run') {
    box(root, '#77533b', [0, 2.5, 0.18], [0.95, 5, 0.7]);
    for (const y of [0.45, 4.5]) box(root, '#bba58a', [0, y, 0.55], [0.7, 0.25, 0.08], 0, 0.65);
    box(beam, '#e8a338', [0, 0, 0], [21.2, 0.42, 0.25]);
    for (let x = -10; x <= 10; x += 1.6) {
      const stripe = box(beam, '#332d25', [x, 0, 0.15], [0.48, 0.36, 0.04]);
      stripe.rotation.z = -0.3;
    }
    for (const x of [-10.2, 10.2]) box(beam, '#fff0bc', [x, 0, 0.18], [0.22, 0.28, 0.04], 0.3);
  } else if (mapId === 'alpine-pass') {
    box(root, '#486174', [0, 2.5, 0.18], [0.85, 5, 0.7], 0, 0.4);
    box(root, '#eef8ff', [0, 4.84, 0.18], [1.05, 0.3, 0.82]);
    for (const y of [0.7, 4.05]) box(root, '#e24c3f', [0, y, 0.56], [0.6, 0.28, 0.04]);
    box(beam, '#e9f4f7', [0, 0, 0], [21.2, 0.4, 0.23]);
    for (let x = -9.5; x < 10; x += 2.6) box(beam, '#d93935', [x, 0, 0.14], [1.15, 0.4, 0.05]);
    box(beam, '#b7e9ff', [0, 0.22, 0], [21.2, 0.06, 0.26], 0.1);
  } else if (mapId === 'orbital-ring') {
    box(root, '#747e99', [0, 2.5, 0.18], [0.85, 5, 0.7], 0, 0.85);
    box(root, '#222c47', [0, 2.5, 0.55], [0.5, 4.6, 0.05], 0, 0.6);
    for (const y of [0.6, 1.1, 3.9, 4.4]) box(root, '#8cbcff', [0, y, 0.59], [0.32, 0.13, 0.04], 1.5);
    box(beam, '#3c496d', [0, 0, 0], [21.2, 0.44, 0.2], 0, 0.85);
    box(beam, '#75a6ff', [0, 0, 0.13], [21.2, 0.2, 0.05], 2.2);
    for (const x of [-10.2, -7, -3.5, 3.5, 7, 10.2]) box(beam, '#b9c3d6', [x, 0, 0.15], [0.24, 0.5, 0.12], 0, 0.85);
  } else if (mapId === 'crystal-caverns') {
    box(root, '#34223f', [0, 2.5, 0.18], [0.85, 5, 0.7]);
    for (const y of [0.6, 1.4, 3.6, 4.4]) {
      const crystal = new THREE.Mesh(crystalGeometry, material('#b45ee2', 0.65, 0.3, 0.3));
      crystal.position.set(0, y, 0.48); crystal.scale.set(0.28, 0.5, 0.15); root.add(crystal);
    }
    box(beam, '#b533f4', [0, 0, 0], [21.2, 0.32, 0.18], 1.8);
    for (const x of [-10, -6.5, 6.5, 10]) {
      const shard = new THREE.Mesh(crystalGeometry, material('#ef9cff', 0.9, 0.3, 0.3));
      shard.position.set(x, 0, 0); shard.scale.set(0.5, 0.32, 0.2); beam.add(shard);
    }
  } else if (mapId === 'voxel-frontier') {
    box(root, '#76502f', [0, 2.5, 0.18], [1, 5, 0.7]);
    for (const y of [0.65, 1.4, 3.5, 4.35]) box(root, '#a77d49', [0, y, 0.56], [0.7, 0.16, 0.04]);
    box(root, '#719a37', [0, 4.83, 0.18], [1.12, 0.32, 0.8]);
    box(beam, '#39572c', [0, 0, 0], [21.2, 0.46, 0.24]);
    for (let i = 0; i < 26; i++) box(beam, i % 2 ? '#a4d64e' : '#79b039', [-10.15 + i * 0.812, 0, 0.15], [0.72, 0.34, 0.08], 0.25);
  } else {
    return buildOriginalObstacle('original-map', 'laser');
  }
  return root;
}
