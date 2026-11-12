import { THREE, group, box, panel, rod, cylinder, ring, engine, glow, ellipsoid, material } from './modelKit.js';

// Every vessel is built in its own proportions, with its bow along -Z.
// The game wrapper applies a common racing scale independently of these details.
function facets(parent, color, vertices, faces) {
  const positions = [];
  for (const face of faces) {
    for (let i = 1; i < face.length - 1; i++) {
      for (const j of [face[0], face[i], face[i + 1]]) positions.push(...vertices[j]);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material(color));
  parent.add(mesh);
  return mesh;
}

function taperedHull(parent, color, stations) {
  const vertices = stations.flatMap(([z, width, top, bottom]) => [
    [-width, top, z], [width, top, z], [width * 0.72, bottom, z], [-width * 0.72, bottom, z],
  ]);
  const faces = [[0, 3, 2, 1]];
  for (let i = 0; i < stations.length - 1; i++) {
    for (let side = 0; side < 4; side++) faces.push([i * 4 + side, i * 4 + (side + 1) % 4, (i + 1) * 4 + (side + 1) % 4, (i + 1) * 4 + side]);
  }
  const end = (stations.length - 1) * 4;
  faces.push([end, end + 1, end + 2, end + 3]);
  return facets(parent, color, vertices, faces);
}

function fan(parent, x, z, radius, color) {
  const g = group();
  g.position.set(x, 0.23, z);
  parent.add(g);
  const duct = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.93, 0.48, 40, 1, true), material(color));
  g.add(duct);
  ring(g, '#8d918c', [0, 0.24, 0], radius, 0.065, [Math.PI / 2, 0, 0]);
  ring(g, '#374044', [0, -0.20, 0], radius * 0.94, 0.09, [Math.PI / 2, 0, 0]);
  cylinder(g, '#151d22', [0, -0.16, 0], radius * 0.92, radius * 0.92, 0.04);
  const vertices = [], faces = [];
  for (let i = 0; i < 22; i++) {
    const a = i * Math.PI * 2 / 22;
    const r = radius * 0.91;
    const next = vertices.length;
    vertices.push([Math.cos(a) * 0.17, 0.03, Math.sin(a) * 0.17], [Math.cos(a + 0.14) * r, 0.04, Math.sin(a + 0.14) * r], [Math.cos(a + 0.30) * r, 0, Math.sin(a + 0.30) * r], [Math.cos(a + 0.30) * 0.17, 0, Math.sin(a + 0.30) * 0.17]);
    faces.push([next, next + 1, next + 2, next + 3]);
  }
  facets(g, '#737f80', vertices, faces);
  cylinder(g, '#a1a7a2', [0, 0.12, 0], 0.09, 0.20, 0.22);
  for (const a of [0, Math.PI * 2 / 3, Math.PI * 4 / 3]) rod(g, '#bec3ba', [0, 0.27, 0], [Math.cos(a) * radius, 0.27, Math.sin(a) * radius], 0.018);
}

function deckJet(parent, x, z, angle = 0) {
  const jet = group();
  jet.position.set(x, 0.76, z);
  jet.rotation.y = angle;
  parent.add(jet);
  taperedHull(jet, '#9da4a3', [[-0.31, 0.015, 0.03, 0], [-0.03, 0.055, 0.07, 0], [0.22, 0.07, 0.06, 0]]);
  panel(jet, '#929d9c', [[0, -0.12], [-0.23, 0.15], [-0.06, 0.11], [0, 0.18], [0.06, 0.11], [0.23, 0.15]], 0.015, 0.04);
  box(jet, '#b0b4b0', [0, 0.105, 0.14], [0.018, 0.12, 0.1], [0.25, 0, 0]);
}

