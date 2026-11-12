import { THREE, group, box, ellipsoid, panel, rod, cylinder, ring, engine, glow } from './modelKit.js';

// Each craft is modeled in its own proportions, with its nose on -Z.
// Cross sections retain the hard chines of the photographed hulls.
function loft(parent, color, sections) {
  const vertices = [];
  for (const [z, w, h, y = 0] of sections) {
    for (const [x, v] of [[-0.72, 1], [0.72, 1], [1, 0.35], [1, -0.45], [0.65, -1], [-0.65, -1], [-1, -0.45], [-1, 0.35]]) {
      vertices.push(x * w, y + v * h, z);
    }
  }
  const indices = [];
  for (let s = 0; s < sections.length - 1; s++) {
    for (let j = 0; j < 8; j++) {
      const a = s * 8 + j, b = s * 8 + (j + 1) % 8, c = a + 8, d = b + 8;
      indices.push(a, c, b, b, c, d);
    }
  }
  for (let j = 1; j < 7; j++) {
    indices.push(0, j, j + 1);
    const end = (sections.length - 1) * 8;
    indices.push(end, end + j + 1, end + j);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.4, flatShading: true, side: THREE.DoubleSide }));
  parent.add(mesh);
  return mesh;
}

function canopy(parent, sections, frame = '#a2acb2', glass = '#142c38') {
  const mesh = loft(parent, glass, sections);
  mesh.material.dispose();
  mesh.material = new THREE.MeshPhysicalMaterial({ color: glass, metalness: 0.45, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.12 });
  sections.forEach(([z, w, h, y = 0], index) => {
    if (index === 0 || index === sections.length - 1) return;
    rod(parent, frame, [-w * 0.72, y + h, z], [w * 0.72, y + h, z], 0.027);
    for (const s of [-1, 1]) rod(parent, frame, [s * w * 0.72, y + h, z], [s * w, y + h * 0.35, z], 0.027);
  });
  for (const s of [-1, 1]) {
    for (let i = 0; i < sections.length - 1; i++) {
      const a = sections[i], b = sections[i + 1];
      rod(parent, frame, [s * a[1] * 0.72, (a[3] || 0) + a[2], a[0]], [s * b[1] * 0.72, (b[3] || 0) + b[2], b[0]], 0.025);
    }
  }
}

function mirroredPanel(parent, color, points, thickness, y) {
  for (const side of [-1, 1]) panel(parent, color, points.map(([x, z]) => [x * side, z]), thickness, y);
}

function vent(parent, pos, radius, color = '#5c6870', lit = '#95e7ff') {
  cylinder(parent, '#111820', pos, radius, radius, 0.13, [0, 0, 0], 24);
  ring(parent, color, [pos[0], pos[1] + 0.08, pos[2]], radius * 0.95, radius * 0.1, [Math.PI / 2, 0, 0]);
  cylinder(parent, lit, [pos[0], pos[1] + 0.09, pos[2]], radius * 0.25, radius * 0.25, 0.04);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    rod(parent, color, [pos[0] + Math.cos(a) * radius * 0.27, pos[1] + 0.09, pos[2] + Math.sin(a) * radius * 0.27], [pos[0] + Math.cos(a + 0.17) * radius * 0.83, pos[1] + 0.09, pos[2] + Math.sin(a + 0.17) * radius * 0.83], radius * 0.035);
  }
}

function armorSeams(parent, side, y, lines, color = '#222c34') {
  for (const [[x1, z1], [x2, z2]] of lines) rod(parent, color, [x1 * side, y, z1], [x2 * side, y, z2], 0.018);
}

