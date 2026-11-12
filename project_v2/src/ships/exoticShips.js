import { THREE, material, group, box, ellipsoid, panel, rod, cylinder, ring, engine, glow } from './modelKit.js';

// These hulls use reference-specific cross sections; Y is up and the bow points -Z.
function verticalPanel(parent, color, pointsXY, depth = 0.16, z = 0) {
  const shape = new THREE.Shape(pointsXY.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geometry.translate(0, 0, z - depth / 2);
  const mesh = new THREE.Mesh(geometry, material(color));
  parent.add(mesh);
  return mesh;
}

function annulusSegment(parent, color, inner, outer, start, end, depth, z = 0, oval = 1) {
  const shape = new THREE.Shape();
  const steps = Math.max(3, Math.ceil((end - start) * 16));
  for (let i = 0; i <= steps; i++) {
    const angle = start + (end - start) * i / steps;
    const x = Math.cos(angle) * outer * oval;
    const y = Math.sin(angle) * outer;
    if (!i) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const angle = start + (end - start) * i / steps;
    shape.lineTo(Math.cos(angle) * inner * oval, Math.sin(angle) * inner);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, z - depth / 2);
  const mesh = new THREE.Mesh(geo, material(color));
  parent.add(mesh);
  return mesh;
}

export function buildQShip() {
  const ship = group();
  const carbon = '#292b2f';
  annulusSegment(ship, '#121619', 3.8, 5.25, 0, Math.PI * 2, 1.42, 0, 0.89);
  annulusSegment(ship, '#464449', 4.2, 5.42, 0, Math.PI * 2, 0.6, 0, 0.89);
  for (let i = 0; i < 32; i++) {
    const angle = i * Math.PI / 16;
    const broad = i % 4 === 0;
    annulusSegment(ship, i % 3 === 0 ? '#696267' : '#3b373c', broad ? 4.15 : 4.3, 5.38,
      angle + 0.018, angle + Math.PI / 16 - 0.018, broad ? 1.83 : 1.65, 0, 0.89);
    annulusSegment(ship, '#181b20', 3.78, 4.14, angle + 0.025, angle + 0.14, 1.18, 0, 0.89);
    if (i < 8 || i > 24) {
      for (const face of [-1, 1]) {
        const mesh = annulusSegment(ship, '#e87c25', 3.75, 3.98, angle + 0.015, angle + 0.14, 0.09, face * 0.97, 0.89);
        mesh.material = material('#ee7b25', true);
      }
      const x = Math.cos(angle + 0.08) * 3.58;
      const y = Math.sin(angle + 0.08) * 4;
      box(ship, '#5d4940', [x, y, -0.7], [0.16, 0.32, 0.52], [0, 0, angle]);
    }
    if (i % 2 === 0) {
      const x = Math.cos(angle) * 4.2;
      const y = Math.sin(angle) * 4.72;
      box(ship, '#8c7d71', [x, y, -0.94], [0.12, 0.38, 0.04], [0, 0, angle]);
    }
  }
  verticalPanel(ship, carbon, [[-4.23, -1.4], [-4.65, -3.45], [-2.36, -5.8], [-2.85, -3.14], [-3.4, -2.5]], 0.46, -0.86);
  verticalPanel(ship, '#57525a', [[4.14, -0.8], [4.57, -1.5], [2.45, -5.7], [2.95, -2.9]], 0.28, -0.76);
  verticalPanel(ship, '#777078', [[4.26, -1.7], [3.6, -3.3], [2.5, -5.7], [3.16, -2.8]], 0.12, -1.02);
  box(ship, '#1a1c21', [-0.2, 5.25, 0], [0.8, 0.5, 1.5]);
  glow(ship, '#a8d9dc', [-0.2, 5.45, -0.77], [0.11, 0.12, 0.025]);
  box(ship, '#6f5945', [3.82, -0.5, -0.1], [1.2, 0.42, 1.65], [0, 0, 0.12]);
  glow(ship, '#ff9a3c', [3.36, -0.5, -0.95], [0.19, 0.36, 0.05]);
  return ship;
}

function disc(parent, y, radius, height, color) {
  cylinder(parent, color, [0, y, 0], radius * 0.9, radius, height, [0, 0, 0], 48);
  ring(parent, '#292e2e', [0, y - height * 0.5, 0], radius * 0.96, 0.055, [Math.PI / 2, 0, 0]);
  ring(parent, '#8f958b', [0, y + height * 0.43, 0], radius * 0.91, 0.035, [Math.PI / 2, 0, 0]);
}

export function buildStatesman() {
  const ship = group();
  disc(ship, 3.3, 2.45, 0.62, '#9b9c8d');
  disc(ship, 2.92, 2.72, 0.22, '#747b74');
  disc(ship, 3.73, 1.58, 0.3, '#72776a');
  disc(ship, 4.12, 1.15, 0.3, '#353e35');
  disc(ship, 4.43, 1.3, 0.13, '#737b67');
  disc(ship, 1.65, 2.36, 0.3, '#636b62');
  disc(ship, 1.4, 2.43, 0.25, '#969785');
  disc(ship, 1.14, 2.12, 0.23, '#343e39');
  cylinder(ship, '#232e2c', [0, 2.18, 0], 0.67, 0.98, 1.36, [0, 0, 0], 16);
  cylinder(ship, '#35463f', [0, -0.65, 0], 0.72, 0.53, 3.65, [0, 0, 0], 12);
  cylinder(ship, '#252e2c', [0, -3.48, 0], 0.43, 0.1, 3.1, [0, 0, 0], 8);
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    const x = Math.sin(angle);
    const z = Math.cos(angle);
    box(ship, '#3e4b44', [x * 0.69, -0.2, z * 0.69], [0.2, 2.95, 0.2]);
    box(ship, '#9da394', [x * 2.37, 3.27, z * 2.37], [0.12, 0.14, 0.14]);
    if (i % 2 === 0) {
      rod(ship, '#596357', [x * 1.72, 1.05, z * 1.72], [x * 0.75, -0.8, z * 0.75], 0.08);
      box(ship, '#767c68', [x * 1.97, 1.3, z * 1.97], [0.18, 0.4, 0.23]);
    }
  }
  for (let i = 0; i < 6; i++) {
    box(ship, '#708272', [-0.5, -i * 0.5, -0.56], [0.26, 0.21, 0.13]);
    box(ship, '#192724', [0.23, -i * 0.55, -0.54], [0.36, 0.12, 0.12]);
  }
  verticalPanel(ship, '#697467', [[-0.48, 0.9], [-0.75, -1.5], [-0.4, -5.7], [-0.14, -2.2]], 0.21, 0.1);
  verticalPanel(ship, '#464f47', [[0.4, 0.8], [0.8, -0.9], [0.35, -5.2], [0.18, -1.7]], 0.18, 0.1);
  glow(ship, '#9ed6ba', [0, 2.26, -0.73], [0.42, 0.04, 0.05]);
  box(ship, '#475045', [0.2, 4.63, 0.2], [0.2, 0.25, 0.34]);
  return ship;
}

