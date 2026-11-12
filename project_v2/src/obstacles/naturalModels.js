import * as THREE from 'three';

// Natural courses use solid silhouettes and matte materials. Warning paint is
// reserved for machinery; stone, ice and timber remain part of the landscape.
const materials = new Map();
function mat(color, glow = 0) {
  const key = `${color}/${glow}`;
  if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({
    color, roughness: 0.88, metalness: 0.05, flatShading: true,
    emissive: color, emissiveIntensity: glow,
  }));
  return materials.get(key);
}
const cube = new THREE.BoxGeometry(1, 1, 1);
const cylinder = new THREE.CylinderGeometry(1, 1, 1, 10);
const stone = new THREE.IcosahedronGeometry(1, 1);
function part(g, geo, color, position, scale, rotation = [0, 0, 0], glow = 0) {
  const m = new THREE.Mesh(geo, mat(color, glow));
  m.position.set(...position); m.scale.set(...scale); m.rotation.set(...rotation); g.add(m); return m;
}
const box = (g, c, p, s, r = [0, 0, 0], glow = 0) => part(g, cube, c, p, s, r, glow);
function prism(g, color, points, depth, z = 0) {
  const shape = new THREE.Shape();
  shape.moveTo(...points[0]); points.slice(1).forEach(p => shape.lineTo(...p)); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.computeVertexNormals();
  geo.translate(0, 0, -depth / 2);
  return part(g, geo, color, [0, 0, z], [1, 1, 1]);
}
function beam(g, color, from, to, thickness = 0.1, glow = 0) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), delta = b.clone().sub(a);
  const m = box(g, color, a.add(b).multiplyScalar(0.5).toArray(), [thickness, delta.length(), thickness], [0, 0, 0], glow);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize()); return m;
}
function chevrons(g, y, zPositions, width = 1.4) {
  for (const z of zPositions) {
    beam(g, '#63efaf', [-width / 2, y, z + 0.5], [0, y, z - 0.3], 0.18, 1.2);
    beam(g, '#63efaf', [0, y, z - 0.3], [width / 2, y, z + 0.5], 0.18, 1.2);
  }
}
function stripe(g, x, y, z, height = 0.65) {
  box(g, '#ebb35a', [x, y, z], [0.3, height, 0.055], [0, 0, -0.35]);
}
const sand = '#b2784e', darkSand = '#88533c', paleSand = '#d6a776';
const ice = '#6398b1', iceLight = '#acdae7', snow = '#ecf3ef';
const wood = '#685240', darkMetal = '#373d42', iron = '#6c7170';

function canyonPillar(g) {
  const profile = [[1.25,0],[1.42,.4],[1.1,.6],[.9,1.9],[.72,2.1],[.82,3.25],[.62,3.5],[.82,4.5],[1.32,4.7],[1.48,5.3],[1.1,5.9],[0.01,5.95]];
  const geo = new THREE.LatheGeometry(profile.map(([r,y]) => new THREE.Vector2(r,y)), 9);
  part(g, geo, sand, [0,0,0], [1,1,1]);
  for (const [y,r,h] of [[.53,1.1,.12],[2.08,.76,.16],[3.42,.68,.16],[4.65,1.1,.16]]) {
    part(g, cylinder, paleSand, [0,y,0], [r,h,r]);
  }
  beam(g, darkSand, [-.2,4.95,1.28], [.1,5.35,1.33], .06);
  beam(g, darkSand, [.1,5.35,1.33], [-.1,5.67,1.18], .06);
}

function canyonBlock(g) {
  prism(g, sand, [[-1.9,0],[1.9,0],[1.9,1.75],[1.45,3.5],[.2,4],[-1.5,3.05],[-2,1.2]], 3.5);
  prism(g, darkSand, [[-.1,.1],[.35,.1],[.55,1.55],[.12,2.1],[.45,3.7],[.2,3.95],[-.12,2.05],[.22,1.5]], .045, 1.78);
  for (const [y,w] of [[.7,3.75],[1.5,3.6],[2.5,3.05]]) box(g,paleSand,[0,y,1.78],[w,.11,.06]);
  part(g,stone,paleSand,[-1.3,.3,1.4],[.7,.3,.65]);
  part(g,stone,darkSand,[1.3,.4,1.35],[.55,.4,.65]);
}