function runway(parent, x, z, width, length, angle = 0) {
  const g = group();
  g.position.set(x, 0.735, z);
  g.rotation.y = angle;
  parent.add(g);
  box(g, '#3a3d3b', [0, -0.035, 0], [width, 0.035, length]);
  for (const side of [-1, 1]) box(g, '#d5d2b9', [side * (width * 0.5 - 0.06), 0, 0], [0.025, 0.012, length - 0.06]);
  for (let j = 0; j < 10; j++) box(g, '#d2cfb8', [0, 0.005, -length / 2 + 0.35 + j * (length - 0.6) / 10], [0.022, 0.014, 0.27]);
  for (const end of [-1, 1]) for (const side of [-1, 1]) box(g, '#cbc9b8', [side * width * 0.29, 0.006, end * (length * 0.5 - 0.30)], [width * 0.13, 0.014, 0.35]);
}

function carrierNumber(parent, pos, scale = 1, vertical = false) {
  // Vector strokes keep the deck and hull markings sharp without loading fonts.
  const marking = group();
  marking.position.set(...pos);
  marking.scale.setScalar(scale);
  if (vertical) marking.rotation.z = Math.PI / 2;
  parent.add(marking);
  const segments = [[[-0.1, -0.18], [0.1, -0.18]], [[-0.1, -0.18], [-0.1, 0]], [[-0.1, 0], [0.1, 0]], [[-0.1, 0], [-0.1, 0.18]], [[0.1, 0], [0.1, 0.18]], [[-0.1, 0.18], [0.1, 0.18]]];
  for (const [a, b] of segments) rod(marking, '#d4d2b2', [a[0] - 0.16, 0, a[1]], [b[0] - 0.16, 0, b[1]], 0.018);
  for (const [a, b] of [[[0.05, -0.18], [0.05, 0]], [[0.05, 0], [0.26, 0]], [[0.26, -0.18], [0.26, 0.18]]]) rod(marking, '#d4d2b2', [a[0], 0, a[1]], [b[0], 0, b[1]], 0.018);
}

function carrier(classic) {
  const g = group();
  const hull = classic ? '#62765b' : '#626d70';
  const edge = classic ? '#87947a' : '#8d9492';
  taperedHull(g, hull, [[-5.95, 0.28, 0.52, -0.04], [-4.7, 0.85, 0.64, -0.55], [-1.6, 1.25, 0.64, -0.69], [2.6, 1.45, 0.64, -0.62], [5.3, 1.1, 0.64, -0.20]]);
  panel(g, edge, [[-0.58, -5.92], [0.62, -5.92], [1.45, -1.9], [1.4, 4.9], [1.0, 5.5], [-1.32, 5.3], [-1.45, 2.4], [-1.12, -4.0]], 0.16, 0.63);
  for (const side of [-1, 1]) {
    for (const z of [-2.65, 2.65]) {
      const cx = side * (classic ? 2.05 : 2.2);
      // Outboard sponsons leave an unobstructed circular turbine aperture.
      panel(g, hull, [[side * 0.95, z - 1.05], [side * 1.65, z - 1.20], [side * 3.13, z - 0.88], [side * 3.3, z], [side * 3.04, z + 1.13], [side * 1.65, z + 1.24], [side * 0.95, z + 0.8]], 0.20, -0.07);
      fan(g, cx, z, 0.97, edge);
      for (let i = 0; i < 3; i++) box(g, '#bab9a6', [side * 3.03, 0.15, z - 0.55 + i * 0.55], [0.11, 0.04, 0.23]);
    }
  }
  runway(g, 0.38, -1.8, 1.02, 7.7, -0.045);
  runway(g, -0.14, 2.5, 1.12, 5.4, -0.22);
  box(g, hull, [-0.91, 0.98, 0.3], [0.52, 0.53, 2.45]);
  box(g, edge, [-0.92, 1.32, 0.38], [0.39, 0.22, 1.65]);
  box(g, '#353e40', [-0.92, 1.50, 0.13], [0.55, 0.18, 0.92]);
  box(g, '#a0aaa6', [-0.92, 1.63, 0.25], [0.59, 0.07, 0.9]);
  glow(g, '#97c6c8', [-0.63, 1.5, 0.12], [0.015, 0.055, 0.68]);
  cylinder(g, hull, [-0.93, 1.93, 0.57], 0.035, 0.07, 0.56, [0, 0, 0], 8);
  box(g, '#b0b8ab', [-0.93, 2.08, 0.57], [0.62, 0.15, 0.08]);
  rod(g, '#c3c5b7', [-1.0, 1.58, -0.25], [-1.0, 2.32, -0.25], 0.017);
  rod(g, '#bdc1b6', [-0.82, 1.59, 0.79], [-0.82, 2.15, 0.79], 0.015);
  for (let j = 0; j < 6; j++) {
    deckJet(g, 1.04, -3.9 + j * 0.80, -0.6);
    box(g, '#b4b9ad', [-1.23, 0.79, -3.5 + j * 0.63], [0.18, 0.10, 0.31]);
  }
  for (let j = 0; j < 5; j++) {
    box(g, '#38463f', [0.07, -0.30, -3.7 + j * 1.75], [1.7 + j * 0.06, 0.035, 0.07]);
  }
  for (const side of [-1, 1]) {
    rod(g, '#b8bcb4', [side * 0.55, 0.77, -5.7], [side * 1.25, 0.77, -1.5], 0.014);
    rod(g, '#abb4ac', [side * 1.35, 0.76, 1.6], [side * 1.04, 0.76, 5.0], 0.014);
    box(g, '#28352f', [side * 1.08, 0.12, 2.2], [0.05, 0.18, 1.4]);
    engine(g, [side * 0.65, -0.03, 5.2], 0.22, '#bbdfdd');
  }
  carrierNumber(g, [0.25, 0.76, -4.7], 0.85);
  if (classic) {
    carrierNumber(g, [-1.27, -0.01, 0.0], 1.4, true);
    carrierNumber(g, [1.27, -0.01, 0.0], 1.4, true);
  }
  return g;
}