export function buildXWing() {
  const ship = group();
  const white = '#c1c4bc', gray = '#787e7e', red = '#863a36', dark = '#343c40';
  loft(ship, white, [[-6, 0.12, 0.15, -0.08], [-5.15, 0.45, 0.28, -0.02], [-2.1, 0.61, 0.43, 0], [0.45, 0.68, 0.5, 0], [2.3, 0.68, 0.45, 0], [3.15, 0.48, 0.3, 0]]);
  panel(ship, '#b9aa68', [[-0.23, -5.7], [0.23, -5.7], [0.4, -2.25], [-0.4, -2.25]], 0.025, 0.35);
  for (const s of [-1, 1]) {
    panel(ship, red, [[s * 0.45, -4.9], [s * 0.57, -3.7], [s * 0.65, 0.4], [s * 0.54, 0.55]], 0.025, 0.16);
    for (let i = 0; i < 6; i++) box(ship, i % 2 ? gray : '#d5d7ce', [s * 0.615, 0.18, -1.5 + i * 0.53], [0.065, 0.27, 0.28]);
  }
  canopy(ship, [[-2.45, 0.37, 0.04, 0.42], [-1.53, 0.5, 0.35, 0.52], [-0.6, 0.48, 0.37, 0.54], [-0.2, 0.43, 0.06, 0.5]], '#777c79', '#17252c');
  box(ship, dark, [0, 0.58, 0.9], [0.75, 0.12, 1.4]);
  cylinder(ship, '#d9ded6', [0, 0.79, 0.62], 0.2, 0.2, 0.35);
  ellipsoid(ship, '#6c8b98', [0, 0.98, 0.62], [0.2, 0.14, 0.2]);
  glow(ship, '#47b5ff', [0, 0.99, 0.43], [0.06, 0.04, 0.035]);
  for (let i = 0; i < 6; i++) box(ship, '#575c58', [0, 0.65, 1.2 + i * 0.19], [0.7, 0.06, 0.07]);

  for (const side of [-1, 1]) for (const upper of [-1, 1]) {
    const wing = group();
    ship.add(wing);
    wing.rotation.z = side * upper * 0.27;
    wing.position.y = upper * 0.24;
    panel(wing, white, [[side * 0.6, 0], [side * 5.1, 1.15], [side * 5.1, 2.4], [side * 0.6, 1.9]], 0.14, 0);
    panel(wing, red, [[side * 1.85, 0.38], [side * 4.7, 1.12], [side * 4.7, 1.42], [side * 1.85, 0.86]], 0.018, upper * 0.09);
    for (let i = 0; i < 5; i++) box(wing, i === 1 || i === 4 ? '#585c5b' : gray, [side * (2.5 + i * 0.46), upper * 0.1, 1.6 + i * 0.06], [0.3, 0.03, 0.32]);
    armorSeams(wing, side, upper * 0.095, [[[1.8, 0.35], [1.8, 2]], [[3.15, 0.69], [3.15, 2.15]], [[4.6, 1.03], [4.6, 2.31]]]);
    const x = side * 1.25;
    cylinder(wing, gray, [x, 0, 1.35], 0.41, 0.43, 2.4, [Math.PI / 2, 0, 0]);
    cylinder(wing, '#c7c7ba', [x, 0, 0.15], 0.46, 0.45, 0.58, [Math.PI / 2, 0, 0]);
    cylinder(wing, '#202729', [x, 0, -0.15], 0.35, 0.35, 0.035, [Math.PI / 2, 0, 0]);
    ring(wing, '#b5b7ad', [x, 0, -0.18], 0.405, 0.06);
    rod(wing, '#bbc1b9', [x - 0.37, 0, -0.2], [x + 0.37, 0, -0.2], 0.02);
    cylinder(wing, dark, [x, 0, 2.6], 0.26, 0.34, 1.3, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 7; i++) ring(wing, '#71756d', [x, 0, 2.1 + i * 0.17], 0.3, 0.025);
    engine(wing, [x, 0, 3.2], 0.26, '#ee8bca');
    const tip = side * 5.1;
    cylinder(wing, gray, [tip, 0, 0.45], 0.13, 0.16, 1.5, [Math.PI / 2, 0, 0]);
    rod(wing, '#919991', [tip, 0, -0.3], [tip, 0, -2.7], 0.052);
    ring(wing, white, [tip, 0, -1.25], 0.08, 0.025);
    cylinder(wing, '#bec8c0', [tip, 0, -2.75], 0.04, 0.065, 0.3, [Math.PI / 2, 0, 0]);
    for (const f of [-1, 1]) box(wing, gray, [tip + f * 0.12, 0, -2.53], [0.19, 0.025, 0.32], [0, f * 0.3, 0]);
  }
  return ship;
}