export function buildDarkElfSkiff() {
  const ship = group();
  panel(ship, '#242329', [[0, -2.2], [-3.1, -0.5], [-4.5, 0.25], [-2.3, 0.5], [-0.7, 0.94], [0.7, 0.94], [2.3, 0.5], [4.5, 0.25], [3.1, -0.5]], 0.38, 3.12);
  panel(ship, '#45434a', [[0, -2.15], [-1.85, -0.54], [-3.7, 0.03], [-1.85, 0.12], [0, -0.75], [1.85, 0.12], [3.7, 0.03], [1.85, -0.54]], 0.12, 3.38);
  panel(ship, '#171920', [[-0.5, -1.5], [-0.96, 0.55], [0, 1.6], [0.96, 0.55], [0.5, -1.5]], 0.8, 2.75);
  verticalPanel(ship, '#262630', [[-0.7, 3.1], [-0.84, 0.9], [-0.44, -3.5], [-0.13, -6.15], [-0.04, 2.8]], 0.7, -0.05);
  verticalPanel(ship, '#494750', [[0.7, 3.1], [0.8, 0.9], [0.4, -3.7], [0.14, -5.7], [0.02, 2.8]], 0.63, -0.02);
  verticalPanel(ship, '#0f1117', [[-0.25, 2.8], [-0.25, -1.0], [0, -5.3], [0.29, -0.8], [0.25, 2.8]], 0.77, -0.07);
  for (let i = 0; i < 8; i++) {
    box(ship, i % 2 ? '#67616a' : '#2b2933', [0, 2.6 - i * 0.55, -0.48], [0.45 - i * 0.035, 0.055, 0.055]);
  }
  for (const s of [-1, 1]) {
    rod(ship, '#59525a', [s * 0.63, 2.75, -0.45], [s * 0.19, -4.4, -0.12], 0.035);
    panel(ship, '#413d44', [[s * 0.9, -0.1], [s * 3.6, 0.1], [s * 2.5, 0.4], [s * 0.7, 0.5]], 0.1, 3.47);
  }
  glow(ship, '#ff3933', [0, 3.03, -2.23], [0.095, 0.95, 0.055]);
  glow(ship, '#ff7054', [0, 3.05, -2.27], [0.03, 0.58, 0.025]);
  return ship;
}