export function buildHelicarrier() { return carrier(false); }
export function buildClassicHelicarrier() { return carrier(true); }

function destroyerHull(parent, color, width, length, y, height, z) {
  return facets(parent, color, [
    [0, y, z - length * 0.58], [-width / 2, y, z + length * 0.42], [width / 2, y, z + length * 0.42],
    [0, y + height, z + length * 0.23], [0, y - height * 0.42, z + length * 0.12],
  ], [[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 4, 1], [1, 4, 2], [2, 4, 0]]);
}

export function buildStarDestroyer() {
  const g = group();
  destroyerHull(g, '#8e9391', 8.7, 11.8, -0.22, 0.77, 0);
  destroyerHull(g, '#d0d0c7', 8.5, 11.6, -0.03, 0.89, -0.05);
  // The three sloping top faces meet at the dorsal ridge. Surface details sample
  // those same planes so their bases stay attached even near the narrow bow.
  const bowZ = -0.05 - 11.6 * 0.58;
  const sternZ = -0.05 + 11.6 * 0.42;
  const ridgeZ = -0.05 + 11.6 * 0.23;
  const halfWidthAt = (z) => (z - bowZ) / (sternZ - bowZ) * 4.25;
  const deckY = (x, z) => -0.03 + 0.89 * Math.min(
    (z - bowZ - Math.abs(x) * (sternZ - bowZ) / 4.25) / (ridgeZ - bowZ),
    (sternZ - z) / (sternZ - ridgeZ),
  );
  const surfacePlate = (color, x, z, width, length, height = 0.015) => {
    const corners = [[x - width / 2, z - length / 2], [x + width / 2, z - length / 2], [x + width / 2, z + length / 2], [x - width / 2, z + length / 2]];
    const vertices = corners.map(([px, pz]) => [px, deckY(px, pz) + 0.003, pz]);
    vertices.push(...corners.map(([px, pz]) => [px, deckY(px, pz) + height, pz]));
    return facets(g, color, vertices, [[4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [0, 1, 5, 4], [3, 7, 6, 2]]);
  };
  const hullSeam = (x1, z1, x2, z2, radius = 0.009) => rod(g, '#76827c', [x1, deckY(x1, z1) + 0.012, z1], [x2, deckY(x2, z2) + 0.012, z2], radius);
  const plateColors = ['#b2b9b1', '#bfc5bc', '#a4aea7', '#c5c9c0', '#acb6ae'];
  for (let row = 0; row < 23; row++) {
    const z = -6.03 + row * 0.458;
    const half = halfWidthAt(z - 0.21) - 0.055;
    const cells = Math.max(1, Math.floor(half / 0.43));
    const width = half / cells;
    for (const side of [-1, 1]) {
      for (let col = 0; col < cells; col++) {
        const x = side * (col + 0.5) * width;
        const variant = (row * 7 + col * 3) % plateColors.length;
        const length = 0.31 + ((row + col) % 3) * 0.045;
        surfacePlate(plateColors[variant], x, z, width * 0.93, length);
        hullSeam(x - width * 0.47, z - length / 2, x + width * 0.47, z - length / 2, 0.006);
        if ((row + col) % 3 === 0) hullSeam(x - width * 0.47, z - length / 2, x - width * 0.47, z + length / 2, 0.006);
        // Forward maintenance pits and outboard machinery stay outside the
        // footprint of the stepped superstructure added below.
        const terraceHalf = z > -1.824 && z < 3.976 ? (z + 1.824) / 5.8 * 2.45 : 0;
        if ((row + col) % 3 === 1 && Math.abs(x) > terraceHalf + 0.24) {
          const recessWidth = Math.min(width * 0.63, 0.25);
          surfacePlate('#64726c', x, z + 0.035, recessWidth, 0.23, 0.024);
          surfacePlate('#d0d4ca', x + side * 0.025, z + 0.055, recessWidth * 0.52, 0.105, 0.065);
          surfacePlate('#909f95', x - side * 0.04, z - 0.04, recessWidth * 0.30, 0.045, 0.045);
          if (row > 7) {
            for (let rib = 0; rib < 3; rib++) surfacePlate('#56655e', x, z - 0.07 + rib * 0.045, recessWidth * 0.85, 0.014, 0.039);
          }
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    // Longitudinal utility channels accent the triangular planform.
    for (const fraction of [0.34, 0.67, 0.93]) {
      const startZ = -5.8 + fraction * 0.3;
      const endZ = 2.32;
      hullSeam(side * halfWidthAt(startZ) * fraction, startZ, side * halfWidthAt(endZ) * fraction, endZ, 0.011);
    }
  }
  const trench = panel(g, '#373d3d', [[0, -6.68], [-4.31, 4.92], [4.31, 4.92]], 0.13, -0.20);
  trench.scale.set(1.015, 1, 1.015);
  for (let level = 0; level < 4; level++) {
    const w = 4.9 - level * 0.8;
    const l = 5.8 - level * 0.84;
    panel(g, level % 2 ? '#b8bcb7' : '#cacbc1', [[0, 1.25 - l * 0.53], [-w / 2, 1.25 + l * 0.47], [w / 2, 1.25 + l * 0.47]], 0.19, 0.78 + level * 0.19);
    const front = 1.25 - l * 0.53;
    const back = 1.25 + l * 0.47;
    const y = 0.78 + level * 0.19;
    for (const side of [-1, 1]) {
      rod(g, '#737f76', [0, y + 0.097, front], [side * w / 2, y + 0.097, back], 0.018);
      for (let i = 0; i < 9; i++) {
        const z = front + l * (0.18 + i * 0.084);
        const edge = (z - front) / l * w / 2;
        box(g, '#76847a', [side * (edge - 0.13), y + 0.105, z], [0.13, 0.025, 0.20]);
        if (i % 2 === 0) box(g, '#d2d6cb', [side * (edge - 0.12), y + 0.15, z - 0.025], [0.09, 0.065, 0.07]);
      }
    }
    box(g, '#69776f', [0, y, back + 0.004], [w * 0.88, 0.055, 0.016]);
    for (let i = 0; i < 14; i++) box(g, '#bfc8bc', [-w * 0.42 + i * w * 0.84 / 13, y + 0.01, back + 0.014], [0.032, 0.075, 0.035]);
  }
  box(g, '#808783', [0, 1.59, 3.18], [1.11, 0.8, 0.62]);
  box(g, '#c3c7bd', [0, 2.05, 3.13], [2.48, 0.33, 0.82]);
  box(g, '#d1d1c8', [0, 2.26, 3.18], [2.31, 0.10, 0.68]);
  box(g, '#454f52', [0, 2.075, 2.70], [1.99, 0.09, 0.018]);
  box(g, '#4f605d', [0, 2.075, 3.546], [2.12, 0.09, 0.018]);
  for (const side of [-1, 1]) {
    box(g, '#52635f', [side * 1.245, 2.075, 3.13], [0.016, 0.09, 0.64]);
    box(g, '#4a5a52', [side * 0.56, 1.62, 3.17], [0.02, 0.44, 0.36]);
    for (let i = 0; i < 5; i++) box(g, '#a1b7ad', [side * 1.257, 2.075, 2.88 + i * 0.12], [0.018, 0.049, 0.052]);
  }
  for (let i = 0; i < 24; i++) {
    const x = -0.96 + i * 1.92 / 23;
    box(g, i % 4 ? '#a0b1a5' : '#d8ded0', [x, 2.075, 2.687], [0.024, 0.072, 0.02]);
    box(g, '#b9c5b6', [x, 2.075, 3.558], [0.025, 0.07, 0.02]);
    if (i % 2 === 0) box(g, '#8a998f', [x, 2.33, 2.97 + (i % 3) * 0.1], [0.08, 0.055, 0.12]);
  }
  for (const x of [-0.87, 0.87]) {
    cylinder(g, '#b7bcb4', [x, 2.42, 3.2], 0.07, 0.13, 0.29);
    const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), material('#c5c9c1'));
    dome.position.set(x, 2.67, 3.2);
    g.add(dome);
    ring(g, '#747f7a', [x, 2.67, 3.2], 0.205, 0.012, [Math.PI / 2, 0, 0]);
  }
  rod(g, '#aab3ad', [0, 2.28, 3.4], [0, 2.86, 3.4], 0.025);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 34; i++) {
      const z = -5.93 + i * 0.313;
      const x = side * (z + 6.68) / 11.6 * 4.31;
      const assembly = group();
      assembly.position.set(x, -0.185, z);
      assembly.rotation.y = side * Math.atan(4.31 / 11.6);
      g.add(assembly);
      box(assembly, '#758379', [0, 0, 0], [0.067, 0.105, 0.19]);
      box(assembly, '#b6c0b1', [side * 0.043, 0.016, 0.035], [0.027, 0.038, 0.10]);
      if (i % 3 === 0) box(assembly, '#e2d9b4', [side * 0.060, 0.015, -0.04], [0.015, 0.022, 0.035]);
    }
    rod(g, '#9ca99e', [side * 0.23, -0.10, -6.03], [side * 4.26, -0.10, 4.80], 0.018);
  }
  for (let row = 0; row < 9; row++) {
    const z = -4.9 + row * 1.06;
    const half = (z + 6.7) * 0.365;
    for (const side of [-1, 1]) {
      const x = side * half * 0.83;
      surfacePlate(row % 2 ? '#a6aca6' : '#717b78', x, z, 0.10 + row * 0.018, 0.38, 0.035);
      box(g, '#f0e5bc', [side * half * 0.99, -0.19, z], [0.045, 0.035, 0.11]);
      if (row > 3) {
        surfacePlate('#9ca69e', side * half * 0.67, z, 0.30, 0.24, 0.07);
        surfacePlate('#6d7874', side * half * 0.69, z - 0.16, 0.11, 0.31, 0.08);
      }
    }
  }
  for (let i = 0; i < 5; i++) {
    const z = 0.2 + i * 0.72;
    for (const side of [-1, 1]) {
      const x = side * (1.7 + i * 0.20);
      const y = deckY(x, z);
      surfacePlate('#78877c', x, z, 0.32, 0.32, 0.045);
      cylinder(g, '#6d7773', [x, y + 0.11, z], 0.11, 0.15, 0.16, [0, 0, 0], 8);
      rod(g, '#b9c0b7', [x, y + 0.21, z], [x, y + 0.21, z - 0.36], 0.03);
    }
  }
  for (const x of [-1.45, 0, 1.45]) engine(g, [x, 0.03, 4.72], x === 0 ? 0.50 : 0.43, '#86c4ff');
  for (const x of [-2.7, -2.2, 2.2, 2.7]) engine(g, [x, -0.04, 4.85], 0.19, '#b0d9ff');
  box(g, '#202b2d', [0, -0.46, 1.6], [1.26, 0.06, 2.1]);
  return g;
}

