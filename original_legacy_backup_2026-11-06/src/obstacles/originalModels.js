import * as THREE from 'three';

const materials = new Map();
function mat(color, glow = 0, wireframe = false) {
  const key = `${color}/${glow}/${wireframe}`;
  if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.8, metalness: 0.2, wireframe, flatShading: true }));
  return materials.get(key);
}
const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const cylinderGeometry = new THREE.CylinderGeometry(1, 1, 1, 8);
const coneGeometry = new THREE.ConeGeometry(1, 1, 4);
function add(g, geometry, color, position, scale, glow = 0, wireframe = false) {
  const mesh = new THREE.Mesh(geometry, mat(color, glow, wireframe));
  mesh.position.set(...position); mesh.scale.set(...scale); g.add(mesh); return mesh;
}
function box(g, color, position, scale, glow = 0, wireframe = false) { return add(g, boxGeometry, color, position, scale, glow, wireframe); }

export function buildOriginalObstacle(_mapId, type) {
  const g = new THREE.Group();
  if (type === 'laser') {
    // Keep the mast upright. The named beam rocks independently during play.
    box(g, '#10191d', [0, 2.5, 0.18], [0.85, 5, 0.7]);
    const beam = box(g, '#ff2020', [0, 2.5, -0.25], [21.2, 0.35, 0.16], 1.8);
    beam.name = 'laser-beam';
  } else if (type === 'pillar') {
    add(g, cylinderGeometry, '#ff0055', [0, 2.9, 0], [1.25, 5.8, 1.25], 1.8);
  } else if (type === 'block' || type === 'moving_block') {
    box(g, '#111122', [0, 2, 0], [3.7, 3.7, 3.7]);
    box(g, type === 'moving_block' ? '#ffaa00' : '#00f0ff', [0, 2, 0], [4, 4, 4], 1.5, true);
  } else if (type === 'side_block') {
    box(g, '#221111', [0, 2, 0], [9.7, 3.7, 3.7]);
    box(g, '#ff0055', [0, 2, 0], [10, 4, 4], 1, true);
  } else if (type === 'wall') {
    box(g, '#111111', [0, 2, 0], [23.5, 4, 1.8], 0);
    box(g, '#ffff00', [0, 2, 0.95], [23.2, 3.7, 0.08], 0.5, true);
  } else if (type === 'boost') {
    box(g, '#00ffaa', [0, 0.05, 0], [3.8, 0.1, 6.8], 0.8);
    for (const z of [-2, 0, 2]) {
      box(g, '#9affdc', [-0.55, 0.18, z], [0.18, 0.12, 1.3], 1.8);
      box(g, '#9affdc', [0.55, 0.18, z], [0.18, 0.12, 1.3], 1.8);
    }
    add(g, coneGeometry, '#00ffaa', [0, 0.35, -2.6], [0.7, 0.7, 0.7], 1.4, true);
  }
  return g;
}

