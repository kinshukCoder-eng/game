import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getOpenWorldConfig, getOpenWorldObjects, OPEN_WORLD_GROUND_Y } from './openWorld.js';

const CAPACITY = 2048;
const AHEAD = 650;
const BEHIND = 90;
const HALF_WIDTH = 245;

/** Open two-dimensional city field. Reuses two instanced meshes and streams
 * deterministic cells only when the player crosses a 32 x 52 world chunk. */
export default function OpenWorldMap({ mapId, isPaused = false, worldXRef, distanceRef, clearanceHalfWidth = 0 }) {
  const config = getOpenWorldConfig(mapId);
  const solidRef = useRef(), terraceRef = useRef(), groupRef = useRef();
  const floorRef = useRef(), lightRef = useRef(), lightTargetRef = useRef();
  const streamRef = useRef({ chunkX: NaN, chunkZ: NaN, anchorX: 0, anchorDistance: 0 });
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  const rebuild = useCallback((x, distance) => {
    if (!solidRef.current || !terraceRef.current) return;
    const chunkX = Math.floor(x / 32), chunkZ = Math.floor(distance / 52);
    const anchorX = chunkX * 32, anchorDistance = chunkZ * 52;
    streamRef.current = { chunkX, chunkZ, anchorX, anchorDistance };
    const objects = getOpenWorldObjects(mapId, anchorX + 16, anchorDistance - BEHIND, anchorDistance + AHEAD, HALF_WIDTH, clearanceHalfWidth);
    const counts = { solid: 0, terrace: 0 };
    for (const object of objects) {
      const key = object.solid ? 'solid' : 'terrace';
      const mesh = object.solid ? solidRef.current : terraceRef.current;
      const index = counts[key]++;
      if (index >= CAPACITY) continue;
      dummy.position.set(object.x - anchorX, object.y, anchorDistance - object.forward);
      dummy.scale.set(object.width, object.height, object.depth);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, color.set(object.color));
    }
    for (const [key, mesh] of [['solid', solidRef.current], ['terrace', terraceRef.current]]) {
      mesh.count = Math.min(counts[key], CAPACITY);
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [mapId, dummy, color, clearanceHalfWidth]);

  const positionWorld = useCallback((x, distance) => {
    const stream = streamRef.current;
    if (groupRef.current) groupRef.current.position.set(stream.anchorX, 0, 8 + distance - stream.anchorDistance);
    if (floorRef.current) floorRef.current.position.x = x;
    if (lightRef.current && lightTargetRef.current) {
      lightRef.current.position.set(x - 85, 130, 75);
      lightTargetRef.current.position.set(x, 0, -100);
      lightRef.current.target = lightTargetRef.current;
    }
  }, []);

  useLayoutEffect(() => {
    const x = worldXRef?.current ?? 0, distance = distanceRef?.current ?? 0;
    rebuild(x, distance);
    positionWorld(x, distance);
  }, [rebuild, positionWorld, worldXRef, distanceRef]);

  useFrame(() => {
    if (isPaused) return;
    const x = worldXRef?.current ?? 0, distance = distanceRef?.current ?? 0;
    const stream = streamRef.current;
    if (Math.floor(x / 32) !== stream.chunkX || Math.floor(distance / 52) !== stream.chunkZ) rebuild(x, distance);
    positionWorld(x, distance);
  });

  return <>
    <color attach="background" args={[config.sky]} />
    <fog attach="fog" args={[config.fog, config.fogNear, config.fogFar]} />
    <ambientLight intensity={0.45} color={config.ambient} />
    <hemisphereLight args={[config.ambient, config.shadow, 1.15]} />
    <object3D ref={lightTargetRef} position={[0, 0, -100]} />
    <directionalLight ref={lightRef} position={[-85, 130, 75]} color={config.sun} intensity={2.3} castShadow
      shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.025}
      shadow-camera-left={-150} shadow-camera-right={150} shadow-camera-top={190} shadow-camera-bottom={-150}
      shadow-camera-near={1} shadow-camera-far={500} />
    <mesh ref={floorRef} position={[0, OPEN_WORLD_GROUND_Y, -200]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[2200, 2200]} />
      <meshStandardMaterial color={config.ground} roughness={1} metalness={0} />
    </mesh>
    <group ref={groupRef}>
      <instancedMesh ref={solidRef} args={[undefined, undefined, CAPACITY]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={1} metalness={0} />
      </instancedMesh>
      <instancedMesh ref={terraceRef} args={[undefined, undefined, CAPACITY]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={1} metalness={0} />
      </instancedMesh>
    </group>
  </>;
}