function asterRib(parent, x, width, height, depth, color) {
  const section = [
    [-depth * 0.5, -height * 0.28], [-depth * 0.38, -height * 0.5], [depth * 0.36, -height * 0.5],
    [depth * 0.5, -height * 0.25], [depth * 0.46, height * 0.33], [depth * 0.25, height * 0.5],
    [-depth * 0.35, height * 0.5], [-depth * 0.5, height * 0.3],
  ];
  const vertices = [-1, 1].flatMap(side => section.map(([z, y]) => [x + side * width / 2, y, z]));
  const faces = [[0, 1, 2, 3, 4, 5, 6, 7], [15, 14, 13, 12, 11, 10, 9, 8]];
  for (let i = 0; i < 8; i++) faces.push([i, (i + 1) % 8, (i + 1) % 8 + 8, i + 8]);
  return facets(parent, color, vertices, faces);
}

export function buildDarkAster() {
  const g = group();
  ellipsoid(g, '#252029', [0, 0, 0], [5.96, 0.60, 0.84]);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const t = i / 17;
      const x = side * (0.78 + t * 5.12);
      const h = 1.2 + Math.pow(t, 3) * 1.0;
      const d = 1.54 + Math.pow(t, 2) * 1.15;
      asterRib(g, x, 0.15 + t * 0.065, h, d, i % 3 ? '#625960' : '#8b7d83');
      box(g, '#a19396', [x, h * 0.485, -0.04], [0.12 + t * 0.05, 0.07, d * 0.59]);
      box(g, '#342d38', [x, -0.08, -d * 0.495], [0.09, h * 0.55, 0.028]);
    }
    asterRib(g, side * 0.31, 0.41, 1.78, 2.42, '#766972');
    box(g, '#9e8c92', [side * 0.31, 0.92, -0.3], [0.28, 0.10, 1.50]);
    box(g, '#28242c', [side * 0.31, 0.12, -1.215], [0.18, 0.85, 0.035]);
    box(g, '#b2a4a6', [side * 0.31, -0.63, -1.19], [0.33, 0.14, 0.08]);
    for (let j = 0; j < 5; j++) box(g, '#453843', [side * 0.31, 0.25, -0.86 + j * 0.38], [0.47, 1.05, 0.075]);
    glow(g, '#d26260', [side * 0.31, 0, 1.21], [0.14, 0.23, 0.028]);
  }
  box(g, '#302732', [0, -0.2, 0], [0.14, 0.55, 2.0]);
  return g;
}

