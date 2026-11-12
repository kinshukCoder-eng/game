import { THREE, material, group, box, panel, rod, cylinder, ring, engine, glow } from './modelKit.js';

// The original fighter identities retain their palettes and roles, but now use
// continuous faceted hulls, framed glazing and purpose-built wing geometry.
function hull(parent, color, sections) {
  const positions = [];
  const indices = [];
  const cross = [[-0.68, 1], [0.68, 1], [1, 0.24], [0.93, -0.52], [0.5, -1], [-0.5, -1], [-0.93, -0.52], [-1, 0.24]];
  for (const [z, width, height, y = 0] of sections) {
    for (const [x, v] of cross) positions.push(x * width, y + v * height, z);
  }
  for (let row = 0; row < sections.length - 1; row++) for (let vertex = 0; vertex < 8; vertex++) {
    const a = row * 8 + vertex;
    const b = row * 8 + (vertex + 1) % 8;
    indices.push(a, a + 8, b, b, a + 8, b + 8);
  }
  for (let i = 1; i < 7; i++) {
    indices.push(0, i, i + 1);
    const end = (sections.length - 1) * 8;
    indices.push(end, end + i + 1, end + i);
  }
  const indexed = new THREE.BufferGeometry();
  indexed.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  indexed.setIndex(indices);
  const geometry = indexed.toNonIndexed();
  indexed.dispose();
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material(color));
  parent.add(mesh);
  return mesh;
}

const glazing = new THREE.MeshPhysicalMaterial({ color: '#153946', metalness: 0.46, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 });
function cockpit(parent, sections, frame = '#748992') {
  const glass = hull(parent, '#153946', sections);
  glass.material = glazing;
  for (let i = 0; i < sections.length; i++) {
    const [z, w, h, y = 0] = sections[i];
    if (i > 0 && i < sections.length - 1) {
      rod(parent, frame, [-w * 0.68, y + h, z], [w * 0.68, y + h, z], 0.026);
      for (const s of [-1, 1]) rod(parent, frame, [s * w * 0.68, y + h, z], [s * w, y + h * 0.24, z], 0.022);
    }
    if (i < sections.length - 1) {
      const [nz, nw, nh, ny = 0] = sections[i + 1];
      for (const s of [-1, 1]) rod(parent, frame, [s * w * 0.68, y + h, z], [s * nw * 0.68, ny + nh, nz], 0.023);
    }
  }
}