const arkSections = [
  [-4.7, 2.25, 2.75, 0.1], [-4.35, 2.65, 3.2, 0.1], [-3.4, 2.82, 3.35, 0.1],
  [-1.8, 2.5, 2.9, 0.12], [0, 1.8, 2.04, 0.1], [1.7, 1.38, 1.5, 0.1], [3.25, 1.25, 1.2, 0.12],
];
function hullStrip(parent, color, start, end, twist = 0, scale = 1) {
  const positions = [];
  const triangles = [];
  const segments = Math.ceil((end - start) * 14);
  arkSections.forEach(([z, rx, ry, cy], i) => {
    for (let j = 0; j <= segments; j++) {
      const angle = start + (end - start) * j / segments + twist * i / (arkSections.length - 1);
      positions.push(Math.cos(angle) * rx * scale, cy + Math.sin(angle) * ry * scale, z);
      if (i && j) {
        const b = i * (segments + 1) + j;
        triangles.push(b, b - 1, b - segments - 2, b, b - segments - 2, b - segments - 1);
      }
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material(color));
  parent.add(mesh);
  return mesh;
}

export function buildGoldenArk() {
  const ship = group();
  hullStrip(ship, '#9eaaa8', 0, Math.PI * 2);
  hullStrip(ship, '#354956', Math.PI * 1.03, Math.PI * 1.95, 0, 1.004);
  hullStrip(ship, '#c79c4a', 2.58, 2.82, 0.82, 1.014);
  hullStrip(ship, '#d1aa56', 5.65, 5.88, -0.82, 1.014);
  hullStrip(ship, '#687d86', 0.65, 0.82, 0.35, 1.008);
  const mouth = ring(ship, '#c3c7b9', [0, 0.1, -4.69], 1, 0.075);
  mouth.scale.set(2.25, 2.75, 1);
  const inner = ring(ship, '#474f4c', [0, 0.1, -4.44], 1, 0.11);
  inner.scale.set(2.05, 2.55, 1);
  ellipsoid(ship, '#242f33', [0, 0.1, -3.99], [2.1, 2.55, 0.4]);
  for (let i = 0; i < 14; i++) {
    const a = i * Math.PI / 7;
    const x = Math.cos(a) * 1.85;
    const y = Math.sin(a) * 2.3 + 0.1;
    cylinder(ship, '#707b72', [x, y, -4.5], 0.13, 0.17, 0.24, [Math.PI / 2, 0, 0], 12);
    cylinder(ship, '#172c2c', [x, y, -4.66], 0.09, 0.09, 0.03, [Math.PI / 2, 0, 0], 12);
  }
  box(ship, '#bf9651', [-0.56, 0, -4.46], [0.16, 4.15, 0.1]);
  box(ship, '#a3aa96', [0.72, 0.2, -4.46], [0.13, 3.8, 0.12]);
  for (let i = 0; i < 9; i++) {
    box(ship, '#545e53', [0, -1.9 + i * 0.44, -4.46], [0.91, 0.24, 0.17]);
    glow(ship, i % 3 === 0 ? '#eda956' : '#9eaf9b', [-0.48, -1.9 + i * 0.44, -4.55], [0.03, 0.16, 0.03]);
  }
  for (const side of [-1, 1]) {
    panel(ship, '#96a5a6', [[side * 1.1, -0.1], [side * 2.4, 1.1], [side * 4.1, 3.4], [side * 2.6, 2.75], [side * 1.3, 2.1]], 0.16, 1.25);
    panel(ship, '#344b57', [[side * 1.2, 0.2], [side * 2.1, 1.4], [side * 3.85, 3.24], [side * 2.4, 2.5]], 0.1, 1.34);
    panel(ship, '#b99a58', [[side * 1.28, 0.8], [side * 1.45, 1.02], [side * 2.67, 3.2], [side * 2.4, 3.05]], 0.11, 1.4);
    const pod = ellipsoid(ship, '#677d83', [side * 1.2, -0.8, 2.9], [0.65, 0.85, 1.45]);
    pod.rotation.z = side * 0.25;
    engine(ship, [side * 1.25, -0.8, 3.74], 0.49, '#b8dbd9');
    verticalPanel(ship, '#52646b', [[side * 0.5, -1], [side * 1.2, -1.35], [side * 0.85, -3.3], [side * 0.56, -2.4]], 1.2, 1.5);
  }
  for (let i = 0; i < 6; i++) {
    const [z, rx, ry, cy] = arkSections[i];
    const seam = ring(ship, '#6b7b7d', [0, cy, z], 1, 0.009);
    seam.scale.set(rx * 1.008, ry * 1.008, 1);
  }
  return ship;
}

export function buildRingCruiser() {
  const ship = group();
  // Tall gold gyroscopic hoop around an elongated, forward-projecting sage hull.
  ring(ship, '#bf8e3b', [0, 0, 0.75], 4.25, 0.19);
  ring(ship, '#514b37', [0, 0, 0.76], 4.04, 0.08);
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const x = Math.cos(angle) * 4.25;
    const y = Math.sin(angle) * 4.25;
    box(ship, '#e2bd65', [x, y, 0.74], [0.3, 0.27, 0.56], [0, 0, angle]);
  }
  panel(ship, '#253e3b', [[0, -6], [-1.6, -4.65], [-2.15, -2], [-1.65, 2.7], [-0.5, 3.8], [0.5, 3.8], [1.65, 2.7], [2.15, -2], [1.6, -4.65]], 0.65, 0);
  ellipsoid(ship, '#21352f', [0, -0.65, -1.2], [1.82, 0.95, 4.2]);
  panel(ship, '#a5b5a0', [[0, -6.05], [-1.6, -4.5], [-1.99, -1.9], [-1.25, 2.45], [1.25, 2.45], [1.99, -1.9], [1.6, -4.5]], 0.21, 0.53);
  panel(ship, '#d1d1ad', [[0, -5.74], [-1.31, -4.15], [-1.6, -2.1], [-1.15, 0.2], [-0.3, -1.5], [0.3, -1.5], [1.15, 0.2], [1.6, -2.1], [1.31, -4.15]], 0.11, 0.7);
  ellipsoid(ship, '#566d59', [0, 0.72, 0], [1.12, 0.55, 2.2]);
  panel(ship, '#182923', [[-0.6, -3.95], [-0.6, -1.7], [0.6, -1.7], [0.6, -3.95]], 0.07, 0.79);
  box(ship, '#b2bf9e', [0, 1.15, 0.15], [0.69, 0.25, 1.7]);
  for (const side of [-1, 1]) {
    rod(ship, '#ac7835', [side * 1.55, -0.1, 0.5], [side * 4.16, 0.6, 0.77], 0.16);
    const pod = ellipsoid(ship, '#dbac4c', [side * 4.15, 0.62, 0.75], [0.58, 0.65, 1.75]);
    pod.rotation.y = side * 0.09;
    ellipsoid(ship, '#514328', [side * 4.15, 0.61, -0.66], [0.52, 0.58, 0.28]);
    engine(ship, [side * 4.15, 0.62, 2.12], 0.42, '#5cbab1');
    box(ship, '#202e27', [side * 4.15, 0.62, 0.5], [1.18, 0.07, 2.3]);
    for (let i = 0; i < 5; i++) {
      ring(ship, '#514d32', [side * 4.15, 1.13, 0.15 + i * 0.3], 0.14, 0.033);
      rod(ship, '#4a5c50', [side * (1.55 - i * 0.12), 0.79, -3.8 + i * 0.7], [side * (1.35 - i * 0.12), 0.79, -3.3 + i * 0.7], 0.018);
    }
  }
  ellipsoid(ship, '#915d33', [0, -1.15, 1.7], [1.25, 0.55, 1.6]);
  glow(ship, '#c5fbef', [0, 4.25, 0.75], [0.2, 0.21, 0.22]);
  return ship;
}

export function buildSpireVessel() {
  const ship = group();
  ellipsoid(ship, '#726e8c', [0, 2.7, -0.95], [2.05, 0.56, 3.6]);
  ellipsoid(ship, '#384459', [0, 2.45, -0.74], [1.88, 0.4, 3.4]);
  ellipsoid(ship, '#a9a7b2', [0, 3.02, -1.2], [1.7, 0.23, 3.1]);
  panel(ship, '#514963', [[0, -4.49], [-1.4, -2.2], [-1.45, -0.1], [-0.85, 2.2], [0, 3.15], [0.85, 2.2], [1.45, -0.1], [1.4, -2.2]], 0.14, 2.87);
  panel(ship, '#1c2535', [[0, -4.35], [-0.65, -3.35], [-0.9, -1.5], [0.9, -1.5], [0.65, -3.35]], 0.08, 3.12);
  for (const s of [-1, 1]) {
    rod(ship, '#c0adb1', [s * 0.22, 3.21, -4], [s * 1.66, 3.15, -1.05], 0.035);
    rod(ship, '#9a7b8e', [s * 1.66, 3.15, -1.05], [s * 0.55, 2.91, 2.18], 0.035);
    for (let i = 0; i < 6; i++) {
      glow(ship, '#8ab6d8', [s * (1.55 + Math.sin(i * 0.4) * 0.25), 2.76, -2.3 + i * 0.55], [0.06, 0.045, 0.18]);
    }
    ellipsoid(ship, '#5c5976', [s * 1.97, 2.35, -0.8], [0.56, 0.33, 1.15]);
  }
  // The reference's rear boom and downward sail are its defining profile.
  panel(ship, '#55576f', [[-0.65, 1.1], [-0.48, 5.4], [-0.27, 6.5], [0.27, 6.5], [0.48, 5.4], [0.65, 1.1]], 0.26, 2.58);
  box(ship, '#6b6886', [0, 2.62, 6.45], [1.1, 0.4, 0.74], [0, 0, 0.03]);
  glow(ship, '#83caaa', [0, 2.65, 6.84], [0.7, 0.12, 0.035]);
  verticalPanel(ship, '#686782', [[-0.74, 2.5], [-1.18, 1.1], [-0.63, -0.5], [-0.2, -5.3], [0.1, -5.6], [0.66, -0.3], [0.86, 2.5]], 0.68, -0.22);
  verticalPanel(ship, '#a6a1ad', [[-0.44, 2.2], [-0.47, 0], [-0.06, -5.5], [0.14, -3.3], [0.33, 1.9]], 0.75, -0.35);
  verticalPanel(ship, '#32384c', [[-0.13, 2.3], [-0.14, -4.6], [0.06, -5.2], [0.23, 1.8]], 0.77, -0.38);
  for (let i = 0; i < 4; i++) {
    box(ship, '#898294', [0, 0.6 - i * 0.85, -0.35], [1.5 - i * 0.21, 0.14, 1.2 - i * 0.15], [0, 0, 0.09]);
  }
  rod(ship, '#55526e', [0, 2.3, 1.65], [0, -0.9, 0.13], 0.14);
  rod(ship, '#72748e', [0, 2.3, 2.35], [0, 0.2, 0.13], 0.1);
  ellipsoid(ship, '#7a709a', [0, 3.64, 0.2], [0.43, 0.43, 0.43]);
  rod(ship, '#9995b1', [0, 3.7, 0.2], [0, 5.45, 0.2], 0.032);
  rod(ship, '#80758f', [0.68, 3.1, 0.55], [0.68, 4.55, 0.55], 0.027);
  glow(ship, '#d685a1', [0, 5.47, 0.2], [0.055, 0.08, 0.055]);
  glow(ship, '#d685a1', [0.68, 4.57, 0.55], [0.05, 0.06, 0.05]);
  rod(ship, '#a49bad', [0, 2.6, -4.0], [0, 2.6, -5.15], 0.032);
  return ship;
}