function miningCart(g) {
  box(g,darkMetal,[0,.7,0],[3.6,.45,3.4]);
  for (const x of [-1.68,1.68]) for (const z of [-1.15,1.15]) {
    part(g,cylinder,darkMetal,[x,.58,z],[.55,.28,.55],[0,0,Math.PI/2]);
    part(g,cylinder,iron,[x+(x>0?.16:-.16),.58,z],[.22,.05,.22],[0,0,Math.PI/2]);
  }
  prism(g,'#a78655',[[-1.4,.85],[1.4,.85],[1.9,2.65],[-1.9,2.65]],3.05);
  for (const x of [-1.5,0,1.5]) box(g,iron,[x,1.85,1.56],[.15,1.5,.12]);
  box(g,iron,[0,2.67,0],[3.95,.18,3.2]);
  for (const [x,y,z,s] of [[-.9,2.9,.2,.8],[.7,3.05,-.25,.9],[.1,2.95,.8,.65]]) part(g,stone,sand,[x,y,z],[s,.65,s]);
  for (const x of [-1.55,1.55]) box(g,'#f8bd62',[x,1.1,1.65],[.3,.3,.12],[0,0,0],.7);
}

function canyonSide(g) {
  prism(g,darkSand,[[-5,0],[5,0],[4.6,1.4],[3.25,2.6],[1.2,2.2],[-.5,4.2],[-2.7,3.5],[-4.65,2.5]],3.6);
  for (const [x,y,w] of [[-2.4,.9,4.5],[1.7,1.1,4.8],[-1.8,2.4,3.8]]) box(g,paleSand,[x,y,1.82],[w,.18,.06]);
  part(g,stone,sand,[3.5,.8,1.25],[1.3,.8,.8]);
  part(g,stone,paleSand,[-3.8,.7,1.45],[.9,.7,.65]);
}

function canyonWall(g) {
  // The retaining slab fills the entire hazardous span; rubble breaks its top edge.
  box(g,darkSand,[0,1.6,0],[24,3.2,1.35]);
  for (let i=0;i<8;i++) {
    const x=-10.5+i*3;
    box(g,sand,[x,1.55,.72],[2.82,2.9,.12]);
    part(g,stone,i%2?sand:paleSand,[x,3.15,0],[1.48,.6+(i%3)*.2,.78]);
    box(g,paleSand,[x,.8,.82],[2.8,.13,.06]);
    box(g,paleSand,[x,2.1,.82],[2.8,.13,.06]);
  }
}

function excavationGate(g) {
  box(g,darkMetal,[0,1.5,0],[1.4,3,.82]);
  part(g,cylinder,iron,[0,2.2,.1],[.65,.8,.65],[Math.PI/2,0,0]);
  box(g,'#c99e53',[0,2.2,.22],[22,.9,.35]);
  for (let x=-10;x<=10;x+=1.4) stripe(g,x,2.2,.425,.82);
  for(const x of [-10.5,10.5]) box(g,'#f7bc64',[x,2.9,.1],[.38,.35,.42],[0,0,0],.7);
  box(g,'#42494a',[0,.18,0],[2.1,.36,1]);
}

function canyonBoost(g) {
  box(g,darkSand,[0,.12,0],[4,.24,7]);
  box(g,iron,[0,.28,0],[3.6,.12,6.5]);
  for(let z=-2.8;z<=2.8;z+=.56) box(g,darkMetal,[0,.37,z],[3.3,.07,.17]);
  for(const x of [-1.85,1.85]) {
    box(g,'#b8a17a',[x,.35,0],[.24,.45,6.8]);
    for(const z of [-2.7,2.7]) box(g,'#f5bf62',[x,.64,z],[.2,.12,.35],[0,0,0],.4);
  }
  chevrons(g,.49,[-2,0,2],1.8);
}

function icePillar(g) {
  prism(g,ice,[[-1.25,0],[1.3,0],[1.15,2.4],[.65,4.4],[.2,6.2],[-.65,5.2],[-1,3.5]],2.25);
  prism(g,iceLight,[[-.8,.4],[.1,1.3],[.2,6.2],[-.65,5.2]],.06,1.15);
  prism(g,'#d3eef0',[[.35,.2],[1.5,.2],[1.5,1.8],[1,3.2],[.65,2.5]],1.5,.3);
  beam(g,'#c8eaf0',[-.8,2.3,1.18],[.45,3.1,1.18],.05);
  beam(g,'#c8eaf0',[.45,3.1,1.18],[.1,4.5,1.18],.05);
}

function iceBlock(g) {
  prism(g,ice,[[-2,0],[1.9,0],[1.95,2.5],[1.15,3.6],[-1.1,3.85],[-1.9,2.65]],3.4);
  prism(g,snow,[[-1.95,2.7],[-1.1,3.85],[1.15,3.6],[1.95,2.6],[1.4,2.8],[.3,3.1],[-.65,2.75]],3.5);
  for(const [a,b] of [[[-1.4,.7,1.73],[.15,1.7,1.73]],[[.15,1.7,1.73],[-.1,3,1.73]],[[.15,1.7,1.73],[1.4,2.2,1.73]]]) beam(g,iceLight,a,b,.09);
  prism(g,iceLight,[[-1.7,.2],[-1.1,.2],[-.6,1.4],[-1.3,1.9]],.05,1.75);
}