function fin(parent, color, x, pointsYZ, thickness = 0.1, cant = 0) {
  const shape = new THREE.Shape(pointsYZ.map(([y, z]) => new THREE.Vector2(-z, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geometry.rotateY(Math.PI / 2);
  geometry.translate(-thickness / 2, 0, 0);
  const mesh = new THREE.Mesh(geometry, material(color));
  mesh.position.x = x;
  mesh.rotation.z = cant;
  parent.add(mesh);
  return mesh;
}

function wing(parent, color, side, points, y, thickness = 0.14) {
  return panel(parent, color, points.map(([x, z]) => [side * x, z]), thickness, y);
}

function louvres(parent, color, x, y, z, width = 0.55, count = 6) {
  box(parent, '#111b23', [x, y, z], [width + 0.12, 0.035, count * 0.16 + 0.14]);
  for (let i = 0; i < count; i++) box(parent, color, [x, y + 0.045, z + (i - (count - 1) / 2) * 0.16], [width, 0.045, 0.06], [-0.18, 0, 0]);
}

function intake(parent, x, y, z, radius, accent) {
  cylinder(parent, '#131e26', [x, y, z], radius, radius, 0.045, [Math.PI / 2, 0, 0], 24);
  ring(parent, '#61717b', [x, y, z - 0.025], radius, radius * 0.12);
  cylinder(parent, '#50626e', [x, y, z - 0.045], radius * 0.22, radius * 0.22, 0.09, [Math.PI / 2, 0, 0], 12);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    rod(parent, '#6a7c84', [x + Math.cos(a) * radius * 0.26, y + Math.sin(a) * radius * 0.26, z - 0.07],
      [x + Math.cos(a + 0.24) * radius * 0.87, y + Math.sin(a + 0.24) * radius * 0.87, z - 0.055], radius * 0.035);
  }
  glow(parent, accent, [x, y - radius * 0.55, z - 0.09], [radius * 0.48, 0.035, 0.035]);
}

function liftFan(parent, x, y, z, radius) {
  cylinder(parent, '#0f1920', [x, y, z], radius, radius, 0.12, [0, 0, 0], 32);
  ring(parent, '#88969b', [x, y + 0.08, z], radius, 0.06, [Math.PI / 2, 0, 0]);
  ring(parent, '#303f47', [x, y + 0.085, z], radius * 0.76, 0.018, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const blade = panel(parent, i % 2 ? '#56666f' : '#73838b', [[0.1, -0.04], [radius * 0.83, -0.14], [radius * 0.9, 0.02], [0.16, 0.065]], 0.025, 0);
    blade.position.set(x, y + 0.1, z);
    blade.rotation.y = a;
  }
  cylinder(parent, '#a9b6b9', [x, y + 0.11, z], radius * 0.18, radius * 0.24, 0.17, [0, 0, 0], 16);
}

export function buildStealth() {
  const ship = group();
  const hullColor = '#23313f', armor = '#354b5e', edge = '#667b88', cyan = '#58e4e8';
  hull(ship, hullColor, [[-5.8, 0.035, 0.06, -0.08], [-4.15, 0.45, 0.2, 0], [-2.4, 0.72, 0.35, 0],
    [-0.45, 1.05, 0.36, 0], [1.8, 1.25, 0.34, 0], [3.35, 0.73, 0.25, 0]]);
  cockpit(ship, [[-3.9, 0.18, 0.05, 0.2], [-2.9, 0.43, 0.26, 0.31], [-1.8, 0.48, 0.25, 0.37], [-1, 0.34, 0.04, 0.35]], '#6f8a95');
  panel(ship, armor, [[-0.12, -5.36], [0.12, -5.36], [0.3, -4.05], [-0.3, -4.05]], 0.04, 0.18);
  for (const s of [-1, 1]) {
    wing(ship, hullColor, s, [[0.6, -2.9], [2.4, -0.9], [5.65, 3.8], [4.65, 3.95], [2.17, 1.6], [1.2, 2.65]], 0, 0.19);
    wing(ship, armor, s, [[1, -1.6], [2.4, -0.57], [5.32, 3.55], [4.6, 3.51], [2.25, 1.1], [1.2, 1.6]], 0.12, 0.035);
    wing(ship, '#485e6e', s, [[2.68, 0.3], [2.83, 0.44], [4.82, 3.2], [4.6, 3.18]], 0.15, 0.025);
    wing(ship, '#1b2936', s, [[1.4, -1], [2.02, -0.5], [3.77, 2.03], [3.3, 1.88], [1.6, 0.3]], 0.16, 0.035);
    rod(ship, '#16232b', [s * 2.25, 0.19, 0.15], [s * 4.15, 0.19, 2.9], 0.019);
    rod(ship, '#648492', [s * 0.65, 0.3, -2.55], [s * 1.33, 0.3, 1.48], 0.025);
    glow(ship, cyan, [s * 4.7, 0.18, 3.2], [0.25, 0.035, 0.12]);
    const nacelle = group();
    nacelle.position.x = s * 1.27;
    ship.add(nacelle);
    hull(nacelle, armor, [[-0.42, 0.27, 0.27, 0.07], [0.35, 0.52, 0.42, 0.05], [2.65, 0.5, 0.39, 0.02], [3.56, 0.34, 0.26, 0.02]]);
    intake(ship, s * 1.27, 0.08, -0.45, 0.26, cyan);
    louvres(ship, '#637582', s * 1.27, 0.48, 1.4, 0.5, 6);
    engine(ship, [s * 1.27, 0.02, 3.12], 0.32, cyan);
    fin(ship, hullColor, s * 1.18, [[0.36, 1.3], [1.38, 2.44], [1.42, 3.25], [0.35, 2.95]], 0.1, -s * 0.25);
    fin(ship, edge, s * 1.18, [[0.65, 1.83], [1.22, 2.48], [1.24, 2.8], [0.71, 2.3]], 0.11, -s * 0.25);
    glow(ship, cyan, [s * 0.48, 0.25, -3.2], [0.06, 0.035, 0.64]);
    wing(ship, '#111d27', s, [[0.62, -0.4], [1.23, 0.3], [1.1, 1.65], [0.67, 1.5]], -0.3, 0.12);
  }
  louvres(ship, '#5a6f80', 0, 0.4, 0.9, 0.52, 8);
  glow(ship, cyan, [0, 0.39, -0.55], [0.075, 0.03, 0.62]);
  box(ship, edge, [0, -0.33, 2.1], [0.44, 0.15, 0.6]);
  return ship;
}

export function buildVanguard() {
  const ship = group();
  const graphite = '#3b424c', armor = '#64727d', red = '#a33c42', light = '#d3d9da';
  hull(ship, graphite, [[-5.25, 0.12, 0.13, -0.05], [-4.3, 0.58, 0.3, 0], [-2.5, 1.07, 0.5, 0],
    [-0.5, 1.28, 0.53, 0], [2.45, 1.16, 0.48, 0], [3.6, 0.87, 0.35, 0]]);
  cockpit(ship, [[-3.75, 0.35, 0.06, 0.38], [-2.63, 0.7, 0.36, 0.5], [-1.42, 0.7, 0.32, 0.54], [-0.96, 0.56, 0.04, 0.53]], '#a4afb6');
  panel(ship, red, [[-0.16, -4.8], [0.16, -4.8], [0.37, -3.66], [-0.37, -3.66]], 0.04, 0.32);
  panel(ship, armor, [[-0.75, -0.5], [0.75, -0.5], [0.7, 1.8], [-0.7, 1.8]], 0.13, 0.58);
  louvres(ship, '#91a0a8', 0, 0.67, 0.67, 0.8, 7);
  for (const s of [-1, 1]) {
    wing(ship, graphite, s, [[0.95, -1.85], [3.35, -1.17], [5.25, 0.75], [5.1, 1.38], [2.65, 1.73], [1.04, 2.6]], 0.02, 0.28);
    wing(ship, armor, s, [[1.4, -1.48], [3.24, -0.92], [4.85, 0.72], [3.86, 1.22], [1.5, 1.68]], 0.19, 0.045);
    wing(ship, red, s, [[1.48, -1.62], [3.3, -1.05], [5.05, 0.76], [4.63, 0.68], [3.14, -0.63], [1.45, -1.14]], 0.23, 0.03);
    wing(ship, '#8a343c', s, [[4.02, 0.97], [4.97, 0.91], [4.93, 1.2], [3.97, 1.34]], 0.235, 0.04);
    liftFan(ship, s * 2.86, 0.255, 0.17, 0.7);
    wing(ship, graphite, s, [[1.45, 1.65], [3.55, 2.2], [4.25, 3.75], [2.7, 3.0], [1.15, 2.75]], -0.16, 0.18);
    wing(ship, red, s, [[1.75, 1.96], [3.37, 2.4], [3.8, 3.24], [2.65, 2.75]], -0.045, 0.03);
    const boom = group();
    boom.position.x = s * 1.26;
    ship.add(boom);
    hull(boom, armor, [[-1.5, 0.29, 0.28, -0.05], [-0.75, 0.5, 0.43, -0.08], [2.5, 0.52, 0.44, -0.08], [3.38, 0.36, 0.34, -0.08]]);
    intake(ship, s * 1.26, -0.04, -1.53, 0.29, '#ff705c');
    louvres(ship, graphite, s * 1.26, 0.42, 1.2, 0.48, 5);
    engine(ship, [s * 1.26, -0.08, 3.42], 0.42, '#ffb274');
    fin(ship, graphite, s * 1.12, [[0.34, 1.1], [1.85, 2.35], [1.85, 3.05], [0.31, 2.8]], 0.13, -s * 0.24);
    fin(ship, red, s * 1.12, [[0.74, 1.7], [1.62, 2.4], [1.62, 2.82], [0.71, 2.25]], 0.15, -s * 0.24);
    rod(ship, '#54636d', [s * 0.84, -0.2, -2.5], [s * 0.84, -0.2, -4.9], 0.08);
    cylinder(ship, '#a6afb0', [s * 0.84, -0.2, -4.66], 0.13, 0.13, 0.45, [Math.PI / 2, 0, 0], 12);
    glow(ship, '#ff6870', [s * 5, 0.25, 0.82], [0.16, 0.06, 0.15]);
    for (let i = 0; i < 4; i++) box(ship, light, [s * (3.7 + i * 0.2), 0.245, 0.12 + i * 0.13], [0.06, 0.025, 0.21], [0, -s * 0.7, 0]);
    rod(ship, '#25323d', [s * 1.72, 0.25, -0.9], [s * 2.05, 0.25, 1.15], 0.02);
  }
  return ship;
}

export function buildPhoenix() {
  const ship = group();
  const orange = '#cf672d', pale = '#c8d4d7', blue = '#315874', dark = '#293c4b';
  hull(ship, blue, [[-5.45, 0.12, 0.13, -0.2], [-4.4, 0.48, 0.31, -0.08], [-2.45, 0.9, 0.46, 0],
    [-0.1, 1.18, 0.48, 0], [2.2, 1.04, 0.43, 0], [3.4, 0.63, 0.32, 0]]);
  hull(ship, orange, [[-5.35, 0.1, 0.11, -0.16], [-4.35, 0.5, 0.22, 0.05], [-2.58, 0.76, 0.24, 0.3]]);
  cockpit(ship, [[-3.9, 0.26, 0.04, 0.3], [-2.8, 0.54, 0.31, 0.43], [-1.4, 0.59, 0.28, 0.5], [-0.72, 0.4, 0.05, 0.46]], '#a4b7bd');
  for (const s of [-1, 1]) {
    // Broad leading feathers sweep forward, with a separate blue trailing tier.
    wing(ship, orange, s, [[0.65, -1.6], [2.65, -2.4], [5.7, -0.98], [5.28, 0.07], [3.25, 0.34], [1.02, 1.66]], 0.03, 0.22);
    wing(ship, pale, s, [[1.0, -1.54], [2.67, -2.14], [5.46, -0.92], [5.08, -0.47], [2.65, -1.5], [1.2, -0.8]], 0.18, 0.04);
    wing(ship, '#e58949', s, [[1.6, -0.73], [3.45, -1.1], [4.99, -0.41], [3.3, -0.04], [1.5, 1.05]], 0.18, 0.035);
    wing(ship, blue, s, [[1.1, 0.7], [3.1, 0.05], [5.1, 1.25], [4.65, 1.69], [2.45, 1.7], [1.08, 2.45]], -0.1, 0.18);
    wing(ship, pale, s, [[2.6, 0.5], [3.17, 0.36], [4.73, 1.28], [4.48, 1.42]], 0.01, 0.03);
    wing(ship, orange, s, [[1.35, 1.75], [2.6, 1.54], [3.8, 3.61], [2.67, 3.09], [1.01, 2.7]], -0.18, 0.16);
    wing(ship, pale, s, [[2.13, 1.8], [2.47, 1.76], [3.37, 3.04], [2.95, 2.86]], -0.08, 0.025);
    rod(ship, '#744b37', [s * 2.5, 0.225, -1.29], [s * 3.9, 0.225, -0.35], 0.019);
    rod(ship, dark, [s * 1.7, 0.225, -0.84], [s * 2.11, 0.225, 0.43], 0.019);
    for (let i = 0; i < 4; i++) box(ship, '#6b7880', [s * (3.67 + i * 0.24), 0.235, -0.46 + i * 0.085], [0.08, 0.025, 0.23], [0, s * 0.4, 0]);
    const pod = group();
    pod.position.x = s * 1.17;
    ship.add(pod);
    hull(pod, pale, [[-0.3, 0.27, 0.24, -0.06], [0.4, 0.45, 0.4, -0.06], [2.57, 0.4, 0.36, -0.04], [3.05, 0.29, 0.27, -0.04]]);
    intake(ship, s * 1.17, -0.04, -0.33, 0.27, '#ffd16b');
    louvres(ship, blue, s * 1.17, 0.38, 1.2, 0.44, 5);
    engine(ship, [s * 1.17, -0.04, 3.03], 0.36, '#ffae58');
    glow(ship, '#ffb478', [s * 5.28, 0.185, -0.83], [0.16, 0.04, 0.13]);
  }
  engine(ship, [0, 0.04, 3.53], 0.52, '#ffb957');
  fin(ship, pale, 0, [[0.42, 1.25], [1.72, 2.45], [1.62, 3.42], [0.3, 2.95]], 0.12);
  fin(ship, orange, 0, [[0.77, 1.93], [1.44, 2.54], [1.4, 3.04], [0.68, 2.58]], 0.14);
  panel(ship, pale, [[-0.47, -0.48], [0.47, -0.48], [0.54, 1.3], [-0.54, 1.3]], 0.06, 0.51);
  louvres(ship, dark, 0, 0.55, 0.35, 0.66, 6);
  return ship;
}

export function buildGalaxy() {
  const ship = group();
  const blue = '#2f6993', silver = '#becbd2', gold = '#c99142', dark = '#2c4153';
  hull(ship, silver, [[-5.8, 0.12, 0.12, -0.12], [-4.45, 0.51, 0.29, 0], [-2.4, 0.98, 0.47, 0],
    [-0.4, 1.04, 0.49, 0], [1.9, 0.77, 0.36, 0], [3.05, 0.45, 0.25, 0]]);
  cockpit(ship, [[-4.2, 0.27, 0.04, 0.28], [-3.13, 0.57, 0.31, 0.45], [-1.45, 0.66, 0.28, 0.5], [-0.84, 0.48, 0.04, 0.5]], '#9bb7c9');
  panel(ship, gold, [[-0.15, -5.5], [0.15, -5.5], [0.41, -4.35], [0.25, -4.14], [-0.25, -4.14], [-0.41, -4.35]], 0.035, 0.25);
  for (const s of [-1, 1]) {
    wing(ship, blue, s, [[0.68, -1.72], [2.05, -2.8], [3.21, -1.1], [4.9, 2.43], [4.26, 3.3], [1.12, 1.37]], 0.02, 0.22);
    wing(ship, silver, s, [[1.02, -1.6], [1.99, -2.38], [2.75, -0.95], [4.53, 2.39], [3.92, 2.09], [2.34, -0.51]], 0.17, 0.035);
    wing(ship, gold, s, [[1.3, -1.08], [2.1, -1.79], [2.39, -1.31], [3.82, 1.8], [3.46, 1.52], [2.01, -0.82]], 0.195, 0.025);
    wing(ship, blue, s, [[2.33, -1.43], [3.55, -0.18], [5.37, 2.18], [5.1, 2.8], [4.62, 1.98]], -0.12, 0.16);
    wing(ship, silver, s, [[3.14, -0.57], [3.53, -0.02], [4.98, 2.15], [4.78, 2.03]], -0.02, 0.025);
    wing(ship, gold, s, [[1.19, 1.01], [2.56, 1.62], [4.11, 3.75], [3.24, 3.48], [1.03, 2.29]], -0.19, 0.15);
    const boom = group();
    ship.add(boom);
    boom.position.x = s * 2.45;
    hull(boom, blue, [[-3.32, 0.07, 0.1, 0.13], [-2.15, 0.3, 0.26, 0.12], [-0.7, 0.43, 0.38, 0.1], [3.25, 0.45, 0.42, 0.1], [4.33, 0.31, 0.3, 0.1]]);
    panel(boom, silver, [[-0.17, -1.75], [0.17, -1.75], [0.3, 2.35], [0.2, 3.37], [-0.2, 3.37], [-0.3, 2.35]], 0.04, 0.52);
    panel(boom, gold, [[-0.05, -2.4], [0.05, -2.4], [0.09, 1.4], [-0.09, 1.4]], 0.035, 0.555);
    engine(ship, [s * 2.45, 0.1, 4.02], 0.34, '#86dfff');
    louvres(ship, dark, s * 2.45, 0.57, 2.45, 0.41, 5);
    fin(ship, blue, s * 2.45, [[0.45, 2.0], [1.62, 3.43], [1.52, 4.33], [0.4, 3.75]], 0.1, -s * 0.18);
    fin(ship, gold, s * 2.45, [[0.85, 2.83], [1.42, 3.48], [1.37, 3.93], [0.77, 3.21]], 0.12, -s * 0.18);
    rod(ship, '#425b6b', [s * 1.12, 0.23, -1.2], [s * 1.75, 0.23, 0.9], 0.019);
    glow(ship, '#8ae6ff', [s * 4.95, -0.005, 2.15], [0.18, 0.035, 0.12]);
    // Compact long-range sensor vanes distinguish the explorer from the Milano.
    rod(ship, '#b6c7ce', [s * 0.85, -0.2, -2.6], [s * 1.15, -0.3, -4.85], 0.045);
    ring(ship, '#c4a568', [s * 1.15, -0.3, -4.84], 0.1, 0.025);
    for (let i = 0; i < 4; i++) box(ship, '#e3d8a9', [s * (3.2 + i * 0.17), 0.23, 0.72 + i * 0.23], [0.07, 0.025, 0.18], [0, -s * 0.45, 0]);
  }
  panel(ship, blue, [[-0.55, -0.65], [0.55, -0.65], [0.6, 1.4], [0, 2.3], [-0.6, 1.4]], 0.08, 0.54);
  louvres(ship, silver, 0, 0.6, 0.38, 0.56, 6);
  engine(ship, [0, -0.06, 2.86], 0.39, '#68cfff');
  return ship;
}