function mantaWing(parent, side, stations, colors, bottomColor) {
  // Triangular plates follow changing camber rather than a flat extruded wing.
  for (let i = 0; i < stations.length - 1; i++) {
    const [x0, z0, z1, y0, camber0] = stations[i];
    const [x1, z2, z3, y1, camber1] = stations[i + 1];
    const v = [
      [side * x0, y0, z0], [side * x0, y0 + camber0, (z0 + z1) * 0.5], [side * x0, y0 - 0.08, z1],
      [side * x1, y1, z2], [side * x1, y1 + camber1, (z2 + z3) * 0.5], [side * x1, y1 - 0.08, z3],
      [side * x0, y0 - 0.38, (z0 + z1) * 0.48], [side * x1, y1 - 0.21, (z2 + z3) * 0.48],
    ];
    facets(parent, colors[i % colors.length], v, [[0, 3, 4], [0, 4, 1], [1, 4, 5], [1, 5, 2]]);
    facets(parent, bottomColor, v, [[0, 6, 7], [0, 7, 3], [2, 5, 7], [2, 7, 6], [3, 7, 5], [0, 2, 6]]);
    rod(parent, bottomColor, v[0], v[3], 0.022);
    rod(parent, bottomColor, v[1], v[4], 0.015);
    rod(parent, bottomColor, v[3], v[4], 0.012);
  }
}

