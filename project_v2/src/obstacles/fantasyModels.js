import * as THREE from 'three';

const geometries = {
  box: new THREE.BoxGeometry(1, 1, 1),
  rock: new THREE.IcosahedronGeometry(1, 1),
  diamond: new THREE.OctahedronGeometry(1),
  hex: new THREE.CylinderGeometry(0.82, 1, 1, 6),
  point: new THREE.ConeGeometry(1, 1, 6),
  ring: new THREE.TorusGeometry(1, 0.065, 6, 24),
};
const materials = new Map();
function add(g, shape, color, position, scale, glow = 0, rotation = [0, 0, 0], wire = false) {
  const key = `${color}/${glow}/${wire}`;
  if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.78, metalness: 0.15, wireframe: wire, flatShading: true }));
  const mesh = new THREE.Mesh(geometries[shape], materials.get(key));
  mesh.position.set(...position); mesh.scale.set(...scale); mesh.rotation.set(...rotation);
  g.add(mesh); return mesh;
}
const box = (g, color, pos, scale, glow = 0, rotation) => add(g, 'box', color, pos, scale, glow, rotation);
function arrows(g, y, color = '#68edb0', pixel = false) {
  for (const z of [-1.9, 0, 1.9]) {
    if (pixel) {
      for (const side of [-1, 1]) for (let step = 0; step < 3; step++) box(g, color, [side * step * 0.3, y, z + step * 0.3], [0.32, 0.12, 0.32], 1);
    } else for (const side of [-1, 1]) box(g, color, [side * 0.5, y, z], [0.2, 0.12, 1.45], 1.2, [0, side * Math.PI / 4, 0]);
  }
}
function shard(g, x, z, radius, height, color = '#9f6ae3', base = 0) {
  add(g, 'hex', color, [x, base + height * 0.32, z], [radius, height * 0.64, radius * 0.8], 0.2);
  add(g, 'point', color, [x, base + height * 0.81, z], [radius * 0.82, height * 0.38, radius * 0.66], 0.3);
  box(g, '#d7a9ff', [x, base + height * 0.34, z + radius * 0.72], [0.07, height * 0.42, 0.06], 0.65);
}

function original(g, type) {
  const dark = '#18132e', cyan = '#20cfe7', pink = '#ea407f';
  if (type === 'pillar') {
    box(g, dark, [0, 2.7, 0], [1.1, 5.4, 1.1]);
    for (let i = 0; i < 4; i++) {
      const size = 2.1 - i * 0.16;
      add(g, 'box', i % 2 ? pink : cyan, [0, 0.7 + i * 1.4, 0], [size, 0.5, size], 1, [0, Math.PI / 4, 0], true);
      add(g, 'diamond', cyan, [0, 0.7 + i * 1.4, 0], [0.7, 0.65, 0.7], 0.6);
    }
    return;
  }
  if (type === 'boost') {
    for (const z of [-2, 0, 2]) {
      add(g, 'ring', cyan, [0, 0.16, z], [1.45, 1.45, 1.45], 1, [Math.PI / 2, 0, 0]);
      add(g, 'hex', dark, [0, 0.08, z], [1.3, 0.16, 1.3], 0);
    }
    arrows(g, 0.28); return;
  }
  if (type === 'laser') {
    for (const x of [-10.4, 10.4]) {
      add(g, 'diamond', dark, [x, 2, 0], [0.65, 1.8, 0.45]);
      add(g, 'diamond', cyan, [x, 2, 0.1], [0.5, 1.2, 0.4], 0.7, [0, 0, 0], true);
    }
    box(g, pink, [0, 2, 0], [21, 0.3, 0.25], 1.7);
    box(g, pink, [0, 1.55, 0], [20.5, 0.08, 0.08], 0.8);
    box(g, pink, [0, 2.45, 0], [20.5, 0.08, 0.08], 0.8); return;
  }
  const width = type === 'wall' ? 24 : type === 'side_block' ? 10 : 4;
  const depth = type === 'wall' ? 1.8 : 3.6;
  box(g, dark, [0, 1.8, 0], [width - 0.15, 3.6, depth]);
  add(g, 'box', type === 'moving_block' ? pink : cyan, [0, 1.8, 0], [width, 3.8, depth + 0.12], 1, [0, 0, 0], true);
  const panels = type === 'wall' ? 8 : type === 'side_block' ? 4 : 1;
  for (let i = 0; i < panels; i++) {
    const x = panels === 1 ? 0 : -width / 2 + width / panels * (i + 0.5);
    add(g, 'diamond', pink, [x, 1.8, depth / 2 + 0.1], [0.65, 1.35, 0.1], 0.8, [0, 0, 0], true);
    box(g, cyan, [x, 1.8, depth / 2 + 0.1], [0.09, 2.6, 0.08], 0.8);
  }
  if (type === 'moving_block') {
    for (const x of [-1.4, 1.4]) for (const z of [-1.4, 1.4]) add(g, 'diamond', pink, [x, 0.4, z], [0.6, 0.4, 0.6], 1.1);
    add(g, 'diamond', pink, [0, 4.05, 0], [1.1, 0.65, 1.1], 0.6);
  }
}