export function buildMilano() {
  const ship = group();
  const blue = '#466986', gold = '#c29442', silver = '#acb8bc', dark = '#2b3744';
  loft(ship, blue, [[-5.3, 0.04, 0.05, -0.4], [-4.45, 0.64, 0.36, -0.18], [-2.4, 1.08, 0.5, 0], [-0.1, 1.26, 0.55, 0.05], [1.75, 0.95, 0.45, 0.07], [3.1, 0.5, 0.23, 0.1]]);
  loft(ship, gold, [[-5.34, 0.035, 0.08, -0.38], [-4.45, 0.17, 0.38, -0.14], [-3.3, 0.23, 0.2, 0.26], [-2.1, 0.12, 0.12, 0.49]]);
  canopy(ship, [[-4.3, 0.22, 0.08, 0.16], [-3.35, 0.48, 0.37, 0.35], [-2.35, 0.53, 0.42, 0.5], [-1.4, 0.42, 0.17, 0.64]], silver, '#17353e');
  mirroredPanel(ship, silver, [[0.47, -2.1], [1.12, -2.85], [1.55, -1.2], [0.8, 1.2]], 0.14, 0.6);

  for (const side of [-1, 1]) {
    const wing = group(); ship.add(wing); wing.rotation.z = side * 0.075;
    panel(wing, blue, [[side * 0.85, -2.9], [side * 2.2, -2.05], [side * 5.9, 1.7], [side * 5.6, 2.35], [side * 2.7, 1.5], [side * 1.0, 0.35]], 0.24, 0.16);
    panel(wing, gold, [[side * 1.1, -2.78], [side * 2.3, -1.85], [side * 5.85, 1.7], [side * 5.35, 1.55], [side * 2.1, -1.45], [side * 1.1, -1.9]], 0.025, 0.3);
    panel(wing, silver, [[side * 1.6, -1.65], [side * 2.65, -0.65], [side * 5.5, 2.25], [side * 4.3, 1.76], [side * 2.8, 0.9]], 0.035, 0.31);
    for (let i = 0; i < 3; i++) {
      const x = 1.6 + i * 0.95, z = 0.3 + i * 0.55;
      panel(wing, i === 1 ? gold : blue, [[side * x, z - 1.1], [side * (x + 1.0), z - 0.25], [side * (x + 1.95), z + 3.65], [side * (x + 0.5), z + 2.25]], 0.13, 0.28 - i * 0.06);
      panel(wing, silver, [[side * (x + 0.12), z - 0.65], [side * (x + 0.39), z - 0.33], [side * (x + 1.77), z + 3.3], [side * (x + 0.88), z + 1.6]], 0.025, 0.36 - i * 0.06);
      rod(wing, dark, [side * (x + 0.4), 0.39 - i * 0.06, z], [side * (x + 1.55), 0.39 - i * 0.06, z + 2.8], 0.022);
    }
    // Leading knife fins and orange tail panels distinguish the feathered planform.
    panel(wing, blue, [[side * 1.3, -0.8], [side * 2.35, -3.1], [side * 2.75, 0.15], [side * 1.6, 1.7]], 0.12, 0.58);
    panel(wing, silver, [[side * 1.42, -0.5], [side * 2.34, -2.95], [side * 2.5, -0.1]], 0.025, 0.66);
    ring(wing, '#e4e0ce', [side * 4.8, 0.33, 1.55], 0.23, 0.055, [Math.PI / 2, 0, 0]);
    box(wing, '#a04735', [side * 4.8, 0.34, 1.55], [0.32, 0.02, 0.06], [0, side * 0.4, 0]);
    engine(ship, [side * 2.1, -0.12, 2.2], 0.36, '#9eeeff');
    cylinder(ship, silver, [side * 1.12, 0.3, 1.65], 0.36, 0.3, 2.7, [Math.PI / 2, 0, 0]);
    engine(ship, [side * 1.12, 0.3, 3.05], 0.31, '#95e9ff');
    for (let i = 0; i < 4; i++) box(ship, dark, [side * (0.91 + i * 0.12), 0.72, 0.55], [0.055, 0.04, 0.7]);
    const tail = panel(ship, gold, [[0, 0.6], [0.82, 2.0], [2.45, 3.2], [1.5, 0.85]], 0.12, 0);
    tail.rotation.z = side * 1.0; tail.position.set(side * 0.65, 0.3, 0.35); tail.scale.x = side;
  }
  const dorsal = panel(ship, blue, [[0, 0.7], [1.85, 2.4], [1.65, 3.8], [0, 2.8]], 0.12, 0);
  dorsal.rotation.z = Math.PI / 2; dorsal.position.y = 0.4;
  engine(ship, [0, 0.1, 3.3], 0.38, '#c7f2ff');
  return ship;
}