export function buildSanctuary() {
  const g = group();
  const stations = [[0.48, -1.2, 1.72, 0.14, 0.37], [1.3, -1.67, 1.20, 0.33, 0.48], [2.8, -1.35, 0.64, 0.36, 0.35], [4.6, -1.52, 1.35, 0.41, 0.10], [6.05, -1.85, 1.08, 0.85, 0.02]];
  for (const side of [-1, 1]) {
    mantaWing(g, side, stations, ['#b49362', '#7d6b51', '#534b3e', '#514a3e'], '#302f2b');
    const spine = taperedHull(g, '#81705b', [[-1.55, 0.17, 0.61, -0.14], [-1.0, 0.24, 0.80, -0.22], [1.2, 0.24, 0.53, -0.32], [2.05, 0.16, 0.15, -0.27]]);
    spine.position.x = side * 0.31;
    for (let j = 0; j < 5; j++) box(g, '#b29b78', [side * 0.31, 0.65 - j * 0.08, -0.75 + j * 0.51], [0.42, 0.08, 0.10]);
    box(g, '#242f31', [side * 0.31, 0.81, -0.78], [0.18, 0.035, 0.55]);
    engine(g, [side * 0.32, -0.01, 1.89], 0.20, '#42e7ff');
    engine(g, [side * 1.08, 0.07, 1.04], 0.13, '#84f2ff');
    engine(g, [side * 1.39, 0.10, 0.94], 0.10, '#78deff');
    glow(g, '#51edff', [side * 0.30, 0.51, 0.52], [0.19, 0.04, 0.37]);
    glow(g, '#8be7ff', [side * 0.76, 0.34, 0.65], [0.06, 0.035, 0.17]);
    const skirt = panel(g, '#454138', [[side * 0.6, -0.15], [side * 1.37, 0.64], [side * 1.13, 1.68], [side * 0.65, 1.25]], 0.10, -0.13);
    skirt.rotation.z = side * 0.18;
  }
  box(g, '#233139', [0, 0.36, 0.18], [0.12, 0.20, 2.0]);
  glow(g, '#c85677', [0, -0.12, 2.01], [0.16, 0.18, 0.08]);
  return g;
}

