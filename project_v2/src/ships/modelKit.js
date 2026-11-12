import * as THREE from 'three';

export { THREE };
const materials = new Map();

export function material(color, emissive = false) {
  const key = `${color}:${emissive}`;
  if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({
    color, metalness: emissive ? 0.15 : 0.55, roughness: emissive ? 0.3 : 0.48,
    emissive: emissive ? color : '#000000', emissiveIntensity: emissive ? 2 : 0,
    side: THREE.DoubleSide,
  }));
  return materials.get(key);
}

export const group = () => new THREE.Group();
function add(parent, geometry, color, pos = [0, 0, 0], rotation = [0, 0, 0], emissive = false) {
  const mesh = new THREE.Mesh(geometry, material(color, emissive));
  mesh.position.set(...pos);
  mesh.rotation.set(...rotation);
  parent.add(mesh);
  return mesh;
}
export function box(parent, color, pos, size, rotation = [0, 0, 0]) {
  return add(parent, new THREE.BoxGeometry(...size), color, pos, rotation);
}
export function glow(parent, color, pos, size) {
  return add(parent, new THREE.BoxGeometry(...size), color, pos, [0, 0, 0], true);
}
export function ellipsoid(parent, color, pos, scale) {
  const mesh = add(parent, new THREE.SphereGeometry(1, 24, 14), color, pos);
  mesh.scale.set(...scale);
  return mesh;
}
export function panel(parent, color, pointsXZ, thickness = 0.15, y = 0) {
  const shape = new THREE.Shape(pointsXZ.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, steps: 1 });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, y - thickness / 2, 0);
  return add(parent, geometry, color);
}
export function rod(parent, color, fromXYZ, toXYZ, radius = 0.05) {
  const from = new THREE.Vector3(...fromXYZ);
  const to = new THREE.Vector3(...toXYZ);
  const delta = to.clone().sub(from);
  const mesh = add(parent, new THREE.CylinderGeometry(radius, radius, delta.length(), 8), color,
    from.clone().add(to).multiplyScalar(0.5).toArray());
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return mesh;
}
export function cylinder(parent, color, pos, rTop, rBottom, height, rotation = [0, 0, 0], segments = 24) {
  return add(parent, new THREE.CylinderGeometry(rTop, rBottom, height, segments), color, pos, rotation);
}
export function ring(parent, color, pos, radius, tube, rotation = [0, 0, 0], arc = Math.PI * 2) {
  return add(parent, new THREE.TorusGeometry(radius, tube, 8, 64, arc), color, pos, rotation);
}
export function engine(parent, pos, radius = 0.3, color = '#7ddcff') {
  const assembly = group();
  assembly.position.set(...pos);
  cylinder(assembly, '#414951', [0, 0, 0], radius, radius * 1.12, radius * 2.5, [Math.PI / 2, 0, 0]);
  cylinder(assembly, '#10151b', [0, 0, radius * 1.3], radius * 0.92, radius * 0.92, 0.08, [Math.PI / 2, 0, 0]);
  ring(assembly, '#a1a6a8', [0, 0, radius * 1.37], radius * 0.9, radius * 0.1);
  add(assembly, new THREE.CircleGeometry(radius * 0.73, 20), color, [0, 0, radius * 1.42], [0, 0, 0], true);
  parent.add(assembly);
  return assembly;
}