function cavern(g, type) {
  const basalt = '#3e354f';
  if (type === 'pillar') {
    shard(g, 0, 0, 0.95, 6.2);
    shard(g, -0.9, 0.35, 0.46, 2.7, '#5fa8b7');
    shard(g, 0.9, -0.3, 0.43, 3.5, '#bd77de'); return;
  }
  if (type === 'boost') {
    for (const z of [-2.25, 0, 2.25]) add(g, 'hex', basalt, [0, 0.1, z], [1.4, 0.2, 1.2]);
    for (const x of [-1.6, 1.6]) for (const z of [-2.5, 2.5]) shard(g, x, z, 0.3, 1.35, '#69eeb3');
    arrows(g, 0.27); return;
  }
  if (type === 'laser') {
    for (const x of [-10.1, 10.1]) {
      shard(g, x, 0, 0.55, 4.6, '#b37ce6');
      add(g, 'diamond', '#f39ad8', [x, 2.2, 0], [0.6, 0.7, 0.5], 0.6);
    }
    box(g, '#d66dce', [0, 2.2, 0], [20.3, 0.2, 0.15], 1.3);
    for (let i = 0; i < 10; i++) add(g, 'diamond', '#c681e8', [-9 + i * 2, 2.2, 0], [1.05, 0.38, 0.2], 0.4);
    return;
  }
  if (type === 'moving_block') {
    // A drifting geode has a filled stone core and exposed front-facing crystals.
    add(g, 'rock', basalt, [0, 2.05, 0], [1.9, 1.9, 1.8]);
    add(g, 'diamond', '#291c3b', [0, 2.1, 1.6], [1.3, 1.3, 0.25]);
    for (const x of [-0.7, 0, 0.7]) shard(g, x, 1.52, 0.32, 1.6, '#c783e7', 1.3);
    for (const x of [-1.3, 1.3]) shard(g, x, -0.4, 0.5, 2.3, '#6eafc4', 1.1);
    return;
  }
  const width = type === 'wall' ? 24 : type === 'side_block' ? 10 : 4;
  const depth = type === 'wall' ? 1.8 : 3.4;
  const columns = type === 'wall' ? 12 : type === 'side_block' ? 5 : 3;
  // Interlocking hexagonal basalt columns replace the previous rectangular base.
  for (let i = 0; i < columns; i++) {
    const cell = width / columns;
    const x = -width / 2 + cell * (i + 0.5);
    const h = 2.3 + (i % 3) * 0.6;
    add(g, 'hex', i % 2 ? '#514258' : basalt, [x, h / 2, 0], [cell * 0.55, h, depth / 2]);
    shard(g, x, 0, Math.min(cell * 0.3, 0.48), 1 + (i % 2) * 0.9, i % 2 ? '#65a7b8' : '#bc7cea', h - 0.2);
  }
}

