import { THREE, material, group, box, panel, rod, cylinder, ellipsoid, ring, glow, engine } from './modelKit.js';

// The original fleet keeps its own silhouettes, colors and roles. Every detail
// is modeled once here, then batched by the shared model pipeline.
function loft(parent, color, sections) {
  const vertices = [], indices = [];
  for (const [z, width, height, centerY = 0] of sections) {
    for (const [x, y] of [[-0.68, 1], [0.68, 1], [1, 0.38], [1, -0.4], [0.65, -1], [-0.65, -1], [-1, -0.4], [-1, 0.38]]) {
      vertices.push(x * width, centerY + y * height, z);
    }
  }
  for (let i = 0; i < sections.length - 1; i++) for (let j = 0; j < 8; j++) {
    const a = i * 8 + j, b = i * 8 + (j + 1) % 8;
    indices.push(a, a + 8, b, b, a + 8, b + 8);
  }
  for (let j = 1; j < 7; j++) {
    indices.push(0, j, j + 1);
    const last = (sections.length - 1) * 8;
    indices.push(last, last + j + 1, last + j);
  }
  const indexed = new THREE.BufferGeometry();
  indexed.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  indexed.setIndex(indices);
  const geometry = indexed.toNonIndexed();
  indexed.dispose();
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material(color));
  parent.add(mesh);
  return mesh;
}