export function buildAsgardianArk() {
  const g = group();
  const stations = [[0.48, -1.36, 1.38, 0.15, 0.28], [1.36, -1.66, 1.60, 0.35, 0.30], [3.1, -1.15, 1.20, 0.30, 0.19], [4.68, -0.87, 0.53, 0.22, 0.11], [6.0, -0.61, 0.0, 0.32, 0.01]];
  for (const side of [-1, 1]) {
    mantaWing(g, side, stations, ['#8d9b9e', '#b7c0bf', '#84959a', '#aebcbe'], '#34444d');
    const spine = taperedHull(g, '#576975', [[-1.67, 0.15, 0.49, -0.35], [-0.8, 0.24, 0.72, -0.5], [1.35, 0.25, 0.28, -0.60], [2.05, 0.16, 0.04, -0.42]]);
    spine.position.x = side * 0.33;
    for (let j = 0; j < 4; j++) box(g, '#a2b1b6', [side * 0.33, 0.62 - j * 0.11, -0.81 + j * 0.62], [0.41, 0.09, 0.15]);
    const keel = panel(g, '#415865', [[side * 0.66, -0.7], [side * 1.65, 0.4], [side * 1.38, 1.66], [side * 0.73, 1.43]], 0.16, -0.39);
    keel.rotation.z = side * 0.14;
    engine(g, [side * 0.32, -0.22, 1.92], 0.17, '#85c4ef');
    rod(g, '#d0d6cd', [side * 1.4, 0.53, -1.53], [side * 4.42, 0.36, -0.74], 0.018);
    rod(g, '#667a82', [side * 1.4, 0.55, 0.1], [side * 3.7, 0.35, 0.84], 0.025);
    const fin = facets(g, '#768d99', [[side * 0.77, 0.45, -1.18], [side * 0.86, 0.95, -1.01], [side * 0.88, 0.51, -0.65]], [[0, 1, 2]]);
    fin.material.side = THREE.DoubleSide;
  }
  box(g, '#243946', [0, 0.15, 0.15], [0.11, 0.3, 2.0]);
  return g;
}
