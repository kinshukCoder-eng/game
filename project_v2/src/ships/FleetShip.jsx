import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getShipModel } from './models.js';
import { createFlightModel, disposeFlightModel } from './flightMaterials.js';
import { getFlightScale } from './flightView.js';

export default function FleetShip({ shipId, position, isBoosting, isPaused }) {
  const ref = useRef();
  const previousX = useRef(position[0]);
  const model = useMemo(() => createFlightModel(getShipModel(shipId)), [shipId]);
  useEffect(() => () => disposeFlightModel(model), [model]);
  const scale = getFlightScale();
  // Keep the entire model above the track, including the tallest keels.
  const height = model.userData.size[1] * scale;
  useFrame((state, delta) => {
    if (!ref.current || isPaused) return;
    const smooth = 1 - Math.exp(-delta * 14);
    const lateralSpeed = (position[0] - previousX.current) / Math.max(delta, 1 / 240);
    previousX.current = position[0];
    ref.current.position.set(position[0], position[1] + height / 2 - 0.3 + Math.sin(state.clock.elapsedTime * 3) * 0.035, position[2]);
    ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, THREE.MathUtils.clamp(-lateralSpeed * 0.004, -0.15, 0.15), smooth);
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, isBoosting ? 0.055 : 0, smooth);
  });
  return <group ref={ref} position={[position[0], position[1] + height / 2 - 0.3, position[2]]} scale={scale}>
    <primitive object={model} dispose={null} />
  </group>;
}
