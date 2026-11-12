import * as THREE from 'three';

// Model-local caches are shared by all repeated hazards in a run.
const paints = new Map();
const cube = new THREE.BoxGeometry(1, 1, 1);
const octagon = new THREE.CylinderGeometry(1, 1, 1, 8);
const round = new THREE.CylinderGeometry(1, 1, 1, 16);
const ball = new THREE.SphereGeometry(1, 12, 8);
const ring = new THREE.TorusGeometry(1, 0.085, 6, 24);
const CITY = { shell: '#51495b', dark: '#252b38', metal: '#90828a', signal: '#efac66', glass: '#273f4c' };
const SPACE = { shell: '#c0c8cf', dark: '#344050', metal: '#6d8195', signal: '#78b7ea', glass: '#243951' };

function paint(color, glow = 0) {
  const id = `${color}/${glow}`;
  if (!paints.has(id)) paints.set(id, new THREE.MeshStandardMaterial({ color, roughness: 0.74, metalness: 0.24, emissive: color, emissiveIntensity: glow, flatShading: true }));
  return paints.get(id);
}
function add(g, geometry, color, position, scale, rotation = [0, 0, 0], glow = 0) {
  const m = new THREE.Mesh(geometry, paint(color, glow));
  m.position.set(...position); m.scale.set(...scale); m.rotation.set(...rotation); g.add(m); return m;
}
const box = (g, c, p, s, glow = 0) => add(g, cube, c, p, s, [0, 0, 0], glow);
const tube = (g, c, p, radius, height, glow = 0) => add(g, octagon, c, p, [radius, height, radius], [0, 0, 0], glow);

