import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getMap } from './catalog.js';
import OriginalMap from './OriginalMap.jsx';
import OpenWorldMap from './OpenWorldMap.jsx';
import { isOpenWorldMap } from './openWorld.js';
import { simulationDelta } from './coursePhysics.js';

const RANGE = 660;
const FAR = -510;



function random(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function geometryFor(kind) {
  if (kind === 'tower') return new THREE.CylinderGeometry(0.72, 1, 1, 8);
  if (kind === 'rock') return new THREE.IcosahedronGeometry(1, 1);
  if (kind === 'crystal') return new THREE.ConeGeometry(1, 1, 5);
  if (kind === 'mountain' || kind === 'snowcap') {
    // The snow geometry samples the same ridge function over the top 37%.
    // This retains the silhouette of the underlying mountain instead of
    // placing an unrelated white cone on its summit.
    const geometry = new THREE.ConeGeometry(1, 1, 28, 12);
    const positions = geometry.attributes.position;
    const start = kind === 'snowcap' ? 0.63 : 0;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      const angle = Math.atan2(z, x);
      const t = start + (y + 0.5) * (1 - start);
      const ridge = 1 + Math.sin(angle * 3 + 0.9) * 0.23 + Math.cos(angle * 7) * 0.13
        + Math.sin(t * 8 + angle * 5) * 0.09;
      positions.setXYZ(i, x * ridge, y, z * ridge);
    }
    geometry.computeVertexNormals();
    return geometry;
  }
  if (kind === 'pine') return new THREE.ConeGeometry(1, 1, 8);
  if (kind === 'cloud') return new THREE.SphereGeometry(1, 12, 7);
  if (kind === 'ring') return new THREE.TorusGeometry(1, 0.035, 6, 48);
  if (kind === 'mesa') return new THREE.LatheGeometry([
    new THREE.Vector2(1.18, -0.5), new THREE.Vector2(1.04, -0.36),
    new THREE.Vector2(1.02, -0.31), new THREE.Vector2(0.88, -0.06),
    new THREE.Vector2(0.94, 0.02), new THREE.Vector2(0.79, 0.27),
    new THREE.Vector2(0.82, 0.32), new THREE.Vector2(0.67, 0.5),
    new THREE.Vector2(0, 0.5),
  ], 10);
  return new THREE.BoxGeometry(1, 1, 1);
}