export function buildQuinjet() {
  const ship = group(), hull = '#697477', light = '#939c9b', dark = '#303a3c';
  loft(ship, hull, [[-5, 0.33, 0.27, -0.06], [-4.4, 0.75, 0.48, 0], [-2.5, 0.95, 0.53, 0], [0.35, 1.16, 0.5, 0], [2.5, 0.72, 0.4, 0], [3.8, 0.25, 0.2, 0.17]]);
  loft(ship, dark, [[-5.04, 0.22, 0.15, -0.1], [-4.55, 0.68, 0.25, -0.07], [-3.6, 0.7, 0.18, -0.25]]);
  canopy(ship, [[-4.2, 0.48, 0.06, 0.39], [-3.5, 0.63, 0.31, 0.5], [-2.55, 0.6, 0.25, 0.5], [-2, 0.43, 0.06, 0.5]], '#a0aaa7', '#202d33');
  mirroredPanel(ship, hull, [[0.7, -2.5], [2.0, -1.2], [5.7, 2.4], [5.9, 3.2], [2.1, 1.9], [0.7, 1.3]], 0.22, 0.05);
  mirroredPanel(ship, light, [[1.0, -1.8], [2.0, -0.8], [4.6, 2.0], [2.35, 1.45], [1.1, 0.65]], 0.04, 0.18);
  for (const side of [-1, 1]) {
    const wingtip = panel(ship, '#5b686c', [[0, -0.6], [0.8, 0], [1.2, 1.5], [0, 0.9]], 0.13, 0);
    wingtip.position.set(side * 4.95, 0.0, 2.05); wingtip.rotation.z = side * -0.9; wingtip.scale.x = side;
    const tail = panel(ship, light, [[0, -0.4], [1.75, 1.2], [1.5, 2.5], [0, 1.5]], 0.13, 0);
    tail.position.set(side * 0.55, 0.35, 1.9); tail.rotation.z = side * 0.95; tail.scale.x = side;
    loft(ship, dark, [[-0.7, 0.37, 0.3, -0.1], [1.7, 0.45, 0.38, -0.1], [3.0, 0.33, 0.25, -0.08]]).position.x = side * 1.35;
    box(ship, '#18262c', [side * 1.35, -0.1, -0.73], [0.52, 0.39, 0.08]);
    for (let i = 0; i < 5; i++) box(ship, '#7e8786', [side * 1.35, -0.23 + i * 0.07, -0.79], [0.48, 0.025, 0.04]);
    engine(ship, [side * 1.35, -0.1, 3.05], 0.28, '#b2dbe9');
    armorSeams(ship, side, 0.2, [[[1.4, -0.9], [1.9, 1.4]], [[2.2, -0.4], [3.4, 1.8]], [[3.0, 0.4], [4.2, 2.1]], [[1.95, 1.4], [4.8, 2.6]]]);
    box(ship, '#c0c6bb', [side * 2.8, 0.205, 1.08], [0.12, 0.025, 0.42], [0, side * 0.7, 0]);
    glow(ship, side === -1 ? '#ef6a5e' : '#81dce5', [side * 5.7, 0.12, 2.7], [0.09, 0.05, 0.15]);
    rod(ship, dark, [side * 0.75, -0.36, -2.3], [side * 0.75, -0.36, -3.5], 0.08);
  }
  for (let i = 0; i < 5; i++) box(ship, dark, [0, 0.56, 0.25 + i * 0.24], [1.15, 0.035, 0.09]);
  return ship;
}