function snowplow(g) {
  for(const x of [-1.5,1.5]) {
    box(g,darkMetal,[x,.6,0],[.75,1.05,3.4]);
    for(let z=-1.4;z<1.5;z+=.55) box(g,iron,[x,.13,z],[.83,.14,.25]);
  }
  box(g,'#ba633a',[0,1.2,0],[2.6,1.2,2.8]);
  box(g,'#d48a50',[0,2.3,-.45],[2.2,1.6,1.7]);
  box(g,'#294957',[0,2.6,.42],[1.8,.8,.06]);
  box(g,snow,[0,3.16,-.45],[2.35,.18,1.8]);
  prism(g,iron,[[-2.1,.2],[2.1,.2],[2.1,1.25],[1.6,1.55],[-1.6,1.55],[-2.1,1.25]],.35,1.7);
  box(g,snow,[0,1.5,1.76],[3.6,.16,.4]);
  for(const x of [-.8,.8]) box(g,'#fff2b1',[x,1.8,1.43],[.35,.25,.12],[0,0,0],.5);
  box(g,'#f0b65f',[0,3.4,-.45],[.8,.25,.38],[0,0,0],.7);
}

function snowyLog(g) {
  part(g,cylinder,wood,[0,1.55,0],[1.5,9.7,1.5],[0,0,Math.PI/2]);
  for(const x of [-4.88,4.88]) part(g,cylinder,'#b9a380',[x,1.55,0],[1.15,.06,1.15],[0,0,Math.PI/2]);
  for(const x of [-3.6,-1.2,1.2,3.6]) part(g,stone,snow,[x,2.75,0],[1.4,.68,1.35]);
  for(const x of [-2.4,2.6]) beam(g,darkMetal,[x,.8,1.28],[x+.4,2.1,1.32],.12);
  part(g,stone,snow,[3.7,.45,1.4],[1.2,.45,.65]);
}

function avalancheWall(g) {
  prism(g,'#c0d5dc',[[-12,0],[12,0],[12,2.5],[9.5,3.4],[6,3],[2,4.1],[-2.5,3.5],[-6,4.2],[-9,3.2],[-12,3.5]],1.55);
  for(let i=0;i<9;i++) {
    const x=-11+i*2.75;
    box(g,wood,[x,1.9,.87],[.24,3.8,.18]);
    box(g,snow,[x,3.85,.87],[.42,.16,.3]);
  }
  box(g,wood,[0,1.2,.95],[24,.18,.16]);
  box(g,wood,[0,2.7,.95],[24,.18,.16]);
}

function timberGate(g) {
  box(g,wood,[0,1.75,0],[.9,3.5,.9]);
  box(g,'#bd9a6d',[0,2.3,0],[22,.68,.62]);
  box(g,snow,[0,2.7,0],[21.9,.16,.72]);
  for(const x of [-9,-6,-3,3,6,9]) box(g,'#a45745',[x,2.3,.33],[.55,.65,.05]);
  for(const x of [-10.5,10.5]) box(g,'#efbb66',[x,2.95,0],[.32,.35,.35],[0,0,0],.45);
}

function alpineBoost(g) {
  prism(g,ice,[[-2,0],[2,0],[1.85,.38],[-1.85,.38]],7);
  box(g,iceLight,[0,.4,0],[3.3,.08,6.5]);
  for(const x of [-1.83,1.83]) {
    box(g,snow,[x,.48,0],[.3,.16,6.6]);
    for(const z of [-2.8,2.8]) box(g,'#4b6878',[x,.7,z],[.18,.7,.18]);
  }
  chevrons(g,.54,[-2,0,2],1.7);
}

const canyon = { pillar:canyonPillar, block:canyonBlock, moving_block:miningCart, side_block:canyonSide, wall:canyonWall, laser:excavationGate, boost:canyonBoost };
const alpine = { pillar:icePillar, block:iceBlock, moving_block:snowplow, side_block:snowyLog, wall:avalancheWall, laser:timberGate, boost:alpineBoost };
export function buildNaturalObstacle(mapId, type) {
  const builders = mapId === 'canyon-run' ? canyon : mapId === 'alpine-pass' ? alpine : null;
  if (!builders?.[type]) throw new Error(`Unknown natural obstacle: ${mapId}/${type}`);
  const group = new THREE.Group();
  group.name = `${mapId}/${type}`;
  builders[type](group);
  return group;
}
