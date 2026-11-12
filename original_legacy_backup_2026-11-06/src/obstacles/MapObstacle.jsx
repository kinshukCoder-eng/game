import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { getObstacleModel } from './models.js';

export default function MapObstacle({ obstacle, mapId, timeRef, isPaused }) {
  const ref = useRef();
  const model = useMemo(() => getObstacleModel(mapId, obstacle.type).clone(), [mapId, obstacle.type]);
  const beamRef = useRef();
  const moving = obstacle.type === 'moving_block' || obstacle.type === 'laser';
  useLayoutEffect(() => {
    beamRef.current = model.getObjectByName('laser-beam');
    if (moving && ref.current) ref.current.position.x = (obstacle.motionCenter ?? 0) + Math.sin(timeRef.current * 3 + obstacle.timeOffset) * (obstacle.motionRadius ?? 19);
    if (beamRef.current) beamRef.current.rotation.z = Math.sin(timeRef.current * 1.6 + obstacle.timeOffset) * 0.19;
  });
  useFrame(() => {
    if (!ref.current || isPaused || !moving) return;
    ref.current.position.x = (obstacle.motionCenter ?? 0) + Math.sin(timeRef.current * 3 + obstacle.timeOffset) * (obstacle.motionRadius ?? 19);
    if (beamRef.current) beamRef.current.rotation.z = Math.sin(timeRef.current * 1.6 + obstacle.timeOffset) * 0.19;
  });
  return <group ref={ref} position={[obstacle.x, -1.05, obstacle.z]}>
    <primitive object={model} dispose={null} />
  </group>;
}