export function buildKreeShuttle() {
  const ship = group(), hull = '#34434c', edge = '#548e9d', armor = '#4d5b62', dark = '#222b33';
  loft(ship, hull, [[-5.9, 1.4, 0.25, -0.3], [-4.7, 2.2, 0.45, -0.15], [-1.8, 2.65, 0.75, 0], [1.6, 2.65, 0.93, 0.03], [3.5, 2.2, 0.74, 0], [4.2, 1.6, 0.5, -0.12]]);
  mirroredPanel(ship, edge, [[1.4, -5.9], [2.25, -4.7], [3.85, -1.2], [3.5, 2.7], [2.1, 4.25], [1.7, 2.7], [2.65, 0.7]], 0.25, -0.06);
  mirroredPanel(ship, armor, [[0.65, -4.8], [1.95, -4.0], [3.3, -0.7], [2.95, 2.3], [1.6, 3.65], [1.65, 0.8]], 0.34, 0.58);
  mirroredPanel(ship, dark, [[0.6, -5.35], [1.6, -4.7], [2.0, -2.5], [1.5, -0.7]], 0.2, 0.3);
  mirroredPanel(ship, edge, [[0.85, -3.6], [1.32, -3.05], [2.75, -0.1], [2.8, 0.45], [1.9, -0.9]], 0.04, 0.78);
  panel(ship, '#4e656e', [[-1.6, 3.5], [-1.9, 2.4], [-0.8, 1.4], [0.8, 1.4], [1.9, 2.4], [1.6, 3.5]], 0.2, 0.89);
  loft(ship, dark, [[-3.7, 0.55, 0.06, 0.58], [-2.5, 0.88, 0.28, 0.75], [-1.15, 0.78, 0.35, 0.89], [-0.55, 0.59, 0.14, 0.95]]);
  canopy(ship, [[-2.7, 0.53, 0.03, 1.04], [-2.1, 0.72, 0.1, 1.11], [-1.45, 0.67, 0.1, 1.13], [-1.16, 0.48, 0.02, 1.12]], '#788c90', '#1c2c34');
  for (const side of [-1, 1]) {
    armorSeams(ship, side, 0.795, [[[1.2, -3.8], [2.25, -2.45]], [[1.65, -2.0], [3.02, -0.65]], [[1.8, -0.3], [3.1, 0.5]], [[1.75, 0.85], [2.8, 1.9]], [[1.6, 2.15], [2.5, 2.65]]], '#1e2a31');
    for (let i = 0; i < 4; i++) {
      box(ship, dark, [side * 2.55, 0.81, 0.25 + i * 0.26], [0.3, 0.05, 0.09], [0, side * -0.2, 0]);
      box(ship, '#77969b', [side * 2.2, 0.8, -1.2 + i * 0.12], [0.07, 0.05, 0.06]);
    }
    loft(ship, dark, [[0.9, 0.42, 0.36, 0.2], [3.5, 0.48, 0.4, 0.2], [4.3, 0.36, 0.3, 0.1]]).position.x = side * 1.7;
    engine(ship, [side * 1.7, 0.1, 4.3], 0.27, '#72e5f4');
    rod(ship, '#819497', [side * 2.9, 0.8, 0.2], [side * 2.9, 0.8, -1.5], 0.075);
  }
  box(ship, '#1a2630', [0, -0.24, -5.92], [1.82, 0.14, 0.04]);
  return ship;
}

export function buildNovaStarblaster() {
  const ship = group(), gold = '#c39b47', teal = '#355d66', dark = '#2d3839';
  loft(ship, gold, [[-4.2, 0.025, 0.035, 0], [-2.8, 0.42, 0.3, 0], [-1.15, 0.9, 0.58, 0], [0.8, 0.9, 0.56, 0], [2.3, 0.45, 0.3, 0]]);
  canopy(ship, [[-2.3, 0.22, 0.02, 0.31], [-1.4, 0.45, 0.15, 0.55], [-0.4, 0.47, 0.2, 0.57], [0.1, 0.32, 0.04, 0.58]], gold, '#263e48');
  for (let i = 0; i < 6; i++) {
    const fin = group(); ship.add(fin); fin.rotation.z = Math.PI / 6 + i * Math.PI / 3;
    panel(fin, gold, [[0.55, -1.8], [1.1, -1.4], [5.8, 1.6], [3.4, 1.05], [0.8, 0.65]], 0.12, 0);
    panel(fin, teal, [[1.1, -1.2], [5.32, 1.4], [3.12, 0.8], [1.22, 0.38]], 0.028, 0.08);
    panel(fin, teal, [[1.1, -1.2], [5.32, 1.4], [3.12, 0.8], [1.22, 0.38]], 0.028, -0.08);
    rod(fin, '#d3b772', [0.85, 0, -1.55], [5.73, 0, 1.59], 0.04);
    rod(fin, dark, [1.22, 0.1, 0.37], [3.1, 0.1, 0.79], 0.022);
    loft(fin, gold, [[-1.5, 0.2, 0.18, 0], [0.7, 0.24, 0.22, 0], [1.5, 0.15, 0.13, 0]]).position.x = 0.93;
    engine(fin, [0.93, 0, 1.55], 0.15, '#ffe6a0');
  }
  ring(ship, dark, [0, 0, 1.5], 0.65, 0.08);
  engine(ship, [0, 0, 2.3], 0.36, '#fff0b0');
  for (const s of [-1, 1]) {
    panel(ship, teal, [[s * 0.22, -2.8], [s * 0.65, -1.4], [s * 0.68, 0.35], [s * 0.33, 0.6]], 0.025, 0.47);
    rod(ship, '#d8b869', [s * 0.6, 0.35, -1.9], [s * 0.9, 0.35, 0.65], 0.055);
  }
  return ship;
}