function voxel(g, type) {
  const stone = '#797c80', wood = '#916240', dark = '#533c2b', grass = '#779d48';
  if (type === 'pillar') {
    box(g, wood, [0, 2.6, 0], [1.7, 5.2, 1.7]);
    box(g, dark, [0, 0.35, 0], [2.7, 0.7, 2.7]);
    for (const y of [1, 2.2, 3.4]) box(g, '#bc8c5b', [0, y, 0.88], [1.3, 0.2, 0.08]);
    box(g, grass, [0, 5.15, 0], [3, 1, 3]);
    box(g, '#9abc60', [-0.5, 5.9, 0], [2, 0.5, 2]); return;
  }
  if (type === 'boost') {
    for (let i = 0; i < 5; i++) box(g, i % 2 ? '#aa7a47' : wood, [0, 0.12, -2.6 + i * 1.3], [3.9, 0.24, 1.2]);
    for (const x of [-1.8, 1.8]) {
      box(g, dark, [x, 0.3, 0], [0.22, 0.35, 6.8]);
      box(g, '#76f1b0', [x, 0.65, -2.8], [0.45, 0.5, 0.45], 0.6);
    }
    arrows(g, 0.36, '#68edb0', true); return;
  }
  if (type === 'laser') {
    for (const x of [-10, 10]) {
      box(g, stone, [x, 1.5, 0], [1, 3, 0.95]);
      box(g, '#b8a261', [x, 3.1, 0], [1.1, 0.4, 1]);
    }
    box(g, dark, [0, 2, 0], [21, 0.6, 0.8]);
    for (let i = 0; i < 10; i++) box(g, '#ce9c53', [-9 + i * 2, 2, 0.43], [1, 0.75, 0.1]);
    box(g, '#e3ba60', [0, 2, 0], [1.4, 1.6, 1]); return;
  }
  if (type === 'moving_block') {
    box(g, dark, [0, 0.7, 0], [3.5, 0.5, 3.5]);
    box(g, wood, [0, 1.6, 0], [3.5, 1.5, 3.5]);
    for (const x of [-1.75, 1.75]) for (const z of [-1.2, 1.2]) box(g, '#383a3b', [x, 0.5, z], [0.5, 0.9, 0.9]);
    for (const x of [-0.85, 0.85]) for (const z of [-0.85, 0.85]) box(g, x < 0 ? stone : '#9fa1a2', [x, 2.7, z], [1.5, x < 0 ? 1.6 : 1, 1.5]);
    for (const y of [1.2, 2]) box(g, '#c08e57', [0, y, 1.78], [3.5, 0.16, 0.08]); return;
  }
  if (type === 'side_block') {
    box(g, dark, [0, 1.7, 0], [9.5, 2.8, 2.8]);
    for (const x of [-4.7, 4.7]) {
      box(g, '#c59560', [x, 1.7, 0], [0.15, 2.5, 2.5]);
      box(g, wood, [x * 1.02, 1.7, 0], [0.12, 1.3, 1.3]);
    }
    for (let x = -3; x <= 3; x += 2) box(g, grass, [x, 3.35, 0], [2.1, 0.7, 3.2]);
    box(g, '#527935', [2, 3.9, 0], [3, 0.5, 2.5]); return;
  }
  const width = type === 'wall' ? 24 : 4;
  const cells = type === 'wall' ? 12 : 2;
  const depth = type === 'wall' ? 1.8 : 3.6;
  for (let i = 0; i < cells; i++) for (let row = 0; row < 3; row++) {
    box(g, (i + row) % 2 ? stone : '#969a98', [-width / 2 + (i + 0.5) * width / cells, 0.55 + row * 1.1, 0], [width / cells - 0.05, 1.05, depth]);
  }
  for (let i = 0; i < cells; i += 2) box(g, grass, [-width / 2 + (i + 0.5) * width / cells, 3.5, 0], [width / cells - 0.1, 0.5, depth]);
}

export function buildFantasyObstacle(mapId, type) {
  const g = new THREE.Group();
  if (mapId === 'crystal-caverns') cavern(g, type);
  else if (mapId === 'voxel-frontier') voxel(g, type);
  else original(g, type);
  return g;
}
