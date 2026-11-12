import * as THREE from 'three';

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const themes = {
  'sci-fi-racer': { shell: '#939574', trim: '#d4d7ad', light: '#ffe86a', sides: 48 },
  'sunset-megastructure': { shell: '#61435e', trim: '#d88d77', light: '#ff8050', sides: 6 },
  'glacier-expanse': { shell: '#587888', trim: '#c1e0e8', light: '#73eeff', sides: 8 },
};

export function buildOpenObstacle(mapId, type) {
  const p = themes[mapId];
  const g = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: p.shell, roughness: 0.9 });
  const trim = new THREE.MeshStandardMaterial({ color: p.trim, roughness: 0.7 });
  const light = new THREE.MeshStandardMaterial({ color: p.light, emissive: p.light, emissiveIntensity: 1.4, roughness: 0.6 });
  const box = (parent, mat, pos, scale) => {
    const mesh = new THREE.Mesh(unitBox, mat);
    mesh.position.set(...pos); mesh.scale.set(...scale); parent.add(mesh);
    mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
  };
  if (type === 'boost') {
    const geometry = new THREE.TorusGeometry(1.8, 0.12, 8, p.sides);
    if (p.sides < 10) geometry.rotateZ(Math.PI / p.sides);
    const ring = new THREE.Mesh(geometry, light);
    ring.position.y = 2.1;
    g.add(ring);
    box(g, trim, [-1.7, 0.3, 0], [0.26, 0.6, 0.45]);
    box(g, trim, [1.7, 0.3, 0], [0.26, 0.6, 0.45]);
  } else if (type === 'laser') {
    box(g, shell, [0, 2.5, 0.18], [0.9, 5, 0.7]);
    const beam = new THREE.Group(); beam.name = 'laser-beam'; beam.position.set(0, 2.5, -0.25); g.add(beam);
    box(beam, light, [0, 0, 0], [21.2, 0.35, 0.16]);
    const count = p.sides === 48 ? 2 : p.sides === 6 ? 3 : 4;
    for (let i = 0; i < count; i++) {
      box(g, trim, [0, 0.45 + i * 4 / (count - 1), 0.56], [0.65, 0.16, 0.05]);
      for (const side of [-1, 1]) box(beam, trim, [side * (4 + i * 1.6), 0, 0.12], [0.13, 0.44, 0.08]);
    }
  }
  return g;
}