function jersey(g, color, width, height, depth, x = 0) {
  // Concrete traffic divider: broad toe, inclined face and narrow top ridge.
  const shape = new THREE.Shape();
  shape.moveTo(-depth / 2, 0);
  shape.lineTo(depth / 2, 0);
  shape.lineTo(depth / 2, 0.65);
  shape.lineTo(depth * 0.23, height * 0.64);
  shape.lineTo(depth * 0.2, height);
  shape.lineTo(-depth * 0.2, height);
  shape.lineTo(-depth * 0.23, height * 0.64);
  shape.lineTo(-depth / 2, 0.65);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, steps: 1 });
  geometry.translate(0, 0, -width / 2);
  return add(g, geometry, color, [x, 0, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
}
function hazardPlate(g, p, x, y, z, width, height) {
  box(g, p.dark, [x, y, z], [width, height, 0.12]);
  const count = Math.max(2, Math.floor(width / 0.7));
  for (let i = 0; i < count; i++) {
    const stripe = box(g, p.signal, [x - width * 0.4 + i * width * 0.8 / (count - 1), y, z + 0.075], [0.16, height * 0.82, 0.05], 0.18);
    stripe.rotation.z = -0.22;
  }
}
function arrows(g, y, width = 0.9) {
  for (const z of [-2, 0, 2]) for (const side of [-1, 1]) {
    const arrow = box(g, '#5eeab0', [side * width * 0.5, y, z], [0.18, 0.09, width * 1.5], 1.1);
    arrow.rotation.y = side * Math.PI / 4;
  }
}

function cityPillar(g, p) {
  tube(g, p.dark, [0, 0.25, 0], 1.3, 0.5);
  tube(g, p.shell, [0, 2.5, 0], 0.75, 4.5);
  for (const y of [0.8, 1.5, 2.2, 2.9]) tube(g, p.signal, [0, y, 0], 0.8, 0.14, 0.4);
  box(g, p.shell, [0, 4.5, 0], [2.7, 1.8, 1.1]);
  box(g, p.dark, [0, 4.5, 0.57], [2.35, 1.45, 0.08]);
  for (const x of [-0.72, 0, 0.72]) add(g, round, p.signal, [x, 4.5, 0.64], [0.25, 0.08, 0.25], [Math.PI / 2, 0, 0], 0.65);
  box(g, p.metal, [0, 5.47, 0], [2.85, 0.14, 1.25]);
}
function cityBlock(g, p) {
  jersey(g, p.metal, 4.05, 3.25, 3.65);
  hazardPlate(g, p, 0, 2.5, 0.83, 3.5, 0.9);
  for (const x of [-1.55, 1.55]) {
    box(g, p.dark, [x, 0.35, 0], [0.32, 0.55, 3.8]);
    box(g, p.signal, [x, 3.45, 0], [0.4, 0.35, 0.6], 0.7);
  }
}
function cityMover(g, p) {
  box(g, p.dark, [0, 0.5, 0], [3.6, 0.65, 3.6]);
  box(g, p.shell, [0, 1.45, -0.25], [3.3, 1.3, 2.9]);
  box(g, p.metal, [0, 2.7, -0.4], [2.25, 1.4, 2]);
  box(g, p.glass, [0, 2.85, 0.63], [1.9, 0.85, 0.08]);
  for (const x of [-1.65, 1.65]) for (const z of [-1.1, 1.1]) {
    add(g, round, p.dark, [x, 0.55, z], [0.55, 0.45, 0.55], [0, 0, Math.PI / 2]);
    box(g, p.signal, [x, 1.75, 0.7], [0.2, 0.2, 0.5], 0.5);
  }
  box(g, p.signal, [0, 3.5, -0.4], [1.1, 0.15, 0.4], 0.8);
  jersey(g, p.metal, 4.25, 1.35, 0.7).position.z = 1.7;
  hazardPlate(g, p, 0, 0.95, 1.9, 3.7, 0.6);
}
function citySide(g, p) {
  jersey(g, p.metal, 10, 2.65, 3.4);
  for (const x of [-3, 3]) {
    box(g, p.shell, [x, 3.2, 0], [3.6, 1.5, 0.7]);
    hazardPlate(g, p, x, 3.2, 0.4, 3.25, 1.1);
    box(g, p.signal, [x, 4.1, 0], [0.65, 0.2, 0.6], 0.7);
  }
}
function cityWall(g, p) {
  box(g, p.dark, [0, 1.95, 0], [23.8, 3.9, 0.8]);
  for (let i = 0; i < 6; i++) {
    const louver = box(g, i % 2 ? p.metal : p.shell, [0, 0.35 + i * 0.65, 0.5], [23.4, 0.5, 0.5]);
    louver.rotation.x = 0.16;
  }
  for (const x of [-11.7, -6, 0, 6, 11.7]) box(g, p.shell, [x, 2.05, 0.1], [0.45, 4.1, 1.2]);
  for (const x of [-8, 0, 8]) hazardPlate(g, p, x, 2.4, 0.85, 2.5, 1.1);
  box(g, p.signal, [0, 4.17, 0], [23.5, 0.12, 0.4], 0.5);
}
function cityGate(g, p) {
  box(g, p.dark, [0, 1.75, 0], [1.1, 3.5, 0.9]);
  add(g, round, p.metal, [0, 2.1, 0.05], [0.7, 0.8, 0.7], [Math.PI / 2, 0, 0]);
  box(g, p.metal, [0, 2.1, 0], [22, 0.7, 0.55]);
  for (const x of [-7.8, -2.6, 2.6, 7.8]) hazardPlate(g, p, x, 2.1, 0.32, 4.4, 0.58);
  for (const x of [-10.7, 10.7]) box(g, p.signal, [x, 2.1, 0], [0.35, 1.1, 0.7], 0.8);
}
function cityBoost(g, p) {
  box(g, p.dark, [0, 0.16, 0], [4, 0.32, 7]);
  for (const z of [-2, 0, 2]) add(g, ring, p.signal, [0, 0.36, z], [1.25, 1.25, 1], [Math.PI / 2, 0, 0], 0.3);
  for (const x of [-1.8, 1.8]) {
    box(g, p.metal, [x, 0.43, 0], [0.3, 0.55, 6.8]);
    for (const z of [-2.5, 0, 2.5]) box(g, '#60efad', [x, 0.76, z], [0.19, 0.12, 0.7], 0.8);
  }
  arrows(g, 0.52);
}

function spacePillar(g, p) {
  tube(g, p.dark, [0, 0.25, 0], 1.35, 0.5);
  tube(g, p.metal, [0, 2.1, 0], 0.6, 3.8);
  for (const x of [-0.7, 0.7]) box(g, p.shell, [x, 2.4, -0.2], [0.3, 3.8, 0.5]);
  const dish = new THREE.SphereGeometry(1.35, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  add(g, dish, p.shell, [0, 4.3, 0], [1, 0.48, 1], [Math.PI / 2, 0, 0]);
  add(g, ring, p.signal, [0, 4.3, 0.06], [1.28, 1.28, 1], [0, 0, 0], 0.3);
  box(g, p.dark, [0, 4.3, 0.45], [0.17, 0.17, 1.1]);
  add(g, ball, p.signal, [0, 4.3, 1], [0.2, 0.2, 0.2], [0, 0, 0], 0.8);
  box(g, p.signal, [0, 1.1, 0.65], [0.2, 0.45, 0.1], 0.5);
}
function spaceBlock(g, p) {
  tube(g, p.dark, [0, 0.15, 0], 1.6, 0.3);
  tube(g, p.metal, [0, 2, 0], 1.85, 3.6);
  for (const y of [0.35, 1.05, 2.95, 3.65]) tube(g, p.shell, [0, y, 0], 1.95, 0.22);
  for (const x of [-1.3, 1.3]) box(g, p.dark, [x, 2, 1.4], [0.24, 2.8, 0.3]);
  box(g, p.dark, [0, 2, 1.87], [1.1, 1.6, 0.08]);
  for (const y of [1.65, 2, 2.35]) box(g, p.signal, [0, y, 1.94], [0.7, 0.14, 0.08], 0.5);
  tube(g, p.dark, [0, 3.95, 0], 0.55, 0.38);
}
function spaceMover(g, p) {
  add(g, ball, p.metal, [0, 1.85, 0], [1.45, 1.3, 1.65]);
  box(g, p.shell, [0, 1.8, 0], [3.6, 0.55, 2.2]);
  for (const x of [-1.4, 1.4]) for (const z of [-1.25, 1.25]) {
    tube(g, p.dark, [x, 1, z], 0.65, 1.6);
    tube(g, p.signal, [x, 0.3, z], 0.53, 0.14, 0.8);
    tube(g, p.shell, [x, 1.7, z], 0.66, 0.22);
  }
  add(g, ring, p.dark, [0, 2.2, 1.55], [0.65, 0.65, 1]);
  add(g, ball, p.signal, [0, 2.2, 1.65], [0.52, 0.52, 0.23], [0, 0, 0], 0.65);
  box(g, p.shell, [0, 3.25, -0.5], [0.2, 1.2, 0.2]);
  box(g, p.signal, [0, 3.85, -0.5], [0.8, 0.12, 0.15], 0.5);
}
function spaceSide(g, p) {
  // A fallen solar wing is a solid tilted obstacle, not an open doorway.
  const wing = new THREE.Group(); g.add(wing); wing.position.set(0, 1.8, 0); wing.rotation.x = -0.28;
  box(wing, p.metal, [0, 0, 0], [10, 3.25, 0.35]);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) box(wing, j % 2 ? '#263c65' : '#35517a', [-4.3 + i * 1.23, -1.05 + j * 1.05, 0.22], [1.13, 0.94, 0.08]);
  for (const x of [-4.8, 0, 4.8]) box(wing, p.shell, [x, 0, 0.35], [0.16, 3.4, 0.18]);
  box(g, p.dark, [0, 0.35, 0], [9.7, 0.7, 3.6]);
  box(g, p.signal, [0, 0.65, 1.83], [5.5, 0.12, 0.08], 0.35);
}
function spaceWall(g, p) {
  box(g, p.metal, [0, 2, 0], [24, 4, 1.1]);
  for (let i = 0; i < 9; i++) {
    const x = -11.2 + i * 2.8;
    box(g, p.shell, [x, 2.05, 0.64], [0.45, 4.1, 0.4]);
    if (i < 8) box(g, p.dark, [x + 1.4, 2.1, 0.58], [1.9, 2.7, 0.12]);
  }
  box(g, p.shell, [0, 0.2, 0.5], [24.2, 0.4, 0.9]);
  box(g, p.signal, [0, 3.65, 0.95], [23, 0.15, 0.08], 0.6);
  for (const x of [-6, 6]) box(g, '#e6956e', [x, 2.1, 0.75], [1, 0.9, 0.08], 0.3);
}
function spaceGate(g, p) {
  for (const x of [-10.55, 10.55]) {
    box(g, p.dark, [x, 2, 0], [0.9, 4, 0.8]);
    box(g, p.shell, [x, 2.1, 0.1], [1.2, 2.2, 0.85]);
    box(g, p.signal, [x, 2.1, 0.55], [0.55, 1.2, 0.05], 0.5);
  }
  box(g, '#ee775d', [0, 2, 0], [20.8, 0.22, 0.18], 1.3);
  box(g, p.signal, [0, 2.55, 0], [20.8, 0.08, 0.13], 0.8);
  box(g, p.signal, [0, 1.45, 0], [20.8, 0.08, 0.13], 0.8);
}
function spaceBoost(g, p) {
  box(g, p.dark, [0, 0.12, 0], [3.9, 0.24, 6.9]);
  for (const x of [-1.65, 1.65]) {
    box(g, p.shell, [x, 0.55, 0], [0.6, 0.9, 6.4]);
    for (const z of [-2.5, -0.8, 0.8, 2.5]) box(g, '#60efad', [x, 1.03, z], [0.38, 0.12, 0.65], 0.75);
  }
  for (const z of [-2.2, 0, 2.2]) box(g, p.metal, [0, 0.3, z], [2.7, 0.25, 1.3]);
  arrows(g, 0.49, 0.9);
}

const city = { pillar: cityPillar, block: cityBlock, moving_block: cityMover, side_block: citySide, wall: cityWall, laser: cityGate, boost: cityBoost };
const space = { pillar: spacePillar, block: spaceBlock, moving_block: spaceMover, side_block: spaceSide, wall: spaceWall, laser: spaceGate, boost: spaceBoost };
export function buildTechObstacle(mapId, type) {
  const model = new THREE.Group();
  const builders = mapId === 'neon-city' ? city : space;
  if (!builders[type]) throw new Error(`Unknown tech obstacle ${type}`);
  builders[type](model, mapId === 'neon-city' ? CITY : SPACE);
  model.name = `${mapId}/${type}`;
  return model;
}