function fin(parent, color, pointsYZ, thickness, x) {
  const shape = new THREE.Shape(pointsYZ.map(([y, z]) => new THREE.Vector2(z, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geometry.rotateY(Math.PI / 2);
  geometry.translate(x - thickness / 2, 0, 0);
  const mesh = new THREE.Mesh(geometry, material(color));
  parent.add(mesh);
  return mesh;
}

function intake(parent, x, y, z, radius) {
  cylinder(parent, '#171e25', [x, y, z], radius * 0.86, radius * 0.86, 0.08, [Math.PI / 2, 0, 0]);
  ring(parent, '#b3b8b6', [x, y, z - 0.065], radius * 0.91, radius * 0.085);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    rod(parent, '#52616a', [x + Math.cos(a) * radius * 0.22, y + Math.sin(a) * radius * 0.22, z - 0.055],
      [x + Math.cos(a + 0.24) * radius * 0.78, y + Math.sin(a + 0.24) * radius * 0.78, z - 0.055], radius * 0.036);
  }
  cylinder(parent, '#a6adb0', [x, y, z - 0.09], radius * 0.16, radius * 0.2, 0.15, [Math.PI / 2, 0, 0], 12);
}

export function buildStarcruiser() {
  const ship = group();
  const hull = '#344252', armor = '#536475', light = '#8e9aa4', recess = '#172432', blue = '#75baf2';
  loft(ship, hull, [[-5.6, 0.18, 0.26, -0.2], [-4.65, 0.9, 0.56, -0.1], [-2.5, 1.15, 0.75], [2.65, 1.15, 0.75], [4.1, 0.8, 0.58]]);
  loft(ship, recess, [[-4.8, 0.19, 0.22, -0.64], [-3.3, 0.68, 0.35, -0.67], [3.4, 0.63, 0.36, -0.62]]);
  panel(ship, armor, [[-0.15, -5.45], [-0.62, -4.25], [-0.77, -2.2], [0.77, -2.2], [0.62, -4.25], [0.15, -5.45]], 0.1, 0.4);
  for (const side of [-1, 1]) {
    panel(ship, hull, [[side * 0.7, -3.9], [side * 2, -2.5], [side * 4.5, 1.9], [side * 3.85, 3.7], [side * 2.28, 2.62], [side * 0.7, 2]], 0.22, -0.15);
    panel(ship, armor, [[side * 1.1, -2.2], [side * 2.35, -1.2], [side * 4.1, 2.15], [side * 3.7, 2.75], [side * 1.3, 1.7]], 0.11, 0.04);
    panel(ship, '#263748', [[side * 2.8, 0.9], [side * 3.75, 1.83], [side * 3.28, 2.44], [side * 2.2, 1.8]], 0.07, 0.12);
    rod(ship, light, [side * 1.28, 0.14, -1.9], [side * 4.1, 0.14, 2.14], 0.038);
    const pod = group();
    pod.position.set(side * 2.08, 0.05, 0.7);
    ship.add(pod);
    loft(pod, armor, [[-3.2, 0.25, 0.32], [-2.5, 0.66, 0.72], [2.15, 0.66, 0.72], [2.85, 0.47, 0.55]]);
    for (let section = 0; section < 4; section++) {
      const z = -1.95 + section * 1.05;
      box(pod, light, [0, 0.76, z], [0.92, 0.12, 0.76]);
      box(pod, '#273745', [side * 0.67, 0, z], [0.055, 0.66, 0.73]);
      box(pod, light, [side * 0.71, 0.05, z - 0.35], [0.11, 0.74, 0.11]);
      box(pod, '#465664', [side * 0.72, 0.05, z + 0.35], [0.1, 0.74, 0.11]);
      glow(pod, blue, [side * 0.73, 0.19, z], [0.025, 0.055, 0.35]);
      box(pod, recess, [0, 0.84, z], [0.6, 0.04, 0.4]);
      for (let slat = 0; slat < 4; slat++) box(pod, '#a2a9a8', [-0.21 + slat * 0.14, 0.87, z], [0.045, 0.045, 0.34]);
    }
    engine(pod, [0, 0, 2.8], 0.56, '#85caff');
    for (const y of [-0.48, 0.48]) rod(pod, '#a1a9ab', [side * 0.6, y, -2.4], [side * 0.6, y, 2.4], 0.038);
    glow(ship, '#79c6ef', [side * 4.1, 0.03, 2.7], [0.14, 0.06, 0.25]);
    box(ship, light, [side * 1.02, 0.37, -2.3], [0.14, 0.3, 0.78]);
  }
  // Stepped command island, protected bridge windows, and communications array.
  loft(ship, armor, [[-1.95, 0.74, 0.36, 1], [0.6, 0.87, 0.36, 1], [1.3, 0.65, 0.29, 0.93]]);
  loft(ship, light, [[-1.4, 0.61, 0.23, 1.52], [0.45, 0.67, 0.23, 1.52], [0.8, 0.51, 0.18, 1.46]]);
  box(ship, '#0a1f2e', [0, 1.59, -1.44], [0.94, 0.18, 0.06]);
  for (let i = 0; i < 6; i++) glow(ship, '#8bb5c4', [-0.4 + i * 0.16, 1.59, -1.48], [0.11, 0.075, 0.018]);
  for (const side of [-1, 1]) {
    box(ship, recess, [side * 0.63, 1.56, -0.6], [0.045, 0.14, 1.4]);
    for (let i = 0; i < 5; i++) glow(ship, '#789da8', [side * 0.66, 1.56, -1.12 + i * 0.25], [0.025, 0.06, 0.12]);
    rod(ship, light, [side * 0.42, 1.73, 0], [side * 0.42, 2.46, 0.18], 0.035);
  }
  box(ship, hull, [0, 1.81, 0.2], [0.45, 0.15, 0.5]);
  cylinder(ship, light, [0, 2.14, 0.2], 0.2, 0.28, 0.14, [0, 0, 0], 12);
  rod(ship, light, [0, 2.2, 0.2], [0, 2.65, 0.2], 0.022);
  glow(ship, '#e79369', [0, 2.67, 0.2], [0.055, 0.055, 0.055]);
  for (let i = 0; i < 5; i++) {
    const z = 1.45 + i * 0.45;
    box(ship, recess, [0, 0.79, z], [1.25, 0.05, 0.26]);
    for (const s of [-1, 1]) box(ship, light, [s * 0.4, 0.84, z], [0.5, 0.075, 0.1]);
  }
  engine(ship, [0, -0.14, 4.2], 0.71, '#8fccff');
  return ship;
}

export function buildSentinel() {
  const ship = group();
  const silver = '#9da7ac', armor = '#687982', dark = '#293a45', amber = '#e9ae51';
  loft(ship, armor, [[-4.8, 0.28, 0.28, -0.23], [-3.95, 0.77, 0.5, -0.11], [-2.15, 1.15, 0.72], [1.8, 1.18, 0.71], [3.2, 0.78, 0.45]]);
  loft(ship, silver, [[-3.8, 0.6, 0.21, 0.37], [-2.15, 0.84, 0.32, 0.64], [1.65, 0.8, 0.2, 0.68]]);
  const cockpit = loft(ship, '#112936', [[-4.14, 0.35, 0.07, 0.23], [-3.25, 0.61, 0.31, 0.66], [-2.05, 0.61, 0.24, 0.78], [-1.65, 0.45, 0.07, 0.83]]);
  cockpit.material = new THREE.MeshPhysicalMaterial({ color: '#143444', metalness: 0.4, roughness: 0.16, clearcoat: 1 });
  for (const s of [-1, 1]) {
    rod(ship, '#bac1bf', [s * 0.24, 0.33, -4.08], [s * 0.44, 0.99, -3.25], 0.035);
    rod(ship, '#bac1bf', [s * 0.44, 0.99, -3.25], [s * 0.43, 1.02, -2.05], 0.035);
    rod(ship, '#bac1bf', [s * 0.43, 1.02, -2.05], [s * 0.31, 0.9, -1.7], 0.035);
  }
  rod(ship, '#bac1bf', [-0.44, 0.99, -3.25], [0.44, 0.99, -3.25], 0.033);
  rod(ship, '#bac1bf', [-0.43, 1.02, -2.05], [0.43, 1.02, -2.05], 0.033);
  panel(ship, '#d4a258', [[-0.12, -4.65], [0.12, -4.65], [0.19, -3.9], [-0.19, -3.9]], 0.04, 0.16);
  // Broad, angular anhedral wings with plated leading edges and exposed flaps.
  for (const side of [-1, 1]) {
    const wing = group();
    wing.rotation.z = -side * 0.045;
    ship.add(wing);
    panel(wing, silver, [[side * 0.8, -1.95], [side * 3, -1.5], [side * 5.9, 0.45], [side * 5.15, 1.32], [side * 2.85, 1.72], [side * 1, 1.26]], 0.23, 0.1);
    panel(wing, armor, [[side * 1.3, -1.46], [side * 2.85, -1.03], [side * 5.1, 0.53], [side * 4.83, 0.83], [side * 2.7, 1.05]], 0.075, 0.26);
    panel(wing, amber, [[side * 2.9, -1.46], [side * 3.22, -1.23], [side * 5.5, 0.43], [side * 5.23, 0.66]], 0.035, 0.25);
    for (let i = 0; i < 3; i++) {
      const x = 2.4 + i * 0.86;
      panel(wing, i % 2 ? '#aeb5b7' : '#7c8c91', [[side * x, 0.84], [side * (x + 0.69), 0.75], [side * (x + 0.68), 1.37], [side * x, 1.5]], 0.065, 0.25);
      rod(wing, dark, [side * x, 0.3, 0.85], [side * x, 0.3, 1.47], 0.025);
    }
    glow(wing, side < 0 ? '#de7162' : '#95cfbc', [side * 5.62, 0.15, 0.64], [0.15, 0.085, 0.18]);
    box(ship, dark, [side * 2.0, 0.05, 1.1], [0.9, 0.25, 3.8]);
    cylinder(ship, armor, [side * 1.82, 0.25, 1.0], 0.74, 0.81, 3.55, [Math.PI / 2, 0, 0], 24);
    intake(ship, side * 1.82, 0.25, -0.83, 0.74);
    engine(ship, [side * 1.82, 0.25, 3.03], 0.63, '#ffe3a0');
    for (let i = 0; i < 5; i++) {
      const z = -0.23 + i * 0.53;
      ring(ship, i % 2 ? '#9ba7aa' : dark, [side * 1.82, 0.25, z], 0.77, 0.035);
      box(ship, silver, [side * 1.82, 1.02, z], [0.57, 0.11, 0.32]);
    }
    const tail = group();
    tail.position.set(side * 1.82, 0.75, 0);
    tail.rotation.z = -side * 0.34;
    ship.add(tail);
    fin(tail, silver, [[0, -3.3], [1.8, -3.15], [2.3, -1.9], [0.4, -1.6]], 0.17, 0);
    fin(tail, amber, [[0.65, -3.13], [1.72, -2.98], [2.04, -2.21], [1.55, -2.17]], 0.185, 0);
    for (let i = 0; i < 4; i++) box(ship, dark, [side * 0.86, 0.88, -0.8 + i * 0.47], [0.26, 0.055, 0.24]);
    box(ship, dark, [side * 3.55, -0.17, 0.25], [0.45, 0.45, 1.6]);
    rod(ship, '#a8b0b0', [side * 3.55, -0.2, -0.5], [side * 3.55, -0.2, -1.3], 0.075);
  }
  box(ship, dark, [0, -0.76, 0.35], [1.3, 0.3, 2.85]);
  for (let i = 0; i < 5; i++) box(ship, '#9aa8a8', [0, -0.94, -0.67 + i * 0.52], [1.05, 0.07, 0.19]);
  glow(ship, '#eecb83', [0, -0.13, -4.85], [0.23, 0.08, 0.04]);
  return ship;
}

function saucerSurface(parent, color, innerRadius, outerRadius, innerY, outerY, start, end) {
  const points = [], faces = [];
  const segments = 4;
  for (let i = 0; i <= segments; i++) {
    const angle = start + (end - start) * i / segments;
    points.push(Math.cos(angle) * innerRadius, innerY, Math.sin(angle) * innerRadius,
      Math.cos(angle) * outerRadius, outerY, Math.sin(angle) * outerRadius);
    if (i) { const a = i * 2; faces.push(a - 2, a, a - 1, a - 1, a, a + 1); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material(color));
  parent.add(mesh);
  return mesh;
}

export function buildUfo() {
  const ship = group();
  const slate = '#405361', silver = '#8b9b9f', dark = '#1b2b37', cyan = '#6cddd3';
  const profile = [[0.1, -0.95], [1.2, -0.95], [2.4, -0.71], [4.3, -0.31], [5.1, -0.06], [5.25, 0.05], [5.02, 0.24], [4.4, 0.48], [3, 0.92], [1.9, 1.19], [0.1, 1.19]];
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 72), material(slate));
  ship.add(body);
  cylinder(ship, dark, [0, 0.08, 0], 5.25, 5.25, 0.14, [0, 0, 0], 72);
  ring(ship, silver, [0, 0.21, 0], 5.07, 0.075, [Math.PI / 2, 0, 0]);
  ring(ship, '#6c7c83', [0, -0.14, 0], 4.83, 0.07, [Math.PI / 2, 0, 0]);
  ring(ship, dark, [0, 0.9, 0], 3.03, 0.055, [Math.PI / 2, 0, 0]);
  // Contrasting petal plates follow the saucer skin instead of floating above it.
  for (let i = 0; i < 24; i++) {
    const angle = i * Math.PI / 12;
    saucerSurface(ship, i % 3 === 0 ? '#657a83' : '#4b626d', 3.05, 4.4, 0.92, 0.5, angle + 0.018, angle + Math.PI / 12 - 0.018);
    saucerSurface(ship, i % 2 ? '#71868d' : '#8b9b9f', 4.43, 4.93, 0.49, 0.28, angle + 0.018, angle + Math.PI / 12 - 0.018);
    const lamp = glow(ship, i % 6 === 0 ? '#e88da6' : cyan, [Math.cos(angle) * 5.24, 0.07, Math.sin(angle) * 5.24], [0.055, 0.08, i % 3 === 0 ? 0.44 : 0.24]);
    lamp.rotation.y = -angle;
    if (i % 2 === 0) {
      const x = Math.cos(angle), z = Math.sin(angle);
      const vent = box(ship, dark, [x * 3.65, 0.75, z * 3.65], [0.39, 0.045, 0.66], [0, -angle, 0]);
      vent.rotation.x = 0;
      rod(ship, silver, [x * 3.08, 0.96, z * 3.08], [x * 4.35, 0.52, z * 4.35], 0.023);
    }
  }
  cylinder(ship, dark, [0, 1.19, -0.18], 2.15, 2.3, 0.2, [0, 0, 0], 48);
  ring(ship, silver, [0, 1.31, -0.18], 2.16, 0.065, [Math.PI / 2, 0, 0]);
  const domeGeometry = new THREE.SphereGeometry(2.13, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshPhysicalMaterial({ color: '#16394a', metalness: 0.48, roughness: 0.13, clearcoat: 1 }));
  dome.position.set(0, 1.29, -0.18);
  dome.scale.y = 0.65;
  ship.add(dome);
  // Four curved armor ribs reinforce the dome without turning it into a sphere.
  for (let i = 0; i < 4; i++) {
    const direction = i * Math.PI / 2;
    for (let step = 0; step < 8; step++) {
      const a = step * Math.PI / 16, b = (step + 1) * Math.PI / 16;
      const point = (t) => [Math.sin(t) * Math.cos(direction) * 2.15, 1.3 + Math.cos(t) * 1.4, -0.18 + Math.sin(t) * Math.sin(direction) * 2.15];
      rod(ship, '#758a92', point(a), point(b), 0.032);
    }
  }
  cylinder(ship, silver, [0, 2.73, -0.18], 0.15, 0.22, 0.08, [0, 0, 0], 16);
  cylinder(ship, dark, [0, -0.91, 0], 1.6, 1.12, 0.38, [0, 0, 0], 32);
  ring(ship, '#5c7b87', [0, -1.13, 0], 1.1, 0.12, [Math.PI / 2, 0, 0]);
  const core = cylinder(ship, cyan, [0, -1.19, 0], 0.84, 0.84, 0.09, [0, 0, 0], 32);
  core.material = material(cyan, true);
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    const field = glow(ship, i % 3 === 0 ? '#ca84b4' : cyan, [Math.cos(angle) * 2.45, -0.69, Math.sin(angle) * 2.45], [0.12, 0.055, 0.55]);
    field.rotation.y = -angle;
    rod(ship, '#657d87', [Math.cos(angle) * 1.13, -1.04, Math.sin(angle) * 1.13], [Math.cos(angle) * 3.2, -0.56, Math.sin(angle) * 3.2], 0.025);
  }
  // Small inset forward sensor gives the disc an unambiguous flight direction.
  ellipsoid(ship, dark, [0, 0.31, -4.82], [0.59, 0.16, 0.22]);
  glow(ship, '#9be6e5', [0, 0.35, -5.03], [0.5, 0.06, 0.035]);
  return ship;
}
