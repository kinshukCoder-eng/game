import { THREE, group, material, box, panel, rod, cylinder, ring, engine, glow } from './modelKit.js';

function body(parent, color, sections) {
  const positions = [], indices = [];
  const cross = [[-0.65, 1], [0.65, 1], [1, 0], [0.6, -1], [-0.6, -1], [-1, 0]];
  for (const [z, width, height, y = 0] of sections) {
    for (const [x, h] of cross) positions.push(x * width, y + h * height, z);
  }
  for (let i = 0; i < sections.length - 1; i++) for (let j = 0; j < 6; j++) {
    const a = i * 6 + j, b = i * 6 + (j + 1) % 6;
    indices.push(a, a + 6, b, b, a + 6, b + 6);
  }
  const end = (sections.length - 1) * 6;
  for (let i = 1; i < 5; i++) indices.push(0, i + 1, i, end, end + i, end + i + 1);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  const flat = geometry.toNonIndexed();
  geometry.dispose();
  flat.computeVertexNormals();
  const mesh = new THREE.Mesh(flat, material(color));
  parent.add(mesh);
  return mesh;
}

export function buildVectorRacer() {
  const ship = group();
  const copper = '#a6472c', armor = '#c77548', dark = '#272f36', trim = '#d9b88a';
  body(ship, copper, [[-5, 0.16, 0.12], [-3.5, 0.78, 0.35], [-1, 0.95, 0.45], [1.4, 0.8, 0.4], [3.2, 0.48, 0.24]]);
  panel(ship, armor, [[-.1, -4.7], [.1, -4.7], [.46, -2.8], [.35, -.9], [-.35, -.9], [-.46, -2.8]], .045, .37);
  const canopy = body(ship, '#102d39', [[-2.7, .26, .03, .38], [-1.65, .56, .33, .5], [-.1, .51, .32, .55], [.75, .3, .04, .47]]);
  canopy.material = new THREE.MeshPhysicalMaterial({ color: '#153b49', metalness: .3, roughness: .18, clearcoat: 1 });
  for (const side of [-1, 1]) {
    rod(ship, trim, [side * .19, .43, -2.6], [side * .37, .84, -1.5], .035);
    rod(ship, trim, [side * .37, .84, -1.5], [side * .34, .87, -.1], .035);
    rod(ship, trim, [side * .34, .87, -.1], [side * .2, .52, .7], .035);
    panel(ship, dark, [[side * .7, -1], [side * 2.85, -.1], [side * 3.7, 2.5], [side * 2.85, 3], [side * .6, 1.7]], .25, -.12);
    panel(ship, copper, [[side * .9, -.75], [side * 2.65, .05], [side * 3.4, 2.4], [side * 2.8, 2.6], [side * .9, 1.5]], .12, .07);
    panel(ship, trim, [[side * 2.7, 1.2], [side * 2.85, 1.2], [side * 3.2, 2.3], [side * 3.05, 2.3]], .025, .15);
    const nacelle = group();
    nacelle.position.x = side * 2;
    ship.add(nacelle);
    body(nacelle, armor, [[-2.1, .34, .26, -.1], [-1.3, .66, .55, -.05], [1.9, .65, .55], [3.3, .5, .4]]);
    cylinder(nacelle, dark, [0, -.04, -2.14], .3, .3, .08, [Math.PI / 2, 0, 0], 20);
    ring(nacelle, trim, [0, -.04, -2.2], .29, .045);
    engine(nacelle, [0, 0, 3.65], .5, '#ffd36a');
    box(nacelle, dark, [0, .56, 1.1], [.65, .04, 1.2]);
    for (let i = 0; i < 6; i++) box(nacelle, trim, [0, .6, .62 + i * .18], [.55, .06, .055]);
    rod(nacelle, '#c1ced0', [side * .62, .02, -.8], [side * .62, .02, 2.7], .04);
    glow(nacelle, '#ffe5a1', [side * .5, .28, -1.25], [.16, .05, .28]);
    const fin = panel(ship, copper, [[-.12, -.6], [.12, -.6], [.2, 1.1], [-.2, 1.1]], .09, 0);
    fin.rotation.z = side * -.85;
    fin.position.set(side * 2.5, .55, 1.65);
  }
  rod(ship, trim, [-.37, .84, -1.5], [.37, .84, -1.5], .03);
  for (let i = 0; i < 5; i++) box(ship, dark, [0, .47, 1.1 + i * .24], [.6, .04, .1]);
  glow(ship, '#7cdce0', [0, .21, -4.7], [.16, .045, .13]);
  return ship;
}