function finishStone(shader) {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vStonePosition;');
  shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vStonePosition = position;
#ifdef USE_INSTANCING
  vStonePosition = (instanceMatrix * vec4(position, 0.0)).xyz;
#endif`);
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vStonePosition;');
  shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float stoneLayer = sin(vStonePosition.y * 0.8 + sin(vStonePosition.x * 0.12) * 1.2);
float stoneGrain = sin(vStonePosition.x * 2.3 + vStonePosition.y * 1.7) * sin(vStonePosition.z * 2.7 - vStonePosition.y * 2.1);
diffuseColor.rgb *= 0.94 + stoneLayer * 0.045 + stoneGrain * 0.025;
`);
}

const stoneProgramKey = () => 'map-stone-strata-v1';

// One draw call per batch. Only matrices move; geometry and materials are kept
// stable across the per-frame score updates in the main game.
function Batch({ items, kind = 'box', speedRef, isPaused, rate = 1, emissive = null, glow = 0, roughness = 0.95 }) {
  const ref = useRef();
  const elapsed = useRef(0);
  const geometry = useMemo(() => geometryFor(kind), [kind]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tint = useMemo(() => new THREE.Color(), []);
  const updateMatrices = (offset) => {
    if (!ref.current) return;
    items.forEach((item, index) => {
      const z = ((item.z - FAR + offset) % RANGE + RANGE) % RANGE + FAR;
      dummy.position.set(item.x, item.y, z);
      dummy.rotation.set(item.rx ?? 0, item.ry ?? 0, item.rz ?? 0);
      dummy.scale.set(...item.scale);
      dummy.updateMatrix();
      ref.current.setMatrixAt(index, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => {
    elapsed.current = 0;
    updateMatrices(0);
    items.forEach((item, index) => ref.current.setColorAt(index, tint.set(item.color ?? '#ffffff')));
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    ref.current.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }, [items, dummy, tint]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, delta) => {
    if (isPaused || !speedRef?.current) return;
    elapsed.current = (elapsed.current + speedRef.current * simulationDelta(delta, document.hidden) * rate) % RANGE;
    updateMatrices(elapsed.current);
  });
  return <instancedMesh ref={ref} args={[geometry, undefined, items.length]} frustumCulled={false}>
    <meshStandardMaterial color="#ffffff" roughness={roughness} metalness={0.05} flatShading={kind !== 'cloud'} emissive={emissive ?? '#000000'} emissiveIntensity={glow}
      {...(['mesa', 'rock', 'mountain', 'snowcap'].includes(kind) ? { onBeforeCompile: finishStone, customProgramCacheKey: stoneProgramKey } : {})} />
  </instancedMesh>;
}

function makeScenery(id) {
  const rand = random(1967 + [...id].reduce((n, char) => n + char.charCodeAt(0), 0));
  const side = (i) => i % 2 ? 1 : -1;
  const z = (i, count) => FAR + i * RANGE / count;
  const batches = [];
  const add = (kind, items, props = {}) => batches.push({ kind, items, ...props });
  if (id === 'neon-city') {
    const towers = [], bands = [], bridges = [], lights = [], signs = [], lowerCity = [];
    for (let i = 0; i < 44; i++) {
      const height = 65 + rand() * 100, radius = 9 + rand() * 9;
      const x = side(i) * (62 + rand() * 90), zz = z(i, 44);
      towers.push({ x, y: height / 2 - 35, z: zz, scale: [radius, height, radius], color: i % 2 ? '#222a42' : '#343048' });
      for (let floor = 0; floor < 12; floor++) bands.push({ x, y: -30 + floor * height / 12, z: zz, scale: [radius * (1 - floor * 0.022) + 0.15, 0.24, radius * (1 - floor * 0.022) + 0.15], color: '#b89163' });
      signs.push({ x: x - side(i) * (radius + 0.4), y: height * 0.4 - 20, z: zz + radius * 0.3, scale: [0.4, 18, 5], color: i % 3 ? '#f4a766' : '#ae8be9' });
    }
    for (let i = 0; i < 8; i++) {
      const zz = z(i, 8);
      bridges.push({ x: 0, y: 32, z: zz, scale: [86, 3, 8], color: '#292739' });
      lights.push({ x: 0, y: 30.3, z: zz + 4.1, scale: [83, 0.35, 0.3], color: '#f6b761' });
      for (const sign of [-1, 1]) {
        bridges.push({ x: sign * 34, y: 4, z: zz, scale: [2, 55, 3], color: '#383348' });
        lights.push({ x: sign * 32.8, y: 16, z: zz + 1.6, scale: [0.28, 27, 0.2], color: '#ad8bee' });
      }
    }
    for (let i = 0; i < 80; i++) lowerCity.push({ x: side(i) * (32 + rand() * 200), y: -38, z: z(i,80), scale: [8 + rand()*12, 12 + rand()*28, 10], color: '#332a43' });
    add('tower', towers); add('tower', bands, { emissive: '#d8a675', glow: 0.65 });
    add('box', bridges); add('box', lights, { emissive: '#d8a675', glow: 1.2 });
    add('box', signs, { emissive: '#e5ae82', glow: 1.1 }); add('box', lowerCity);
  } else if (id === 'canyon-run') {
    const mesas = [], strata = [], boulders = [];
    for (let i = 0; i < 54; i++) {
      const x = side(i) * (74 + rand() * 115), height = 30 + rand() * 85;
      const width = 18 + rand() * 17, depth = 19 + rand() * 19, zz = z(i, 54), angle = rand() * 3;
      mesas.push({ x, y: height / 2 - 9, z: zz, scale: [width, height, depth], ry: angle, color: ['#b66f4e', '#c38761', '#9e634c'][i % 3] });
      for (let layer = 0; layer < 3; layer++) strata.push({ x, y: height * (0.18 + layer * 0.22) - 9, z: zz, scale: [width * (1.06 - layer * 0.14), 1.8, depth * (1.06 - layer * 0.14)], ry: angle, color: layer % 2 ? '#d4a277' : '#8d5844' });
    }
    for (let i = 0; i < 70; i++) boulders.push({ x: side(i) * (32 + rand() * 36), y: 0, z: z(i, 70), scale: [2 + rand() * 4, 1 + rand() * 3, 2 + rand() * 3], ry: rand() * 6, color: '#b58a68' });
    add('mesa', mesas, { rate: 0.78 }); add('mesa', strata, { rate: 0.78 }); add('rock', boulders);
  } else if (id === 'alpine-pass') {
    const mountains = [], caps = [], trunks = [], needles = [], rocks = [];
    for (let i = 0; i < 30; i++) {
      const height = 80 + rand() * 130, width = 35 + rand() * 40, x = side(i) * (60 + width * 1.5 + rand() * 100), zz = z(i, 30), ry = rand() * 5;
      mountains.push({ x, y: height / 2 - 18, z: zz, scale: [width, height, width], ry, color: '#73868a' });
      caps.push({ x, y: height * 0.817 - 18, z: zz, scale: [width * 0.374, height * 0.37, width * 0.374], ry, color: '#e3edf0' });
    }
    for (let i = 0; i < 120; i++) {
      const height = 7 + rand() * 12, x = side(i) * (34 + rand() * 80), zz = z(i, 120);
      trunks.push({ x, y: height * 0.24 - 1, z: zz, scale: [0.85, height * 0.5, 0.85], color: '#54473b' });
      for (let tier = 0; tier < 3; tier++) needles.push({ x, y: height * (0.34 + tier * 0.23), z: zz, scale: [height * (0.25 - tier * 0.065), height * 0.62, height * (0.25 - tier * 0.065)], color: i % 3 ? '#2e5149' : '#45675c' });
      rocks.push({ x: side(i) * (31 + rand() * 20), y: -0.8, z: zz, scale: [2, 1.1, 3], color: '#d5e5e6' });
    }
    add('mountain', mountains, { rate: 0.35 }); add('snowcap', caps, { rate: 0.35 });
    add('box', trunks); add('pine', needles); add('rock', rocks);
  } else if (id === 'orbital-ring') {
    const rings = [], stations = [], panels = [], lights = [];
    for (let i = 0; i < 7; i++) rings.push({ x: 0, y: 0, z: z(i, 7), scale: [60, 60, 60], color: '#6b779e' });
    for (let i = 0; i < 30; i++) {
      const x = side(i) * (75 + rand() * 80), y = 8 + rand() * 55, zz = z(i, 30);
      stations.push({ x, y, z: zz, scale: [6, 8, 20], color: '#a4acbd', ry: 0.2 });
      panels.push({ x: x - 15, y, z: zz, scale: [22, 0.5, 13], color: '#253c77', rz: 0.2 });
      panels.push({ x: x + 15, y, z: zz, scale: [22, 0.5, 13], color: '#253c77', rz: 0.2 });
      lights.push({ x, y: y + 4.2, z: zz, scale: [2, 0.4, 15], color: '#97c7ff' });
    }
    add('ring', rings); add('box', stations, { rate: 0.65 }); add('box', panels, { rate: 0.65 }); add('box', lights, { rate: 0.65, emissive: '#6b9cff', glow: 1.4 });
  } else if (id === 'crystal-caverns') {
    const rocks = [], crystals = [], arches = [], shards = [];
    for (let i = 0; i < 88; i++) {
      const zz = z(i, 88), x = side(i) * (53 + rand() * 45);
      rocks.push({ x, y: 8 + rand() * 20, z: zz, scale: [12 + rand() * 8, 20 + rand() * 20, 12 + rand() * 8], color: i % 2 ? '#292b39' : '#363342', ry: rand() * 6 });
      crystals.push({ x: side(i) * (38 + rand() * 15), y: 4 + rand() * 9, z: zz, scale: [2 + rand() * 3, 9 + rand() * 15, 2 + rand() * 3], color: i % 3 ? '#7157aa' : '#337987', rz: side(i) * -0.2 });
      shards.push({ x: side(i) * (38 + rand() * 14), y: 2, z: zz + 6, scale: [1.4, 5 + rand() * 5, 1.4], color: '#81bcc1', rz: side(i) * 0.4 });
    }
    for (let i = 0; i < 12; i++) arches.push({ x: 0, y: 68, z: z(i, 12), scale: [95, 22, 23], color: '#282936', rz: (i % 2 ? 1 : -1) * 0.04 });
    add('rock', rocks); add('rock', arches); add('crystal', crystals, { emissive: '#7953a5', glow: 0.7 }); add('crystal', shards, { emissive: '#3c8c9c', glow: 0.8 });
  } else {
    const blocks = [], grass = [], trunks = [], leaves = [], islands = [];
    for (let i = 0; i < 70; i++) {
      const height = 7 + Math.floor(rand() * 6) * 5, width = 13 + Math.floor(rand() * 4) * 5;
      const x = side(i) * (48 + rand() * 120), zz = z(i, 70);
      blocks.push({ x, y: height / 2 - 7, z: zz, scale: [width, height, width], color: i % 3 ? '#936a47' : '#aa8058' });
      grass.push({ x, y: height - 6.5, z: zz, scale: [width, 2, width], color: i % 3 ? '#71a956' : '#90bd5f' });
      trunks.push({ x, y: height - 2, z: zz, scale: [2, 8, 2], color: '#765038' });
      leaves.push({ x, y: height + 4, z: zz, scale: [10, 9, 10], color: i % 2 ? '#366c42' : '#4a8d4a' });
    }
    for (let i = 0; i < 8; i++) islands.push({ x: side(i) * (80 + rand() * 100), y: 75 + rand() * 35, z: z(i, 8), scale: [28, 8, 28], color: '#799b67' });
    add('box', blocks); add('box', grass); add('box', trunks); add('box', leaves); add('box', islands, { rate: 0.3 });
  }
  return batches;
}

function StarField() {
  const geometry = useMemo(() => {
    const rand = random(42), points = new Float32Array(1500 * 3);
    for (let i = 0; i < 1500; i++) {
      points[i * 3] = (rand() - 0.5) * 1600;
      points[i * 3 + 1] = rand() * 700 + 20;
      points[i * 3 + 2] = (rand() - 0.5) * 1600;
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(points, 3));
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <points geometry={geometry}><pointsMaterial color="#c1dcff" size={1.1} sizeAttenuation fog={false} /></points>;
}

function Sky({ id }) {
  const clouds = useMemo(() => {
    const rand = random(817);
    const puffs = [];
    for (let cluster = 0; cluster < 8; cluster++) {
      const x = (rand() - 0.5) * 650, y = 130 + rand() * 65, z = -470 + rand() * 410;
      for (let puff = 0; puff < 5; puff++) puffs.push({ x: x + puff * 15 - 30, y: y + rand() * 8, z: z + rand() * 22,
        scale: [17 + rand() * 14, 9 + rand() * 9, 12 + rand() * 13], color: puff % 2 ? '#e4e9e8' : '#f5f2e8' });
    }
    return puffs;
  }, []);
  if (id === 'orbital-ring') return <>
    <StarField />
    <group position={[-230, 150, -470]} rotation={[0.2, 0, -0.2]}>
      <mesh><sphereGeometry args={[125, 48, 32]} /><meshStandardMaterial color="#356e9b" roughness={0.95} /></mesh>
      <mesh rotation={[Math.PI / 2.6, 0, 0]}><torusGeometry args={[167, 5, 3, 96]} /><meshStandardMaterial color="#a9b4d2" roughness={1} /></mesh>
      <mesh position={[0, 0, 0]} scale={1.025}><sphereGeometry args={[125, 32, 20]} /><meshBasicMaterial color="#64a2e4" transparent opacity={0.09} side={THREE.BackSide} depthWrite={false} /></mesh>
    </group>
  </>;
  if (id === 'neon-city') return <>
    <mesh position={[-180, 110, -480]}><sphereGeometry args={[52,32,20]} /><meshBasicMaterial color="#dfad9d" fog={false} /></mesh>
    <mesh position={[0,-70,-200]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[2400,2400]} /><meshBasicMaterial color="#201d32" /></mesh>
  </>;
  if (id === 'crystal-caverns') return null;
  return <>
    <mesh position={[-230, 190, -480]}><sphereGeometry args={[24, 24, 16]} /><meshBasicMaterial color={id === 'canyon-run' ? '#fff0c9' : '#fff9e8'} fog={false} /></mesh>
    <Batch kind={id === 'voxel-frontier' ? 'box' : 'cloud'} items={clouds} isPaused />
  </>;
}

function Road({ id, speedRef, isPaused }) {
  const natural = id === 'canyon-run' || id === 'alpine-pass' || id === 'voxel-frontier';
  const space = id === 'orbital-ring';
  const ground = { 'neon-city': '#050814', 'canyon-run': '#b99b7b', 'alpine-pass': '#bacccc', 'voxel-frontier': '#7caa60', 'crystal-caverns': '#191b29' }[id];
  const roadColor = natural ? '#41484b' : space ? '#263045' : '#101322';
  const edgeColor = { 'neon-city': '#00c9dd', 'canyon-run': '#e5c495', 'alpine-pass': '#dbe8ee', 'voxel-frontier': '#e2daac', 'orbital-ring': '#88aaff', 'crystal-caverns': '#9f73da' }[id];
  const markings = useMemo(() => Array.from({ length: 55 }, (_, i) => ({ x: 0, y: -1.06, z: FAR + i * 12, scale: [natural ? 0.5 : 0.12, 0.025, natural ? 6 : 9], color: natural ? '#d7c59b' : edgeColor })), [natural, edgeColor]);
  const joints = useMemo(() => Array.from({ length: 55 }, (_, i) => ({ x: 0, y: -1.065, z: FAR + i * 12, scale: [49, 0.02, 0.08], color: '#41526b' })), []);
  if (id === 'neon-city') return <>
    <mesh position={[0,-3.1,-180]}><boxGeometry args={[53,4,1100]} /><meshStandardMaterial color="#29273c" roughness={0.85} /></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.08,-180]}><planeGeometry args={[50,1100]} /><meshStandardMaterial color="#393346" roughness={0.9} /></mesh>
    {[-1,1].map(sign => <group key={sign}>
      <mesh position={[sign*25,0,-180]}><boxGeometry args={[1,2,1100]} /><meshStandardMaterial color="#514656" roughness={0.9} /></mesh>
      <mesh position={[sign*24.4,0.6,-180]}><boxGeometry args={[0.15,0.2,1100]} /><meshStandardMaterial color="#f5b87b" emissive="#f5b87b" emissiveIntensity={1.2} /></mesh>
      <mesh position={[sign*8,-1.04,-180]}><boxGeometry args={[0.16,0.03,1100]} /><meshStandardMaterial color="#b6a0c4" roughness={1} /></mesh>
    </group>)}
  </>;
  return <>
    {!space && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, -200]}><planeGeometry args={[2200, 2200]} /><meshStandardMaterial color={ground} roughness={1} /></mesh>}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, -180]}><planeGeometry args={[50, 1100]} /><meshStandardMaterial color={roadColor} roughness={1} metalness={0} /></mesh>
    {[-1, 1].map((sign) => <group key={sign}>
      <mesh position={[sign * 25, natural ? -0.55 : -0.5, -180]}><boxGeometry args={[0.85, 1, 1100]} /><meshStandardMaterial color={natural ? '#8b9699' : '#27324b'} roughness={0.9} /></mesh>
      <mesh position={[sign * 24.8, natural ? 0.01 : 0.08, -180]}><boxGeometry args={[natural ? 0.3 : 0.45, 0.08, 1100]} /><meshStandardMaterial color={edgeColor} emissive={natural ? '#000000' : edgeColor} emissiveIntensity={natural ? 0 : 1.1} roughness={0.8} /></mesh>
      {natural && <mesh position={[sign * 22.8, -1.055, -180]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.3, 1100]} /><meshStandardMaterial color="#e9e0c5" roughness={1} /></mesh>}
    </group>)}
    <Batch items={markings} speedRef={speedRef} isPaused={isPaused} />
    {!natural && <Batch items={joints} speedRef={speedRef} isPaused={isPaused} />}
  </>;
}

export default function MapEnvironment({ mapId = 'neon-city', speedRef, isPaused = false, worldXRef, distanceRef, clearanceHalfWidth = 0 }) {
  const map = getMap(mapId);
  const scenery = useMemo(() => isOpenWorldMap(map.id) ? [] : makeScenery(map.id), [map.id]);
  const natural = map.style === 'Realistic' || map.id === 'voxel-frontier';
  const cave = map.id === 'crystal-caverns';
  if (isOpenWorldMap(map.id)) return <OpenWorldMap mapId={map.id} speedRef={speedRef} worldXRef={worldXRef} distanceRef={distanceRef} isPaused={isPaused} clearanceHalfWidth={clearanceHalfWidth} />;
  if (map.id === 'original-map') return <OriginalMap speedRef={speedRef} isPaused={isPaused} />;
  return <>
    <color attach="background" args={[map.sky]} />
    <fog attach="fog" args={[map.sky, natural ? 150 : 100, natural ? 650 : map.id === 'orbital-ring' ? 1000 : 510]} />
    <ambientLight intensity={natural ? 0.45 : cave ? 0.6 : 0.7} />
    <hemisphereLight args={[natural ? '#e6f1ff' : '#b9cafa', natural ? '#a18d73' : '#435065', natural ? 2.0 : 1.8]} />
    <directionalLight position={[-70, 100, -35]} intensity={natural ? 2.2 : 1.3} color={map.id === 'canyon-run' ? '#ffe4bd' : '#d5e7ff'} />
    <directionalLight position={[45, 30, 20]} intensity={natural ? 0.45 : 0.7} color={cave ? '#bb98e4' : '#e7efff'} />
    <Sky id={map.id} />
    <Road key={map.id} id={map.id} speedRef={speedRef} isPaused={isPaused} />
    {scenery.map((batch, index) => <Batch key={`${map.id}-${index}`} {...batch} speedRef={speedRef} isPaused={isPaused} />)}
  </>;
}