export function buildRavager() {
  const ship = group(), hull = '#505c67', blue = '#3b6477', red = '#78434a', edge = '#9da8aa', dark = '#242d38';
  // The prow drops below the cockpit instead of ending in a flat fighter nose.
  loft(ship, hull, [[-4.75, 0.28, 0.5, -1.0], [-4.05, 0.76, 0.71, -0.52], [-2.5, 1.12, 0.61, -0.05], [-0.5, 1.3, 0.57, 0.13], [1.5, 1.12, 0.45, 0.12], [3.2, 0.62, 0.3, 0.05]]);
  loft(ship, red, [[-4.77, 0.29, 0.51, -1.0], [-4.47, 0.53, 0.6, -0.75], [-4.15, 0.69, 0.64, -0.52]]);
  canopy(ship, [[-3.25, 0.42, 0.02, 0.53], [-2.2, 0.76, 0.41, 0.71], [-0.55, 0.84, 0.53, 0.78], [0.7, 0.55, 0.17, 0.65]], hull, '#1b303c');
  mirroredPanel(ship, hull, [[0.65, -2.8], [1.65, -2.3], [3.0, -1.1], [5.5, 2.25], [4.7, 2.1], [2.5, 1.2], [0.9, 0.5]], 0.26, 0.2);
  mirroredPanel(ship, blue, [[0.9, -2.4], [1.75, -1.85], [4.9, 1.85], [2.3, 0.8], [1.1, 0.2]], 0.06, 0.37);
  for (const side of [-1, 1]) {
    const sweptFin = panel(ship, hull, [[0, -1.0], [2.2, -1.85], [1.1, 1.25], [0, 2.5]], 0.13, 0);
    sweptFin.position.set(side * 1.25, 0.5, 0.5); sweptFin.scale.x = side; sweptFin.rotation.z = side * 0.42;
    const finTrim = panel(ship, edge, [[0.18, -0.92], [2.15, -1.8], [1.72, -0.91], [0.25, 0.15]], 0.025, 0);
    finTrim.position.copy(sweptFin.position); finTrim.position.y += 0.09; finTrim.scale.x = side; finTrim.rotation.z = side * 0.42;
    vent(ship, [side * 1.75, 0.38, -0.45], 0.48, edge, '#88c5d2');
    glow(ship, '#72dff5', [side * 1.75, 0.42, -0.83], [0.3, 0.07, 0.1]);
    loft(ship, hull, [[-0.2, 0.4, 0.35, 0.12], [2.8, 0.4, 0.35, 0.12], [3.7, 0.26, 0.22, 0.12]]).position.x = side * 1.45;
    for (let i = 0; i < 3; i++) {
      const x = side * (1.2 + i * 0.48);
      panel(ship, i === 1 ? edge : hull, [[x - side * 0.22, 0.5], [x + side * 0.3, 0.9], [x + side * 0.8, 4.2 - i * 0.35], [x + side * 0.12, 3.4]], 0.11, 0.48 - i * 0.1);
      box(ship, dark, [x, 0.6 - i * 0.1, 1.9], [0.15, 0.05, 0.8], [0, side * 0.19, 0]);
    }
    engine(ship, [side * 1.45, 0.12, 3.75], 0.28, '#ffc77f');
    engine(ship, [side * 0.65, -0.22, 3.25], 0.17, '#bcefff');
    armorSeams(ship, side, 0.41, [[[1.1, -1.8], [1.2, -0.9]], [[2.45, -1.0], [2.5, 0.7]], [[3.35, 0], [3.7, 1.3]]]);
    for (let i = 0; i < 4; i++) box(ship, '#c3a257', [side * (1.16 + i * 0.11), 0.51, -0.95 + i * 0.07], [0.055, 0.03, 0.27], [0, side * 0.3, 0]);
    rod(ship, dark, [side * 0.57, -0.45, -3.2], [side * 0.57, -0.9, -4.5], 0.085);
  }
  return ship;
}
